import { route, ok, readJson } from '@/server/http';
import { getClientIp } from '@/lib/visitor';
import { isRateLimited } from '@/lib/rate-limit';
import { HttpError } from '@/server/http';
import { startOnlineDonation } from '@/server/services/donation.service';
import { getUserById } from '@/server/services/user.service';

export const dynamic = 'force-dynamic';

// Public: { amount, name, phone, email, message } → { url } of the SSLCommerz payment page
export const POST = route(async ({ req, session }) => {
  if (isRateLimited(`donate:${getClientIp(req)}`, { limit: 10, windowMs: 60 * 60 * 1000 })) {
    throw new HttpError(429, 'অনেকবার চেষ্টা করা হয়েছে। কিছুক্ষণ পর আবার চেষ্টা করুন।');
  }
  const user = session ? await getUserById(session._id).catch(() => null) : null;
  return ok(await startOnlineDonation(await readJson(req), new URL(req.url).origin, user));
});
