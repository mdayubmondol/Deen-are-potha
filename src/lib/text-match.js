// Finds the saved question closest to a new one — the "brain" behind Deen AI's own answers.
// No AI model: questions become weighted term vectors (TF-IDF over words, word pairs and letter
// groups), and two questions are as similar as the cosine of their vectors (0 = nothing in common, 1 = same).
// Bangla spelling variants are folded together first (নামায/নামাজ, রোযা/রোজা, ী/ি, শ/ষ/স…), common
// endings are cut (নামাজের → নামাজ) and synonyms share one word (কত/কয়, স্বর্ণ/সোনা…).
//
// A wrong religious answer is worse than asking the fallback AI, so a match is only trusted when
//   - the vectors are close (score), and
//   - almost every important word of the new question is in the saved one (cover) — "যোহরের নামাজ কয়
//     রাকাত" must not get the answer saved for "ফজরের নামাজ কয় রাকাত" — and
//   - the saved question doesn't ask about much more than the new one (coverBack).

// Spelling folds, so differently written words become one
function fold(text) {
  return String(text)
    .normalize('NFC')
    .toLowerCase()
    .replace(/\u200c|\u200d|\u0981/g, '') // zero-width joiners, chandrabindu
    .replace(/\u09AF\u09BC|\u09DF/g, '\u09DF') // য় stays য়
    .replace(/\u09AF/g, '\u099C') // য → জ   (নামায = নামাজ, যাকাত = জাকাত)
    .replace(/\u09C0/g, '\u09BF') // ী → ি
    .replace(/\u09C2/g, '\u09C1') // ূ → ু
    .replace(/[\u09B6\u09B7]/g, '\u09B8') // শ ষ → স
    .replace(/\u09A3/g, '\u09A8') // ণ → ন
    .replace(/\u0988/g, '\u0987') // ঈ → ই
    .replace(/\u098A/g, '\u0989') // ঊ → উ
    .replace(/\u09DC/g, '\u09B0') // ড় → র
    .replace(/[০-৯]/g, (d) => String(d.charCodeAt(0) - 0x09e6));
}

// Words that don't change what is being asked (greetings, "please tell me", "I", "is it allowed"…)
const STOP = new Set(
  `আসসালামু আলাইকুম সালাম ভাই আপু হুজুর শায়খ প্লিজ দয়া করে জানাবেন জানতে চাই চাচ্ছি বলবেন বলুন বলেন জানান একটু
  আমি আমার আমাকে আমাদের আমরা আপনি আপনার এই ওই সেই এটা এটি ওটা যে সে তা ও এবং আর বা কিন্তু তো তাহলে
  হয় হবে হলে হল হলো আছে ছিল করা করে করি করবো করব করতে একটা একটি টা টি কোন কোনো উচিত যদি জন্য সম্পর্কে নিয়ে
  কি কী কিনা না যাবে যায় দিতে দেওয়া দেয়া নিতে নেওয়া রেখে থাকা থাকলে অবস্থায় পড়ার পড়া পড়তে পড়লে পরিমাণ বিষয়ে
  i me my we is are am the a an of to in on and or please tell about what's what can do does it be amount`
    .split(/\s+/)
    .filter(Boolean)
    .map(fold)
);

// Longest first; only cut when enough of the word is left
const SUFFIXES = ['গুলোর', 'গুলির', 'গুলো', 'গুলি', 'দেরকে', 'দের', 'েরা', 'য়ের', 'ের', 'টির', 'টার', 'টিতে', 'টি', 'টা', 'কে', 'তেই', 'তে', 'েই', 'ে', 'র'].map(fold);

// One word per meaning (Islamic Bangla + a little English). The first word of each group is kept.
const SYNONYM_GROUPS = [
  'কত কয় কয়টি কয়টা কতটি কতটা কতো how many much',
  'রাকাত রাকআত রাকাআত রাকায়াত রাকাআত rakat rakah rakats raka',
  'ভাঙ ভঙ্গ ভাঙ্গ ভাঙা ভাঙ্গা ভাঙবে ভাঙ্গবে ভাঙে ভাঙ্গে ভাঙার ভাঙ্গার নষ্ট break breaks invalidate',
  'নিয়ম পদ্ধতি কিভাবে কীভাবে তরিকা how method way',
  'সোনা স্বর্ন স্বর্ণ gold',
  'রুপা রৌপ্য silver',
  'সুন্নত সুন্নাত সুন্নাহ sunnah sunnat',
  'তারাবি তারাবিহ তারাবীহ taraweeh tarawih',
  'জুমা জুম্মা জুমআ জুমুআ jumma jumuah friday',
  'ইস্তিখারা ইস্তেখারা istikhara',
  'কুরআন কোরআন কুরান quran koran',
  'দোয়া দুআ দুয়া দোআ দোয়া dua',
  'নামাজ সালাত নামাজ salah salat prayer namaz',
  'রোজা সাওম সিয়াম fasting fast roza sawm',
  'কুরবানি কোরবানি কুরবানী qurbani',
  'ফজিলত ফজিলাত fazilat virtue virtues benefit benefits',
  'মহিলা নারী woman women',
  'অজু ওজু wudu ablution',
  'যাকাত zakat zakah',
  'ফজর fajr',
  'জোহর যোহর জুহর zuhr dhuhr',
  'আসর asr',
  'মাগরিব maghrib',
  'এসা ইসা ইশা এশা isha',
  'নিসাব nisab',
  'কার কাদের কাহার who whom',
].map((group) => group.split(/\s+/).map(fold));
const SYNONYMS = new Map();
for (const group of SYNONYM_GROUPS) for (const word of group) SYNONYMS.set(word, group[0]);

function stem(word) {
  if (SYNONYMS.has(word)) return SYNONYMS.get(word);
  for (const s of SUFFIXES) {
    if (word.length - s.length >= 3 && word.endsWith(s)) {
      const root = word.slice(0, -s.length);
      return SYNONYMS.get(root) || root;
    }
  }
  return word;
}

// The words that carry the question's meaning, in order
export function words(text) {
  return fold(text)
    .replace(/[^\p{L}\p{M}\p{N}]+/gu, ' ')
    .split(' ')
    .filter((w) => w && !STOP.has(w))
    .map(stem)
    .filter((w) => !STOP.has(w));
}

// Term → count. w: word · b: word pair (keeps word order) · g: 3 letters (catches small typos)
function termsOf(list) {
  const counts = new Map();
  const add = (t, n = 1) => counts.set(t, (counts.get(t) || 0) + n);
  list.forEach((w, i) => {
    add(`w:${w}`);
    if (i) add(`b:${list[i - 1]} ${w}`);
    const letters = [...`_${w}_`];
    for (let j = 0; j + 3 <= letters.length; j++) add(`g:${letters.slice(j, j + 3).join('')}`);
  });
  return counts;
}

const KIND_WEIGHT = { w: 1, b: 0.8, g: 0.25 };

// Weighted, length-normalised vector: { t: [terms], v: [weights] }
function vectorize(counts, idf, unknownIdf) {
  const t = [];
  const v = [];
  let norm = 0;
  for (const [term, tf] of counts) {
    const known = Object.hasOwn(idf, term);
    const weight = (1 + Math.log(tf)) * (known ? idf[term] : unknownIdf) * KIND_WEIGHT[term[0]];
    norm += weight * weight; // unknown terms count against the match, but can't match anything
    if (!known) continue;
    t.push(term);
    v.push(weight);
  }
  norm = Math.sqrt(norm) || 1;
  return { t, v: v.map((x) => x / norm) };
}

// docs: [{ id, text }] → { idf, unknownIdf, docs: [{ id, words, t, v }] } — plain data, safe to store
export function buildIndex(docs) {
  const prepared = docs.map((d) => {
    const list = words(d.text);
    return { id: d.id, words: [...new Set(list)], counts: termsOf(list) };
  });
  const df = new Map();
  for (const { counts } of prepared) for (const term of counts.keys()) df.set(term, (df.get(term) || 0) + 1);
  const n = prepared.length;
  const idf = {};
  for (const [term, f] of df) idf[term] = Math.log((n + 1) / (f + 0.5));
  const unknownIdf = Math.log((n + 1) / 0.5);
  return { idf, unknownIdf, docs: prepared.map(({ id, words: w, counts }) => ({ id, words: w, ...vectorize(counts, idf, unknownIdf) })) };
}

// Two spellings of one word: same letters in 3-letter groups (Dice ≥ 0.7)
function sameWord(a, b) {
  if (a === b) return true;
  if (Math.min(a.length, b.length) < 4) return false;
  const grams = (w) => {
    const letters = [...`_${w}_`];
    return new Set(letters.slice(0, -2).map((_, i) => letters.slice(i, i + 3).join('')));
  };
  const ga = grams(a);
  const gb = grams(b);
  let shared = 0;
  for (const g of ga) if (gb.has(g)) shared++;
  return (2 * shared) / (ga.size + gb.size) >= 0.7;
}

// Share of `from`'s importance (idf) that `to` also has
function coverage(index, from, to) {
  let total = 0;
  let found = 0;
  for (const w of from) {
    const weight = index.idf[`w:${w}`] ?? index.unknownIdf;
    total += weight;
    if (to.some((x) => sameWord(w, x))) found += weight;
  }
  return total ? found / total : 0;
}

export const MATCH_DEFAULTS = { score: 0.45, cover: 0.85, coverBack: 0.6 };

// Best matches for `text`, each with { id, score, cover, coverBack, confident }
export function search(index, text, { limit = 3, rules = MATCH_DEFAULTS } = {}) {
  const list = words(text);
  if (!list.length) return [];
  const query = vectorize(termsOf(list), index.idf, index.unknownIdf);
  const q = new Map(query.t.map((t, i) => [t, query.v[i]]));
  const scored = [];
  for (const doc of index.docs) {
    let dot = 0;
    for (let i = 0; i < doc.t.length; i++) {
      const w = q.get(doc.t[i]);
      if (w) dot += w * doc.v[i];
    }
    if (dot > 0) scored.push({ doc, score: Math.min(1, dot) });
  }
  const unique = [...new Set(list)];
  return scored
    .sort((a, b) => b.score - a.score)
    .slice(0, limit)
    .map(({ doc, score }) => {
      const cover = coverage(index, unique, doc.words);
      const coverBack = coverage(index, doc.words, unique);
      const round = (x) => Math.round(x * 1000) / 1000;
      return {
        id: doc.id,
        score: round(score),
        cover: round(cover),
        coverBack: round(coverBack),
        confident: score >= rules.score && cover >= rules.cover && coverBack >= rules.coverBack,
      };
    });
}
