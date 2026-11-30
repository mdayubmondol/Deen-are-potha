import { route, ok, HttpError } from '@/server/http';
import Media from '@/models/Media';
import { readBannerImages, saveBannerImages, withUrls } from '@/server/services/banner.service';

export const dynamic = 'force-dynamic';

// Admin: remove one banner background (and its stored image)
export const DELETE = route(
  async ({ params, session }) => {
    const items = await readBannerImages();
    const target = items.find((item) => item.id === params.id);
    if (!target) throw new HttpError(404, 'Background not found.');
    const next = items.filter((item) => item.id !== params.id);
    await saveBannerImages(next, session._id);
    await Media.deleteOne({ _id: target.id }).catch(() => {});
    return ok({ title: target.label, items: withUrls(next) }, 'Background removed.');
  },
  { roles: ['admin'] }
);
