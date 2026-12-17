import { getClientIp } from '@/lib/visitor';
import { isRateLimited } from '@/lib/rate-limit';
import { HttpError, ok, route } from '@/server/http';
import { answerDeenAi, readMessages } from '@/server/services/deen-ai.service';
import AiQuestion from '@/models/AiQuestion';
import { toPlain } from '@/server/validate';

export const dynamic = 'force-dynamic';

const SIGN_IN = 'দ্বীন এআই ব্যবহার করতে লগইন করুন।';

// Signed-in users only. GET → my previous questions; POST → ask.
//   POST { messages: [{ role: 'user' | 'model', text }] } → { success, data: { text, source } }
// The own AI answers first when it knows; otherwise the outside AI (see deen-ai.service).
// The mobile app uses /api/v1/deen-ai with an API key instead.
export const GET = route(async ({ session }) => {
  if (!session) throw new HttpError(401, SIGN_IN);
  const [items, total] = await Promise.all([
    AiQuestion.find({ user: session._id }).select('question answer createdAt').sort({ createdAt: -1 }).limit(30).lean(),
    AiQuestion.countDocuments({ user: session._id }),
  ]);
  return ok({ items: toPlain(items), total });
});

export const POST = route(async ({ req, session }) => {
  if (!session) throw new HttpError(401, SIGN_IN);
  if (isRateLimited(`deen-ai:${session._id}`, { limit: 40, windowMs: 60 * 60 * 1000 })) {
    throw new HttpError(429, 'অনেক বেশি প্রশ্ন করা হয়েছে। কিছুক্ষণ পর আবার চেষ্টা করুন।');
  }
  const body = await req.json().catch(() => ({}));
  const messages = readMessages(body);
  const result = await answerDeenAi(messages, { user: session._id, name: session.name || '', email: session.email || '', ip: getClientIp(req), channel: 'web' });
  return ok({ text: result.text, source: result.source });
});
