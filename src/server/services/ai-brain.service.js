// The site's own AI (Dashboard → Own AI). It answers from the questions and answers already saved:
//   1. Train  → every usable Q&A (answered by the outside AI or approved by an admin, never rejected)
//               becomes a new numbered version of the brain (lib/text-match.js builds the index).
//   2. Answer → a new question that clearly matches a known one gets that saved answer — no AI call.
//               Anything else goes to the outside AI (Dashboard → Deen AI Settings), and that answer is
//               saved, so the next version knows it.
// Admins make each version better by approving, correcting or rejecting answers in Deen AI Q&A.
import mongoose from 'mongoose';
import connectDB from '@/lib/db';
import AiQuestion from '@/models/AiQuestion';
import AiBrain from '@/models/AiBrain';
import AiBrainEntry from '@/models/AiBrainEntry';
import Setting from '@/models/Setting';
import { buildIndex, search, words, MATCH_DEFAULTS } from '@/lib/text-match';
import { HttpError } from '@/server/http';
import { toPlain } from '@/server/validate';

const SETTING_KEY = 'ai-brain';
const MIN_PAIRS = 10;
const KEEP_VERSIONS = 5; // older versions keep their numbers but not their data (can't be switched back to)

// How sure a match must be before the own AI answers (see lib/text-match.js)
export const STRICTNESS = {
  strict: { label: 'Strict — safest, answers only near-identical questions', rules: { score: 0.55, cover: 0.9, coverBack: 0.7 } },
  balanced: { label: 'Balanced (recommended)', rules: MATCH_DEFAULTS },
  loose: { label: 'Loose — answers more, with more risk of a wrong match', rules: { score: 0.35, cover: 0.75, coverBack: 0.5 } },
};
const DEFAULT_SETTINGS = { enabled: true, strictness: 'balanced', target: 2000 };

// ---------- settings ----------

let settingsCache = null;
export async function getBrainSettings({ fresh = false } = {}) {
  if (!fresh && settingsCache && settingsCache.expires > Date.now()) return settingsCache.value;
  await connectDB();
  const doc = await Setting.findOne({ key: SETTING_KEY }).lean();
  const value = { ...DEFAULT_SETTINGS, ...(doc?.value || {}) };
  if (!STRICTNESS[value.strictness]) value.strictness = DEFAULT_SETTINGS.strictness;
  settingsCache = { value, expires: Date.now() + 30 * 1000 };
  return value;
}

export async function saveBrainSettings(input = {}, { userId } = {}) {
  const current = await getBrainSettings({ fresh: true });
  const value = { ...current };
  if (typeof input.enabled === 'boolean') value.enabled = input.enabled;
  if (input.strictness !== undefined) {
    if (!Object.hasOwn(STRICTNESS, input.strictness)) throw new HttpError(400, 'Choose how strict the matching is.');
    value.strictness = input.strictness;
  }
  if (input.target !== undefined) {
    const target = Math.floor(Number(input.target));
    if (!(target >= MIN_PAIRS && target <= 100000)) throw new HttpError(400, `The goal must be between ${MIN_PAIRS} and 100,000.`);
    value.target = target;
  }
  await Setting.updateOne({ key: SETTING_KEY }, { $set: { value, updatedBy: userId } }, { upsert: true });
  settingsCache = null;
  return getBrainSettings({ fresh: true });
}

// ---------- the active version, kept in memory ----------

let activeCache = null; // { id, version, index, entries: Map(id → entry), checked }

async function loadBrain(brain) {
  const entries = await AiBrainEntry.find({ brain: brain._id }).lean();
  return {
    id: String(brain._id),
    version: brain.version,
    index: { idf: brain.idf, unknownIdf: brain.unknownIdf, docs: entries.map((e) => ({ id: String(e._id), words: e.words, t: e.t, v: e.v })) },
    entries: new Map(entries.map((e) => [String(e._id), e])),
  };
}

// Which version is active is re-checked every 30 s, so a switch on another server instance is picked up
async function getActiveBrain() {
  if (activeCache && activeCache.checked > Date.now() - 30 * 1000) return activeCache.brain;
  await connectDB();
  const head = await AiBrain.findOne({ active: true, status: 'ready' }).select('_id version').lean();
  let brain = null;
  if (head) {
    if (activeCache?.brain?.id === String(head._id)) brain = activeCache.brain;
    else brain = await loadBrain(await AiBrain.findById(head._id).select('version idf unknownIdf').lean());
  }
  activeCache = { brain, checked: Date.now() };
  return brain;
}

const forgetActive = () => {
  activeCache = null;
};

// ---------- answering ----------

// question → { text, version, matchedId, score } when the own AI knows it, otherwise null.
// Only a stand-alone question is answered here; follow-ups in a conversation need the outside AI.
export async function answerFromBrain(question) {
  const settings = await getBrainSettings();
  if (!settings.enabled) return null;
  const brain = await getActiveBrain();
  if (!brain) return null;

  const rules = STRICTNESS[settings.strictness].rules;
  const [best] = search(brain.index, question, { limit: 1, rules });
  let answer = null;
  if (best?.confident) {
    const entry = brain.entries.get(best.id);
    // Use the answer as it is now: an admin may have corrected it, or rejected or deleted it, since training
    const source = await AiQuestion.findById(entry.qa).select('answer review').lean();
    if (source && source.review !== 'rejected' && source.answer) {
      answer = { text: source.answer, version: brain.version, matchedId: entry.qa, score: best.score };
    }
  }
  AiBrain.updateOne({ _id: brain.id }, { $inc: answer ? { hits: 1 } : { misses: 1 } }).catch(() => {});
  return answer;
}

// Dashboard test box: what the active (or a chosen) version would do with a question
export async function testBrain(question, versionNumber) {
  const text = String(question || '').trim().slice(0, 2000);
  if (!text) throw new HttpError(400, 'Type a question to test.');
  await connectDB();
  let brain;
  if (versionNumber) {
    const doc = await AiBrain.findOne({ version: Number(versionNumber), status: 'ready', entriesRemoved: false }).select('version idf unknownIdf').lean();
    if (!doc) throw new HttpError(404, 'That version is not available.');
    brain = await loadBrain(doc);
  } else {
    brain = await getActiveBrain();
    if (!brain) throw new HttpError(400, 'No version is trained yet. Press “Train” first.');
  }
  const settings = await getBrainSettings();
  const matches = search(brain.index, text, { limit: 3, rules: STRICTNESS[settings.strictness].rules }).map((m) => {
    const entry = brain.entries.get(m.id);
    return { ...m, qa: String(entry.qa), question: entry.question, answer: entry.answer };
  });
  return { version: brain.version, words: words(text), answered: Boolean(matches[0]?.confident), matches };
}

// ---------- training ----------

// Q&A the next version learns from
const TRAINABLE = {
  answer: { $ne: '' },
  review: { $ne: 'rejected' },
  $or: [{ source: { $ne: 'brain' } }, { review: 'approved' }], // own answers only once an admin approved them
};

export async function trainBrain(session) {
  await connectDB();
  const started = Date.now();
  const rows = await AiQuestion.find(TRAINABLE).select('question answer review createdAt').sort({ createdAt: -1 }).lean();
  if (rows.length < MIN_PAIRS) throw new HttpError(400, `At least ${MIN_PAIRS} answered questions are needed to train. There are ${rows.length} so far.`);

  // The same question asked many times is learned once: an approved answer wins, then the newest
  rows.sort((a, b) => (b.review === 'approved') - (a.review === 'approved') || b.createdAt - a.createdAt);
  const seen = new Set();
  const unique = [];
  for (const row of rows) {
    const key = [...new Set(words(row.question))].sort().join(' ');
    if (!key || seen.has(key)) continue;
    seen.add(key);
    unique.push(row);
  }
  if (unique.length < MIN_PAIRS) throw new HttpError(400, `At least ${MIN_PAIRS} different questions are needed to train. There are ${unique.length} so far.`);

  const last = await AiBrain.findOne().sort({ version: -1 }).select('version status createdAt').lean();
  if (last?.status === 'training' && last.createdAt > new Date(Date.now() - 10 * 60 * 1000)) throw new HttpError(409, 'Training is already running. Wait a moment and reload.');
  const version = (last?.version || 0) + 1;

  const index = buildIndex(unique.map((row) => ({ id: String(row._id), text: row.question })));
  let brain;
  try {
    brain = await AiBrain.create({ version, trainedBy: session?.name || session?.email || '' });
  } catch (error) {
    if (error.code === 11000) throw new HttpError(409, 'Training is already running. Wait a moment and reload.');
    throw error;
  }

  try {
    const byId = new Map(unique.map((row) => [String(row._id), row]));
    const docs = index.docs.map((d) => {
      const row = byId.get(d.id);
      return { brain: brain._id, qa: row._id, question: row.question, answer: row.answer, words: d.words, t: d.t, v: d.v };
    });
    for (let i = 0; i < docs.length; i += 500) await AiBrainEntry.insertMany(docs.slice(i, i + 500), { ordered: false });

    // What is new compared with the active version
    const previous = await AiBrain.findOne({ active: true, status: 'ready' }).select('_id').lean();
    const known = previous ? new Set((await AiBrainEntry.distinct('qa', { brain: previous._id })).map(String)) : new Set();
    const newPairs = unique.filter((row) => !known.has(String(row._id))).length;

    await AiBrain.updateOne(
      { _id: brain._id },
      {
        $set: {
          status: 'ready',
          pairs: unique.length,
          newPairs,
          approved: unique.filter((row) => row.review === 'approved').length,
          merged: rows.length - unique.length,
          words: Object.keys(index.idf).filter((t) => t.startsWith('w:')).length,
          idf: index.idf,
          unknownIdf: index.unknownIdf,
          durationMs: Date.now() - started,
        },
      }
    );
    await activate(version);
    await pruneOldVersions();
  } catch (error) {
    await AiBrainEntry.deleteMany({ brain: brain._id }).catch(() => {});
    await AiBrain.deleteOne({ _id: brain._id }).catch(() => {});
    throw error;
  }
  return toPlain(await AiBrain.findById(brain._id).select('-idf').lean());
}

async function activate(version) {
  const brain = await AiBrain.findOne({ version, status: 'ready' }).select('_id entriesRemoved').lean();
  if (!brain) throw new HttpError(404, 'That version does not exist.');
  if (brain.entriesRemoved) throw new HttpError(400, `Version ${version} is too old to switch back to: only the last ${KEEP_VERSIONS} versions are kept.`);
  await AiBrain.updateOne({ _id: brain._id }, { $set: { active: true } });
  await AiBrain.updateMany({ _id: { $ne: brain._id }, active: true }, { $set: { active: false } });
  forgetActive();
}

async function pruneOldVersions() {
  const old = await AiBrain.find({ status: 'ready', entriesRemoved: false, active: false }).sort({ version: -1 }).skip(KEEP_VERSIONS - 1).select('_id').lean();
  for (const b of old) {
    await AiBrainEntry.deleteMany({ brain: b._id });
    await AiBrain.updateOne({ _id: b._id }, { $set: { entriesRemoved: true, idf: {} } });
  }
}

export async function switchVersion(version) {
  await connectDB();
  await activate(Number(version));
  return { version: Number(version) };
}

export async function deleteVersion(version) {
  await connectDB();
  const brain = await AiBrain.findOne({ version: Number(version) }).select('_id active').lean();
  if (!brain) throw new HttpError(404, 'That version does not exist.');
  if (brain.active) throw new HttpError(400, 'This version is in use. Switch to another version first.');
  await AiBrainEntry.deleteMany({ brain: brain._id });
  await AiBrain.deleteOne({ _id: brain._id });
  return { version: Number(version) };
}

// ---------- dashboard overview ----------

export async function getBrainOverview() {
  await connectDB();
  const since = new Date(Date.now() - 30 * 86400000);
  const [settings, versions, trainable, byReview, bySource30, lastReady] = await Promise.all([
    getBrainSettings({ fresh: true }),
    AiBrain.find().select('-idf').sort({ version: -1 }).limit(50).lean(),
    AiQuestion.countDocuments(TRAINABLE),
    AiQuestion.aggregate([{ $group: { _id: '$review', count: { $sum: 1 } } }]),
    AiQuestion.aggregate([{ $match: { createdAt: { $gte: since } } }, { $group: { _id: { $ifNull: ['$source', 'ai'] }, count: { $sum: 1 } } }]),
    AiBrain.findOne({ status: 'ready' }).sort({ version: -1 }).select('createdAt').lean(),
  ]);
  const newSinceLast = lastReady ? await AiQuestion.countDocuments({ ...TRAINABLE, createdAt: { $gt: lastReady.createdAt } }) : trainable;
  const reviews = Object.fromEntries(byReview.map((r) => [r._id || 'pending', r.count]));
  const last30 = Object.fromEntries(bySource30.map((r) => [r._id, r.count]));
  return {
    settings,
    strictness: Object.fromEntries(Object.entries(STRICTNESS).map(([k, v]) => [k, v.label])),
    minPairs: MIN_PAIRS,
    keepVersions: KEEP_VERSIONS,
    trainable,
    newSinceLast,
    reviews: { pending: reviews.pending || 0, approved: reviews.approved || 0, rejected: reviews.rejected || 0 },
    last30: { brain: last30.brain || 0, ai: last30.ai || 0 },
    active: versions.find((v) => v.active)?.version || null,
    versions: toPlain(versions),
  };
}

export const isObjectId = (id) => mongoose.isValidObjectId(id);
