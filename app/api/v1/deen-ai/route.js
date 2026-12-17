import { getClientIp } from '@/lib/visitor';
import { isRateLimited } from '@/lib/rate-limit';
import { HttpError, ok, route } from '@/server/http';
import { keyFromRequest, verifyApiKey } from '@/server/services/api-key.service';
import { answerDeenAi, readMessages } from '@/server/services/deen-ai.service';
import { str } from '@/server/validate';

export const dynamic = 'force-dynamic';
export const maxDuration = 90;

// Deen AI for the mobile app. Needs an API key from Dashboard → Mobile App → AI API, sent as
// "Authorization: Bearer dap_…" (or "X-Api-Key: dap_…"). Docs and code samples are on that page.
//   GET                                          → check the key works
//   POST { question, user?: { id, name, email } } → { answer, source: 'own' | 'ai', id }
//   POST { messages: [{ role: 'user' | 'model', text }], user? } for a conversation (last message = the question)
const PER_USER = { limit: 30, windowMs: 60 * 60 * 1000 };
const PER_KEY = { limit: 3000, windowMs: 60 * 60 * 1000 };

export const GET = route(async ({ req }) => {
  const key = await verifyApiKey(keyFromRequest(req));
  return ok({ ok: true, key: key.name, ask: 'POST this URL with { "question": "..." }' });
});

export const POST = route(async ({ req }) => {
  const key = await verifyApiKey(keyFromRequest(req));
  const body = await req.json().catch(() => {
    throw new HttpError(400, 'Request body must be JSON.');
  });
  const user = body && typeof body.user === 'object' && body.user ? body.user : {};
  const appUserId = str(user.id ?? '', 100);
  const ip = getClientIp(req);

  // Per app user (or per phone IP when the app sends no user id), and for the whole key
  if (isRateLimited(`v1-ai:${key._id}:${appUserId || ip}`, PER_USER)) throw new HttpError(429, 'অনেক বেশি প্রশ্ন করা হয়েছে। কিছুক্ষণ পর আবার চেষ্টা করুন।');
  if (isRateLimited(`v1-ai-key:${key._id}`, PER_KEY)) throw new HttpError(429, 'এই মুহূর্তে অনেকে প্রশ্ন করছেন। কিছুক্ষণ পর আবার চেষ্টা করুন।');

  const messages = readMessages(body);
  const result = await answerDeenAi(messages, {
    name: str(user.name ?? '', 100),
    email: str(user.email ?? '', 200).toLowerCase(),
    ip,
    channel: 'app',
    apiKey: key._id,
    appUserId: appUserId || undefined,
  });
  return ok({ answer: result.text, source: result.source, id: result.id });
});
