import { route, ok, created, HttpError } from '@/server/http';
import Media from '@/models/Media';
import { MAX_BANNER_IMAGES, readBannerImages, saveBannerImages, withUrls } from '@/server/services/banner.service';

export const dynamic = 'force-dynamic';

// Banner maker backgrounds (see banner.service.js)
const MAX_BYTES = 3 * 1024 * 1024;
const TYPES = ['image/jpeg', 'image/png', 'image/webp'];

// Public: the list the banner maker shows
export const GET = route(async () => ok(withUrls(await readBannerImages())));

// Admin: upload one background (multipart "file", optional "label")
export const POST = route(
  async ({ req, session }) => {
    const form = await req.formData().catch(() => null);
    const file = form?.get('file');
    if (!file || typeof file === 'string') throw new HttpError(400, 'Choose an image to upload.');
    if (!TYPES.includes(file.type)) throw new HttpError(400, 'Only JPG, PNG or WebP images are allowed.');
    if (file.size > MAX_BYTES) throw new HttpError(400, 'Image must be 3 MB or smaller.');
    const items = await readBannerImages();
    if (items.length >= MAX_BANNER_IMAGES) throw new HttpError(400, `Up to ${MAX_BANNER_IMAGES} backgrounds. Remove one first.`);

    const label = String(form.get('label') || '').trim().slice(0, 60) || `ব্যাকগ্রাউন্ড ${items.length + 1}`;
    const media = await Media.create({
      filename: String(file.name || '').slice(0, 200),
      contentType: file.type,
      size: file.size,
      data: Buffer.from(await file.arrayBuffer()),
    });
    const next = [...items, { id: String(media._id), label }];
    await saveBannerImages(next, session._id);
    return created({ title: label, items: withUrls(next) }, 'Background added.');
  },
  { roles: ['admin'] }
);
