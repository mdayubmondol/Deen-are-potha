// Offline evaluation of the Deen AI "own AI" (retrieval with an abstention guard) for the paper.
// Run from the project root:  node research/eval/run-eval.mjs
// Writes research/results/results.json and CSV files used by make-figures.py.
// No network, no database: the knowledge base is built in memory exactly as Dashboard → Own AI → Train does.
import { mkdirSync, writeFileSync } from 'node:fs';
import { performance } from 'node:perf_hooks';
import { pathToFileURL } from 'node:url';

const root = process.cwd();
const load = (p) => import(pathToFileURL(`${root}/${p}`).href);
const { buildSampleQa, SAMPLE_TOPICS } = await load('src/data/sample-ai-qa.js');
const { words, buildIndex, search, MATCH_DEFAULTS } = await load('src/lib/text-match.js');
const { IN_SCOPE, NEAR_MISS, OUT_OF_SCOPE } = await load('research/eval/testset.mjs');

const OUT = `${root}/research/results`;
mkdirSync(OUT, { recursive: true });

// ---------- presets (fixed in the product before this evaluation; see ai-brain.service.js) ----------
const PRESETS = {
  strict: { score: 0.55, cover: 0.9, coverBack: 0.7 },
  balanced: { ...MATCH_DEFAULTS },
  loose: { score: 0.35, cover: 0.75, coverBack: 0.5 },
};

// ---------- seeded random ----------
function seeded(seed) {
  let s = seed >>> 0;
  return () => {
    s = (s + 0x6d2b79f5) >>> 0;
    let t = s;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

// ---------- knowledge base, as the Train button builds it ----------
const answerTopic = new Map(SAMPLE_TOPICS.map(([, a], i) => [a, i]));
function knowledgeBase(rows) {
  // same de-duplication as trainBrain(): one entry per set of distinct normalised words
  const seen = new Set();
  const docs = [];
  for (const r of rows) {
    const key = [...new Set(words(r.question))].sort().join(' ');
    if (!key || seen.has(key)) continue;
    seen.add(key);
    docs.push({ id: docs.length, text: r.question, topic: answerTopic.get(r.answer) });
  }
  return docs;
}
const ALL_ROWS = buildSampleQa(2000);
const KB = knowledgeBase(ALL_ROWS);

// ---------- test queries ----------
const clean = IN_SCOPE.map(([topic, q]) => ({ q, gold: topic, kind: 'in' }));
const negatives = [...NEAR_MISS.map((q) => ({ q, gold: null, kind: 'near' })), ...OUT_OF_SCOPE.map(([k, q]) => ({ q, gold: null, kind: k === 'islamic' ? 'oos-islamic' : 'oos-other' }))];

// Noisy copies of the in-scope questions: the spelling variation real users type
const SWAPS = [
  ['নামাজ', 'নামায'], ['রোজা', 'রোযা'], ['যাকাত', 'জাকাত'], ['অজু', 'ওজু'], ['কুরআন', 'কোরান'], ['দোয়া', 'দোআ'],
  ['কি', 'কী'], ['ি', 'ী'], ['ু', 'ূ'], ['স', 'শ'], ['ন', 'ণ'], ['জ', 'য'], ['র', 'ড়'],
];
const GREET = ['আসসালামু আলাইকুম ', 'হুজুর ', 'ভাই একটু বলবেন ', 'প্লিজ জানাবেন ', ''];
const END = [' ?', ' জানাবেন', ' প্লিজ', ' দয়া করে বলুন', ''];
function noisy(text, rand) {
  let out = text;
  let changes = 0;
  for (const [a, b] of SWAPS) {
    if (changes >= 2) break;
    if (out.includes(a) && rand() < 0.45) {
      // change only one occurrence, the way a typo does
      const i = out.indexOf(a);
      out = out.slice(0, i) + b + out.slice(i + a.length);
      changes += 1;
    }
  }
  return `${GREET[Math.floor(rand() * GREET.length)]}${out}${END[Math.floor(rand() * END.length)]}`.trim();
}
const rnd = seeded(2026);
const noisyQs = clean.map((c) => ({ ...c, q: noisy(c.q, rnd), kind: 'in-noisy' }));

// Training phrasings must not leak into the test set
const trainSet = new Set(ALL_ROWS.map((r) => r.question.trim()));
const leaks = [...clean, ...negatives].filter((x) => trainSet.has(x.q.trim())).length;

// ---------- methods ----------
// Each returns { topic, conf, ok } where ok = passes the method's own answer rule at a given setting.
const rawTokens = (t) => t.toLowerCase().replace(/[^\p{L}\p{M}\p{N}\s]/gu, ' ').split(/\s+/).filter(Boolean);

function tfidfIndex(docs, tokenize) {
  const df = new Map();
  const toks = docs.map((d) => tokenize(d.text));
  for (const list of toks) for (const t of new Set(list)) df.set(t, (df.get(t) || 0) + 1);
  const n = docs.length;
  const idf = (t) => Math.log((n + 1) / ((df.get(t) || 0) + 0.5));
  const vec = (list) => {
    const c = new Map();
    for (const t of list) c.set(t, (c.get(t) || 0) + 1);
    let norm = 0;
    const v = new Map();
    for (const [t, k] of c) {
      const w = (1 + Math.log(k)) * idf(t);
      v.set(t, w);
      norm += w * w;
    }
    norm = Math.sqrt(norm) || 1;
    for (const [t, w] of v) v.set(t, w / norm);
    return v;
  };
  const vecs = toks.map(vec);
  return (text) => {
    const q = vec(tokenize(text));
    let best = -1;
    let bestScore = 0;
    vecs.forEach((d, i) => {
      let dot = 0;
      for (const [t, w] of q) if (d.has(t)) dot += w * d.get(t);
      if (dot > bestScore) {
        bestScore = dot;
        best = i;
      }
    });
    return best < 0 ? { topic: null, conf: 0 } : { topic: docs[best].topic, conf: bestScore };
  };
}

function bm25Index(docs, tokenize, k1 = 1.2, b = 0.75) {
  const toks = docs.map((d) => tokenize(d.text));
  const avg = toks.reduce((s, l) => s + l.length, 0) / toks.length;
  const df = new Map();
  for (const list of toks) for (const t of new Set(list)) df.set(t, (df.get(t) || 0) + 1);
  const n = docs.length;
  const idf = (t) => Math.log(1 + (n - (df.get(t) || 0) + 0.5) / ((df.get(t) || 0) + 0.5));
  const tf = toks.map((list) => {
    const c = new Map();
    for (const t of list) c.set(t, (c.get(t) || 0) + 1);
    return c;
  });
  return (text) => {
    const q = [...new Set(tokenize(text))];
    // normalise by the query's best possible score so one threshold works for every query
    const maxPossible = q.reduce((s, t) => s + idf(t) * (k1 + 1), 0) || 1;
    let best = -1;
    let bestScore = 0;
    tf.forEach((c, i) => {
      let s = 0;
      for (const t of q) {
        const f = c.get(t);
        if (f) s += idf(t) * ((f * (k1 + 1)) / (f + k1 * (1 - b + (b * toks[i].length) / avg)));
      }
      if (s > bestScore) {
        bestScore = s;
        best = i;
      }
    });
    return best < 0 ? { topic: null, conf: 0 } : { topic: docs[best].topic, conf: bestScore / maxPossible };
  };
}

const char3 = (t) => {
  const s = ` ${rawTokens(t).join(' ')} `;
  const out = [];
  for (let i = 0; i + 3 <= s.length; i += 1) out.push(s.slice(i, i + 3));
  return out;
};

function exactIndex(docs) {
  const norm = (t) => rawTokens(t).join(' ');
  const map = new Map(docs.map((d) => [norm(d.text), d.topic]));
  return (text) => {
    const hit = map.get(norm(text));
    return hit === undefined ? { topic: null, conf: 0 } : { topic: hit, conf: 1 };
  };
}

function ownAi(docs) {
  const index = buildIndex(docs.map((d) => ({ id: d.id, text: d.text })));
  return (text, rules = PRESETS.balanced) => {
    const top = search(index, text, { limit: 1, rules })[0];
    if (!top) return { topic: null, conf: 0, guard: false };
    const guard = top.cover >= rules.cover && top.coverBack >= rules.coverBack;
    return { topic: docs[top.id].topic, conf: top.score, guard, cover: top.cover, coverBack: top.coverBack };
  };
}

// ---------- scoring ----------
// answered & right topic = correct; answered & wrong topic (or answered a negative) = wrong; else deferred to the LLM
function judge(results) {
  const r = { n: results.length, correct: 0, wrong: 0, deferred: 0 };
  for (const x of results) {
    if (!x.answered) r.deferred += 1;
    else if (x.gold !== null && x.topic === x.gold) r.correct += 1;
    else r.wrong += 1;
  }
  return r;
}

function summarise(results) {
  const by = (k) => results.filter((x) => x.kind === k);
  const inScope = [...by('in')];
  const noisyR = by('in-noisy');
  const neg = results.filter((x) => x.gold === null);
  const all = [...inScope, ...neg];
  const j = judge(all);
  const ji = judge(inScope);
  const jn = judge(noisyR);
  const jneg = judge(neg);
  const answered = j.correct + j.wrong;
  return {
    coverage: ji.correct / ji.n, // in-scope questions answered correctly by the own AI
    inWrong: ji.wrong / ji.n,
    noisyCoverage: jn.n ? jn.correct / jn.n : null,
    noisyWrong: jn.n ? jn.wrong / jn.n : null,
    falseAnswerNeg: jneg.wrong / jneg.n, // negatives wrongly answered from the knowledge base
    nearMissFalse: judge(by('near')).wrong / by('near').length,
    oosFalse: judge(neg.filter((x) => x.kind !== 'near')).wrong / neg.filter((x) => x.kind !== 'near').length,
    precision: answered ? j.correct / answered : 1, // of everything the own AI answered, share that was right
    wrongShareAll: j.wrong / j.n,
    llmCallsAvoided: j.correct / j.n,
    answered,
    n: j.n,
  };
}

const queries = [...clean, ...noisyQs, ...negatives];
const run = (fn, answeredRule) => queries.map((x) => {
  const p = fn(x.q);
  return { ...x, topic: p.topic, conf: p.conf, guard: p.guard, answered: answeredRule(p) };
});

// Risk–coverage curve over the score threshold (clean in-scope + negatives)
function curve(preds, { useGuard = false } = {}) {
  const pool = preds.filter((x) => x.kind !== 'in-noisy');
  const nIn = pool.filter((x) => x.gold !== null).length;
  const thresholds = [...new Set(pool.map((x) => Math.round(x.conf * 1000) / 1000))].sort((a, b) => b - a);
  const pts = [];
  for (const t of [1.01, ...thresholds, 0]) {
    let correct = 0;
    let wrong = 0;
    for (const x of pool) {
      if (x.conf < t || (useGuard && !x.guard)) continue;
      if (x.gold !== null && x.topic === x.gold) correct += 1;
      else wrong += 1;
    }
    pts.push({ t, coverage: correct / nIn, wrong, answered: correct + wrong, risk: correct + wrong ? wrong / (correct + wrong) : 0 });
  }
  return pts;
}
// Best useful coverage reachable with at most `maxWrong` wrong answers on the whole test pool
const coverageAt = (pts, maxWrong) => Math.max(0, ...pts.filter((p) => p.wrong <= maxWrong).map((p) => p.coverage));

// ---------- 1. main comparison ----------
const methods = {
  'Exact match': exactIndex(KB),
  'Word TF-IDF': tfidfIndex(KB, rawTokens),
  BM25: bm25Index(KB, rawTokens),
  'Char 3-gram TF-IDF': tfidfIndex(KB, char3),
};
const own = ownAi(KB);

const main = {};
const curves = {};
for (const [name, fn] of Object.entries(methods)) {
  const preds = queries.map((x) => ({ ...x, ...fn(x.q) }));
  curves[name] = curve(preds);
  main[name] = { at0: coverageAt(curves[name], 0), at2: coverageAt(curves[name], 2), at5: coverageAt(curves[name], 5) };
}
const ownPreds = queries.map((x) => ({ ...x, ...own(x.q) }));
curves['Proposed (score only, no guard)'] = curve(ownPreds);
curves['Proposed (with coverage guard)'] = curve(ownPreds, { useGuard: true });
for (const name of ['Proposed (score only, no guard)', 'Proposed (with coverage guard)']) {
  main[name] = { at0: coverageAt(curves[name], 0), at2: coverageAt(curves[name], 2), at5: coverageAt(curves[name], 5) };
}

// Operating points of the shipped presets (fixed thresholds, not tuned on this test set)
const presets = {};
for (const [name, rules] of Object.entries(PRESETS)) {
  const preds = queries.map((x) => {
    const p = own(x.q, rules);
    return { ...x, topic: p.topic, answered: Boolean(p.topic !== null && p.conf >= rules.score && p.guard) };
  });
  presets[name] = summarise(preds);
}
// Same balanced thresholds without the guard (ablation)
{
  const rules = PRESETS.balanced;
  const preds = queries.map((x) => {
    const p = own(x.q, rules);
    return { ...x, topic: p.topic, answered: Boolean(p.topic !== null && p.conf >= rules.score) };
  });
  presets['balanced, no guard'] = summarise(preds);
}

// Failure analysis for the balanced preset
const failures = queries
  .map((x) => {
    const p = own(x.q, PRESETS.balanced);
    const answered = p.topic !== null && p.conf >= PRESETS.balanced.score && p.guard;
    return { ...x, predicted: p.topic, answered, score: p.conf, cover: p.cover, coverBack: p.coverBack };
  })
  .filter((x) => (x.answered && x.predicted !== x.gold) || (!x.answered && x.gold !== null));
const failureCounts = {
  wrong: failures.filter((f) => f.answered).length,
  deferredInScope: failures.filter((f) => !f.answered && f.kind === 'in').length,
  deferredNoisy: failures.filter((f) => !f.answered && f.kind === 'in-noisy').length,
};

// ---------- 2. versioned training: each Train click adds the data collected since the last ----------
const order = SAMPLE_TOPICS.map((_, i) => i);
{
  const r = seeded(42);
  for (let i = order.length - 1; i > 0; i -= 1) {
    const j = Math.floor(r() * (i + 1));
    [order[i], order[j]] = [order[j], order[i]];
  }
}
const versions = [];
for (const [v, share] of [[1, 0.25], [2, 0.5], [3, 0.75], [4, 1]]) {
  const known = new Set(order.slice(0, Math.round(order.length * share)));
  const docs = knowledgeBase(ALL_ROWS.filter((row) => known.has(answerTopic.get(row.answer))));
  const fn = ownAi(docs);
  const preds = queries.map((x) => {
    const p = fn(x.q);
    return { ...x, topic: p.topic, answered: Boolean(p.topic !== null && p.conf >= PRESETS.balanced.score && p.guard) };
  });
  const s = summarise(preds);
  // questions whose topic the version has NOT learned yet must be deferred, not answered
  const unseen = preds.filter((x) => (x.kind === 'in' || x.kind === 'in-noisy') && !known.has(x.gold));
  versions.push({
    version: `v${v}`,
    topics: known.size,
    entries: docs.length,
    coverage: s.coverage,
    noisyCoverage: s.noisyCoverage,
    falseAnswerNeg: s.falseAnswerNeg,
    unseenAnswered: unseen.filter((x) => x.answered).length,
    unseenTotal: unseen.length,
    llmCallsAvoided: s.llmCallsAvoided,
  });
}

// ---------- 3. speed and scale ----------
function timeIt(fn, reps) {
  const t0 = performance.now();
  for (let i = 0; i < reps; i += 1) fn(i);
  return (performance.now() - t0) / reps;
}
const scale = [];
for (const size of [500, 1000, 2000, 5000, 10000]) {
  const rows = buildSampleQa(size, 11);
  const t0 = performance.now();
  const docs = knowledgeBase(rows);
  const fn = ownAi(docs);
  const trainMs = performance.now() - t0;
  const qs = queries.map((x) => x.q);
  fn(qs[0]); // warm-up
  const perQuery = timeIt((i) => fn(qs[i % qs.length]), 400);
  scale.push({ rows: rows.length, entries: docs.length, trainMs: Math.round(trainMs), queryMs: Math.round(perQuery * 100) / 100 });
}

// ---------- 4. repeated questions: new messages that reuse phrasings users already asked ----------
// Generated with another seed; only strings that are NOT identical to a training row are kept.
const replayRows = buildSampleQa(2000, 99).filter((r) => !trainSet.has(r.question.trim())).slice(0, 500);
const replay = (() => {
  let correct = 0;
  let wrong = 0;
  for (const r of replayRows) {
    const p = own(r.question, PRESETS.balanced);
    if (p.topic === null || p.conf < PRESETS.balanced.score || !p.guard) continue;
    if (p.topic === answerTopic.get(r.answer)) correct += 1;
    else wrong += 1;
  }
  return { n: replayRows.length, correct, wrong, coverage: correct / replayRows.length };
})();

// ---------- 5. 95% Wilson intervals for the balanced preset ----------
function wilson(k, n, z = 1.96) {
  if (!n) return [0, 0];
  const p = k / n;
  const d = 1 + (z * z) / n;
  const c = p + (z * z) / (2 * n);
  const m = z * Math.sqrt((p * (1 - p)) / n + (z * z) / (4 * n * n));
  return [(c - m) / d, (c + m) / d];
}
const bal = presets.balanced;
const intervals = {
  coverage: wilson(Math.round(bal.coverage * 146), 146),
  noisyCoverage: wilson(Math.round(bal.noisyCoverage * 146), 146),
  falseAnswerNeg: wilson(Math.round(bal.falseAnswerNeg * 100), 100),
  precision: wilson(bal.answered, bal.answered),
  noGuardFalseNeg: wilson(Math.round(presets['balanced, no guard'].falseAnswerNeg * 100), 100),
};

// ---------- write ----------
const results = {
  generatedAt: new Date().toISOString(),
  knowledgeBase: { topics: SAMPLE_TOPICS.length, rows: ALL_ROWS.length, entries: KB.length, merged: ALL_ROWS.length - KB.length },
  testSet: {
    inScope: clean.length,
    inScopeNoisy: noisyQs.length,
    nearMiss: NEAR_MISS.length,
    outOfScopeIslamic: OUT_OF_SCOPE.filter(([k]) => k === 'islamic').length,
    outOfScopeOther: OUT_OF_SCOPE.filter(([k]) => k !== 'islamic').length,
    leakedFromTraining: leaks,
  },
  presets: PRESETS,
  main,
  presetResults: presets,
  failureCounts,
  failures: failures.map((f) => ({ kind: f.kind, q: f.q, gold: f.gold, predicted: f.predicted, answered: f.answered, score: f.score, cover: f.cover, coverBack: f.coverBack })),
  versions,
  scale,
  replay,
  intervals,
  noisyExamples: noisyQs.slice(0, 8).map((x) => x.q),
};
writeFileSync(`${OUT}/results.json`, JSON.stringify(results, null, 2));
const csv = ['method,threshold,coverage,wrong,answered,risk'];
for (const [name, pts] of Object.entries(curves)) for (const p of pts) csv.push(`"${name}",${p.t},${p.coverage.toFixed(4)},${p.wrong},${p.answered},${p.risk.toFixed(4)}`);
writeFileSync(`${OUT}/risk_coverage.csv`, csv.join('\n'));

console.log(JSON.stringify({ knowledgeBase: results.knowledgeBase, testSet: results.testSet, main, presetResults: presets, failureCounts, versions, scale, replay, intervals }, null, 2));
