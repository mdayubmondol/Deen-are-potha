import { route, created, HttpError } from '@/server/http';
import Media from '@/models/Media';

export const dynamic = 'force-dynamic';

const MAX_BYTES = 2 * 1024 * 1024;
const TYPES = ['image/jpeg', 'image/png', 'image/webp', 'image/gif'];

// Signed-in users: upload one image (multipart field "file") → { _id, url } — blog images, profile photos
export const POST = route(
  async ({ req }) => {
    const form = await req.formData().catch(() => null);
    const file = form?.get('file');
    if (!file || typeof file === 'string') throw new HttpError(400, 'Choose an image to upload.');
    if (!TYPES.includes(file.type)) throw new HttpError(400, 'Only JPG, PNG, WebP or GIF images are allowed.');
    if (file.size > MAX_BYTES) throw new HttpError(400, 'Image must be 2 MB or smaller.');
    const media = await Media.create({
      filename: String(file.name || '').slice(0, 200),
      contentType: file.type,
      size: file.size,
      data: Buffer.from(await file.arrayBuffer()),
    });
    return created({ _id: media._id, title: media.filename, url: `/api/media/${media._id}` }, 'Image uploaded.');
  },
  { auth: true }
);
