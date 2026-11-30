import { NextResponse } from 'next/server';

// Public: GET /api/tafsir?surah=2&ayah=255 → { paragraphs: [...] }
// Bangla Tafsir Ahsanul Bayaan (Quran.com API, resource 165). The source HTML is turned into plain
// paragraphs here, so the page never renders third-party HTML.
const TAFSIR_ID = 165;
const DAY = 24 * 60 * 60;

const ENTITIES = { amp: '&', lt: '<', gt: '>', quot: '"', '#39': "'", nbsp: ' ' };

function toParagraphs(html) {
  return String(html || '')
    .replace(/<br\s*\/?>/gi, '\n')
    .split(/<\/p>|\n{2,}/i)
    .map((p) =>
      p
        .replace(/<[^>]*>/g, '')
        .replace(/&(amp|lt|gt|quot|#39|nbsp);/g, (_, e) => ENTITIES[e])
        .replace(/\s+/g, ' ')
        .trim()
    )
    .filter(Boolean);
}

export async function GET(req) {
  const query = new URL(req.url).searchParams;
  const surah = Number(query.get('surah'));
  const ayah = Number(query.get('ayah'));
  if (!Number.isInteger(surah) || surah < 1 || surah > 114 || !Number.isInteger(ayah) || ayah < 1 || ayah > 286) {
    return NextResponse.json({ success: false, message: 'Invalid ayah.' }, { status: 400 });
  }
  try {
    const res = await fetch(`https://api.quran.com/api/v4/tafsirs/${TAFSIR_ID}/by_ayah/${surah}:${ayah}`, {
      next: { revalidate: 30 * DAY },
      signal: AbortSignal.timeout(15000),
    });
    if (!res.ok) throw new Error(`Quran.com ${res.status}`);
    const paragraphs = toParagraphs((await res.json()).tafsir?.text);
    return NextResponse.json(
      { success: true, data: { source: 'তাফসীর আহসানুল বায়ান', paragraphs } },
      { headers: { 'Cache-Control': 'public, s-maxage=2592000, stale-while-revalidate=2592000' } }
    );
  } catch (error) {
    console.error('Tafsir failed:', error.message);
    return NextResponse.json({ success: false, message: 'তাফসীর লোড করা যায়নি।' }, { status: 502 });
  }
}
