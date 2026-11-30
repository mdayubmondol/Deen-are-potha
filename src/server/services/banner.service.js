import Setting from '@/models/Setting';

// Background photos for the 4:5 banner maker, uploaded by admins (Dashboard → Settings).
// Setting 'banner-images' → { items: [{ id, label }] }; each id is a Media document served by /api/media/[id].
export const BANNER_IMAGES_KEY = 'banner-images';
export const MAX_BANNER_IMAGES = 8;

export async function readBannerImages() {
  const items = (await Setting.findOne({ key: BANNER_IMAGES_KEY }).lean())?.value?.items;
  return Array.isArray(items) ? items : [];
}

export async function saveBannerImages(items, userId) {
  await Setting.updateOne({ key: BANNER_IMAGES_KEY }, { $set: { value: { items }, updatedBy: userId } }, { upsert: true });
}

export const withUrls = (items) => items.map((item) => ({ ...item, url: `/api/media/${item.id}` }));
