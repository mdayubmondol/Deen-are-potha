// Latin Quran transliteration (Tanzil "en.transliteration": "Alhamdu lillaahi Rabbil 'aalameen")
// → Bangla script uccharon ("আলহামদু লিল্লাহি রাব্বিল আলামীন"). Rule based and approximate.

const CONSONANTS = {
  sh: 'শ', th: 'ছ', kh: 'খ', gh: 'গ', dh: 'য', b: 'ব', t: 'ত', j: 'জ', h: 'হ', d: 'দ', z: 'য', r: 'র', s: 'স',
  f: 'ফ', q: 'ক্ব', k: 'ক', l: 'ল', m: 'ম', n: 'ন', w: 'ও', y: 'য়', g: 'গ', p: 'প', v: 'ভ', c: 'ক', x: 'ক্স',
};
// [independent form, sign after a consonant]
const VOWELS = {
  aa: ['আ', 'া'], ee: ['ঈ', 'ী'], oo: ['ঊ', 'ূ'], ai: ['আই', 'াই'], au: ['আও', 'াও'],
  a: ['আ', 'া'], i: ['ই', 'ি'], u: ['উ', 'ু'], e: ['এ', 'ে'], o: ['ও', 'ো'],
};
const DIGRAPHS = ['sh', 'th', 'kh', 'gh', 'dh'];
const isVowelAt = (s, i) => /[aeiou]/.test(s[i] || '');

// Split one word into tokens: { c: 'kh' } consonant or { v: 'aa' } vowel
function tokenize(word) {
  const tokens = [];
  let i = 0;
  while (i < word.length) {
    const two = word.slice(i, i + 2);
    const ch = word[i];
    if (/[aeiou]/.test(ch)) {
      // diphthongs: ay/aw (not followed by a vowel) behave like ai/au
      if ((two === 'ay' || two === 'aw') && !isVowelAt(word, i + 2)) {
        tokens.push({ v: two === 'ay' ? 'ai' : 'au' });
        i += 2;
        continue;
      }
      const v = ['aa', 'ee', 'oo', 'ai', 'au'].includes(two) ? two : ch;
      tokens.push({ v });
      i += v.length;
      // "aaa" → treat the extra a as part of the long vowel
      while (v === 'aa' && word[i] === 'a') i += 1;
      continue;
    }
    if (DIGRAPHS.includes(two)) {
      tokens.push({ c: two });
      i += 2;
      continue;
    }
    if (CONSONANTS[ch]) tokens.push({ c: ch });
    i += 1; // unknown characters (', digits) are dropped
  }
  return tokens;
}

function wordToBangla(raw) {
  // ' (ain/hamza) is kept as a separator so "yashfa'u" is not read as the diphthong "au"
  const word = raw.toLowerCase().replace(/['‘’\x60]/g, '|').replace(/[^a-z|]/g, '');
  if (!word.replace(/\|/g, '')) return '';
  if (/^(allah|allaah)$/.test(word)) return 'আল্লাহ';
  const t = tokenize(word);
  let out = '';
  for (let k = 0; k < t.length; k += 1) {
    const tok = t[k];
    const prev = t[k - 1];
    const next = t[k + 1];
    if (tok.v) {
      const [independent, sign] = VOWELS[tok.v];
      out += prev?.c ? sign : independent;
      continue;
    }
    const c = tok.c;
    // y: "ya" → ইয়া (word start) / য়া (after a vowel) / ্যা (after a consonant); "yy" → য়্য
    if (c === 'y') {
      if (next?.c === 'y') out += prev ? 'য়্' : 'ইয়্';
      else if (next?.v) out += !prev ? 'ইয়' : prev.c === 'y' ? 'য' : prev.c ? '্য' : 'য়';
      else out += 'ই';
      continue;
    }
    // w: "wa" → ওয়া; word-initial "wu" → উ; otherwise উ
    if (c === 'w' && !prev && (next?.v === 'u' || next?.v === 'oo')) {
      out += VOWELS[next.v][0];
      k += 1;
      continue;
    }
    if (c === 'w') {
      out += next?.v ? (prev?.c === 'w' ? 'য়' : 'ওয়') : 'উ';
      continue;
    }
    out += CONSONANTS[c];
    // Doubled consonant (shadda) → conjunct: ল্ল, ব্ব, ন্ন
    if (next?.c === c) out += '্';
  }
  return out;
}

export function toBanglaUccharon(latin) {
  if (!latin) return '';
  return latin
    .replace(/([aeiou])\1{2,}/gi, '$1$1') // "Meeem", "maaa" → long vowel
    .replace(/\bmww\b/gi, 'maa')
    .replace(/([nm])w\b/gi, '$1') // "sinatunw" (nasal marker)
    .replace(/\bl(?=yy)/g, 'i') // source typo "lyyaaka"
    .replace(/[-–]/g, ' ')
    .split(/\s+/)
    .map(wordToBangla)
    .filter(Boolean)
    .join(' ');
}
