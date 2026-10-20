import { NextResponse } from 'next/server';
import connectDB from '@/lib/db';
import Media from '@/models/Media';
import Setting from '@/models/Setting';
import { BANNER_THEMES, findTheme } from '@/data/banner-themes';
import { getClientIp } from '@/lib/visitor';
import { isRateLimited } from '@/lib/rate-limit';

export const dynamic = 'force-dynamic';

const KEY = 'banner-backgrounds'; // Setting value: { [theme]: mediaId }

async function generate(prompt, seed) {
  const url = `https://image.pollinations.ai/prompt/${encodeURIComponent(prompt)}?width=1080&height=1350&nologo=true&seed=${seed}`;
  const res = await fetch(url, { signal: AbortSignal.timeout(60000) });
  const type = res.headers.get('content-type') || '';
  if (!res.ok || !type.startsWith('image/')) throw new Error(`image service ${res.status}`);
  return { data: Buffer.from(await res.arrayBuffer()), type };
}

const image = (data, type, cache) => new Response(data, { headers: { 'Content-Type': type, 'Cache-Control': cache } });

// Public: background image for the banner maker (same origin, so the canvas can export it).
//   ?theme=nabawi          → the saved image for that theme (made and saved on first use)
//   ?theme=nabawi&seed=123 → a fresh AI image just for this request (not saved); rate limited
export async function GET(req) {
  const query = new URL(req.url).searchParams;
  const theme = findTheme(query.get('theme')) || BANNER_THEMES[0];
  const seed = Number(query.get('seed')) || 0;

  try {
    if (seed) {
      if (isRateLimited(`banner-bg:${getClientIp(req)}`, { limit: 15, windowMs: 60 * 60 * 1000 })) {
        return NextResponse.json({ success: false, message: 'অনেকবার জেনারেট করা হয়েছে। কিছুক্ষণ পর চেষ্টা করুন।' }, { status: 429 });
      }
      const { data, type } = await generate(theme.prompt, seed);
      return image(data, type, 'no-store');
    }

    await connectDB();
    const saved = (await Setting.findOne({ key: KEY }).lean())?.value || {};
    if (saved[theme.key]) {
      const media = await Media.findById(saved[theme.key]).lean();
      if (media) return image(media.data.buffer ? Buffer.from(media.data.buffer) : media.data, media.contentType, 'public, max-age=604800');
    }
    const { data, type } = await generate(theme.prompt, 7);
    const media = await Media.create({ filename: `banner-${theme.key}.jpg`, contentType: type, size: data.length, data });
    await Setting.updateOne({ key: KEY }, { $set: { [`value.${theme.key}`]: String(media._id) } }, { upsert: true });
    return image(data, type, 'public, max-age=604800');
  } catch (error) {
    console.error('Banner background failed:', error.message);
    return NextResponse.json({ success: false, message: 'ব্যাকগ্রাউন্ড তৈরি করা যায়নি।' }, { status: 502 });
  }
}
