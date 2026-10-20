// Hadith from the six major books (Kutub al-Sittah) with Bangla translation.
// Source 1: fawazahmed0/hadith-api (Bangla + Arabic, jsDelivr CDN with a raw GitHub mirror).
// Source 2 (fallback, Arabic only): Hadith Gading API — api.hadith.gading.dev/books/{id}?range=a-b
export const HADITH_BOOKS = [
  { id: 'bukhari', name: 'সহিহ বুখারী', total: 7563, gading: 'bukhari' },
  { id: 'muslim', name: 'সহিহ মুসলিম', total: 7563, gading: 'muslim' },
  { id: 'tirmidhi', name: 'জামে আত-তিরমিযী', total: 3956, gading: 'tirmidzi' },
  { id: 'abudawud', name: 'সুনানে আবু দাউদ', total: 5274, gading: 'abu-daud' },
  { id: 'nasai', name: 'সুনানে নাসাঈ', total: 5758, gading: 'nasai' },
  { id: 'ibnmajah', name: 'সুনানে ইবনে মাজাহ', total: 4341, gading: 'ibnu-majah' },
];

export const findBook = (id) => HADITH_BOOKS.find((b) => b.id === id);

const WEEK = 7 * 24 * 60 * 60;
const MIRRORS = [
  'https://cdn.jsdelivr.net/gh/fawazahmed0/hadith-api@1/editions',
  'https://raw.githubusercontent.com/fawazahmed0/hadith-api/1/editions',
];

async function fetchJson(url) {
  const res = await fetch(url, { next: { revalidate: WEEK }, signal: AbortSignal.timeout(10000) });
  if (!res.ok) throw new Error(`HTTP ${res.status}`);
  return res.json();
}

async function fetchEdition(edition, number) {
  for (const base of MIRRORS) {
    try {
      const data = await fetchJson(`${base}/${edition}/${number}.min.json`);
      return data.hadiths?.[0] || null;
    } catch {
      /* try the next mirror */
    }
  }
  return null;
}

const GRADE_BN = { sahih: 'সহিহ', hasan: 'হাসান', daif: 'দুর্বল (যঈফ)', "da'if": 'দুর্বল (যঈফ)', maudu: 'জাল (মাওযূ)', munkar: 'মুনকার' };

// Al-Albani's grading when given (Bukhari & Muslim are all sahih)
function gradeOf(bookId, grades = []) {
  if (bookId === 'bukhari' || bookId === 'muslim') return 'সহিহ';
  const g = grades.find((x) => /albani/i.test(x.name)) || grades[0];
  if (!g) return '';
  const key = g.grade.toLowerCase().replace(/[^a-z']/g, ' ').trim().split(' ')[0];
  return GRADE_BN[key] || g.grade;
}

async function fromFawaz(book, start, end) {
  const numbers = Array.from({ length: end - start + 1 }, (_, i) => start + i);
  const rows = await Promise.all(
    numbers.map(async (number) => {
      const [bn, ar] = await Promise.all([fetchEdition(`ben-${book.id}`, number), fetchEdition(`ara-${book.id}`, number)]);
      if (!bn?.text?.trim()) return null;
      return { number, bangla: bn.text.replace(/^[\s।]+/, ''), arabic: ar?.text || '', grade: gradeOf(book.id, bn.grades) };
    })
  );
  return rows.filter(Boolean);
}

async function fromGading(book, start, end) {
  const data = await fetchJson(`https://api.hadith.gading.dev/books/${book.gading}?range=${start}-${end}`);
  return (data.data?.hadiths || []).map((h) => ({ number: h.number, bangla: '', arabic: h.arab, grade: gradeOf(book.id) }));
}

// Hadith `start`..`end` (max 20) of a book → { items, source }
export async function getHadiths(bookId, start, end) {
  const book = findBook(bookId);
  if (!book) return { items: [], source: null };
  const from = Math.max(1, Math.min(start, book.total));
  const to = Math.min(book.total, Math.max(from, Math.min(end, from + 19)));
  const items = await fromFawaz(book, from, to);
  if (items.length) return { items, source: 'bangla' };
  try {
    return { items: await fromGading(book, from, to), source: 'gading' };
  } catch {
    return { items: [], source: null };
  }
}
