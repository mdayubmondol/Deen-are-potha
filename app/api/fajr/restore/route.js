import { route, ok, fail, readJson } from '@/server/http';
import { restoreParticipant } from '@/server/services/fajr.service';
import { getClientIp } from '@/lib/visitor';
import { isRateLimited } from '@/lib/rate-limit';

export const dynamic = 'force-dynamic';

// Public: bring back a saved tracker by name + guardian phone/email
export const POST = route(async ({ req }) => {
  if (isRateLimited(`fajr-restore:${getClientIp(req)}`, { limit: 20, windowMs: 15 * 60 * 1000 })) {
    return fail('অনেকবার চেষ্টা করা হয়েছে। কিছুক্ষণ পর আবার চেষ্টা করুন।', 429);
  }
  return ok(await restoreParticipant(await readJson(req)));
});
