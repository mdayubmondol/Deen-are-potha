import { NextResponse } from 'next/server';
import { getHadiths, findBook } from '@/server/services/hadith.service';

// Public: GET /api/hadith?book=bukhari&range=1-20
export async function GET(req) {
  const query = new URL(req.url).searchParams;
  const book = query.get('book') || 'bukhari';
  if (!findBook(book)) return NextResponse.json({ success: false, message: 'Unknown book.' }, { status: 400 });
  const [start, end] = (query.get('range') || '1-10').split('-').map((n) => Number(n) || 1);
  const data = await getHadiths(book, start, end);
  return NextResponse.json(
    { success: true, data },
    { headers: { 'Cache-Control': data.items.length ? 'public, s-maxage=86400, stale-while-revalidate=604800' : 'no-store' } }
  );
}
