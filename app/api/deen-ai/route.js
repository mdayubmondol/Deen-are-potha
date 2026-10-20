import { NextResponse } from 'next/server';
import { getClientIp } from '@/lib/visitor';
import { isRateLimited } from '@/lib/rate-limit';
import { HttpError, ok, route } from '@/server/http';
import { askAi } from '@/server/services/ai.service';
import AiQuestion from '@/models/AiQuestion';
import { toPlain } from '@/server/validate';

export const dynamic = 'force-dynamic';

const SIGN_IN = 'দ্বীন এআই ব্যবহার করতে লগইন করুন।';

// Signed-in users only. GET → my previous questions; POST → ask.
//   POST { messages: [{ role: 'user' | 'model', text }] } → { success, data: { text } }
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

  let messages;
  try {
    const body = await req.json();
    messages = (Array.isArray(body.messages) ? body.messages : [])
      .slice(-12)
      .map((m) => ({ role: m.role === 'model' ? 'model' : 'user', text: String(m.text || '').slice(0, 2000) }))
      .filter((m) => m.text.trim());
  } catch {
    messages = [];
  }
  if (!messages.length || messages.at(-1).role !== 'user') throw new HttpError(400, 'প্রশ্ন লিখুন।');

  let result;
  try {
    result = await askAi(messages);
  } catch (error) {
    if (error instanceof HttpError) throw error;
    console.error('Deen AI failed:', error.message);
    const busy = /limit|429|402/i.test(error.message);
    return NextResponse.json(
      { success: false, message: busy ? 'এই মুহূর্তে অনেকে প্রশ্ন করছেন। ৩০ সেকেন্ড পর আবার চেষ্টা করুন।' : 'উত্তর তৈরি করা যায়নি। আবার চেষ্টা করুন।' },
      { status: 502 }
    );
  }
  if (!result.text) return NextResponse.json({ success: false, message: 'এই প্রশ্নের উত্তর দেওয়া সম্ভব হয়নি।' }, { status: 502 });

  // Saving must not block the answer
  await AiQuestion.create({
    user: session._id,
    name: session.name || '',
    email: session.email || '',
    question: messages.at(-1).text,
    answer: result.text,
    provider: result.provider,
    model: result.model,
    ip: getClientIp(req),
  }).catch((error) => console.error('Saving Deen AI question failed:', error.message));

  return ok({ text: result.text });
});
