// API keys for the mobile app (Dashboard → Mobile App → AI API). A key looks like "dap_" + 40 hex
// characters; only its SHA-256 hash is saved, so a lost key cannot be shown again, only replaced.
import { createHash, randomBytes } from 'node:crypto';
import connectDB from '@/lib/db';
import ApiKey from '@/models/ApiKey';
import AiQuestion from '@/models/AiQuestion';
import { HttpError } from '@/server/http';
import { str } from '@/server/validate';

const PREFIX = 'dap_';
const MAX_KEYS = 20;
const hashOf = (key) => createHash('sha256').update(key).digest('hex');

export async function listApiKeys() {
  await connectDB();
  const since = new Date(Date.now() - 30 * 86400000);
  const [keys, total, last30, own30] = await Promise.all([
    ApiKey.find().select('-hash').sort({ createdAt: -1 }).lean(),
    AiQuestion.countDocuments({ channel: 'app' }),
    AiQuestion.countDocuments({ channel: 'app', createdAt: { $gte: since } }),
    AiQuestion.countDocuments({ channel: 'app', source: 'brain', createdAt: { $gte: since } }),
  ]);
  return { keys: keys.map((k) => ({ ...k, _id: String(k._id) })), stats: { total, last30, own30 } };
}

export async function createApiKey(input = {}, session) {
  const name = str(input.name, 60);
  if (!name) throw new HttpError(400, 'Give the key a name, e.g. "Android app".');
  await connectDB();
  if ((await ApiKey.countDocuments()) >= MAX_KEYS) throw new HttpError(400, `At most ${MAX_KEYS} keys. Delete an old one first.`);
  const key = `${PREFIX}${randomBytes(20).toString('hex')}`;
  const doc = await ApiKey.create({ name, hash: hashOf(key), preview: `${key.slice(0, 8)}…${key.slice(-4)}`, createdBy: session?.email || '' });
  // The only time the full key leaves the server
  return { _id: String(doc._id), name, key, preview: doc.preview, title: name };
}

export async function updateApiKey(id, input = {}) {
  await connectDB();
  const set = {};
  if (typeof input.active === 'boolean') set.active = input.active;
  if (input.name !== undefined) {
    const name = str(input.name, 60);
    if (!name) throw new HttpError(400, 'Name is required.');
    set.name = name;
  }
  const doc = await ApiKey.findByIdAndUpdate(id, { $set: set }, { returnDocument: 'after' }).select('-hash').lean();
  if (!doc) throw new HttpError(404, 'Key not found.');
  cache.clear();
  return { ...doc, _id: String(doc._id), title: doc.name };
}

export async function deleteApiKey(id) {
  await connectDB();
  const doc = await ApiKey.findByIdAndDelete(id).select('name').lean();
  if (!doc) throw new HttpError(404, 'Key not found.');
  cache.clear();
  return { _id: id, title: doc.name };
}

// ---------- checking a request ----------
// Valid keys are cached for 30 s so each question doesn't cost an extra lookup; a disabled or deleted
// key stops working within that time on other servers (immediately on this one).
const cache = new Map();

export function keyFromRequest(req) {
  const auth = req.headers.get('authorization') || '';
  const bearer = /^Bearer\s+(.+)$/i.exec(auth)?.[1];
  return (bearer || req.headers.get('x-api-key') || '').trim();
}

export async function verifyApiKey(raw) {
  if (!raw || !raw.startsWith(PREFIX) || raw.length > 100) throw new HttpError(401, 'Missing or invalid API key.');
  const hash = hashOf(raw);
  const hit = cache.get(hash);
  let doc = hit && hit.expires > Date.now() ? hit.doc : null;
  if (!doc) {
    await connectDB();
    doc = await ApiKey.findOne({ hash }).select('name active').lean();
    if (doc) cache.set(hash, { doc, expires: Date.now() + 30000 });
  }
  if (!doc) throw new HttpError(401, 'Missing or invalid API key.');
  if (!doc.active) throw new HttpError(403, 'This API key is disabled.');
  ApiKey.updateOne({ _id: doc._id }, { $inc: { uses: 1 }, $set: { lastUsedAt: new Date() } }).catch(() => {});
  return { _id: doc._id, name: doc.name };
}
