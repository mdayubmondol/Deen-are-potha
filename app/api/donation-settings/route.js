import { route, ok, readJson } from '@/server/http';
import { getDonationSettings, getPublicDonationInfo, saveDonationSettings } from '@/server/services/donation.service';

export const dynamic = 'force-dynamic';

// Public: enabled methods, online payment on/off, transparency totals. ?admin=1 (admins) → full settings
export const GET = route(async ({ query, session }) => {
  if (query.get('admin') && session?.role === 'admin') return ok(await getDonationSettings());
  return ok(await getPublicDonationInfo());
});

// Admin: save methods, SSLCommerz and transparency numbers
export const PUT = route(
  async ({ req, session }) => ok({ ...(await saveDonationSettings(await readJson(req), { userId: session._id })), title: 'Donation settings' }, 'Saved.'),
  { roles: ['admin'] }
);
