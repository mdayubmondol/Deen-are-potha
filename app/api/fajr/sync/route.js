import { after } from 'next/server';
import { route, ok, fail, readJson } from '@/server/http';
import { syncParticipant } from '@/server/services/fajr.service';
import { sendFajrNotifications } from '@/server/services/email.service';
import { getClientIp } from '@/lib/visitor';
import { isRateLimited } from '@/lib/rate-limit';

export const dynamic = 'force-dynamic';

// Public: the /fajr tracker saves a profile here (no account; the random per-profile key identifies it)
export const POST = route(async ({ req }) => {
  if (isRateLimited(`fajr-sync:${getClientIp(req)}`, { limit: 300, windowMs: 15 * 60 * 1000 })) {
    return fail('অনেক বেশি অনুরোধ। কিছুক্ষণ পর আবার চেষ্টা করুন।', 429);
  }
  const { notify, participant, ...result } = await syncParticipant(await readJson(req));
  // Guardian gave an email: confirm the start / the certificate request (after the response; capped per IP)
  if (notify?.length && !isRateLimited(`fajr-email:${getClientIp(req)}`, { limit: 6, windowMs: 60 * 60 * 1000 })) {
    after(() => sendFajrNotifications(notify, participant));
  }
  return ok(result);
});
