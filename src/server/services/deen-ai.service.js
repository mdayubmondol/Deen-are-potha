// One Deen AI answer, shared by the website (/api/deen-ai) and the mobile app API (/api/v1/deen-ai).
// A question that starts a conversation is first tried on the site's own AI (Dashboard → Own AI);
// if it doesn't know, the outside AI answers (Dashboard → Deen AI Settings). Every question and
// answer is saved to Deen AI Q&A, which is the own AI's training data.
import { HttpError } from '@/server/http';
import { askAi } from '@/server/services/ai.service';
import { answerFromBrain } from '@/server/services/ai-brain.service';
import AiQuestion from '@/models/AiQuestion';

export const BUSY_MESSAGE = 'এই মুহূর্তে অনেকে প্রশ্ন করছেন। ৩০ সেকেন্ড পর আবার চেষ্টা করুন।';

// Untrusted { messages: [{ role, text }] } or { question } → clean list, last one from the user
export function readMessages(body) {
  let messages = Array.isArray(body?.messages) ? body.messages : [];
  if (!messages.length && typeof body?.question === 'string') messages = [{ role: 'user', text: body.question }];
  messages = messages
    .slice(-12)
    .map((m) => ({ role: m?.role === 'model' || m?.role === 'assistant' ? 'model' : 'user', text: String(m?.text ?? m?.content ?? '').slice(0, 2000) }))
    .filter((m) => m.text.trim());
  if (!messages.length || messages.at(-1).role !== 'user') throw new HttpError(400, 'প্রশ্ন লিখুন।');
  return messages;
}

async function save(doc) {
  try {
    return await AiQuestion.create(doc);
  } catch (error) {
    // Saving must not block the answer
    console.error('Saving Deen AI question failed:', error.message);
    return null;
  }
}

// asker: { user?, name, email, ip, channel?, apiKey?, appUserId? }
// → { text, source: 'own' | 'ai', id, version? }. Throws HttpError 502 when no answer could be made.
export async function answerDeenAi(messages, asker = {}) {
  const question = messages.at(-1).text;
  const base = { ...asker, question };

  // 1. The own AI, for a question that starts a conversation (follow-ups depend on what was said before)
  if (!messages.some((m) => m.role === 'model')) {
    const own = await answerFromBrain(question).catch((error) => {
      console.error('Own AI failed:', error.message);
      return null;
    });
    if (own) {
      const saved = await save({
        ...base,
        answer: own.text,
        source: 'brain',
        provider: 'own-ai',
        model: `v${own.version}`,
        brainVersion: own.version,
        matchedId: own.matchedId,
        score: own.score,
      });
      return { text: own.text, source: 'own', version: own.version, id: saved?._id ? String(saved._id) : null };
    }
  }

  // 2. The outside AI
  let result;
  try {
    result = await askAi(messages);
  } catch (error) {
    if (error instanceof HttpError) throw error;
    console.error('Deen AI failed:', error.message);
    throw new HttpError(502, /limit|429|402/i.test(error.message) ? BUSY_MESSAGE : 'উত্তর তৈরি করা যায়নি। আবার চেষ্টা করুন।');
  }
  if (!result.text) throw new HttpError(502, 'এই প্রশ্নের উত্তর দেওয়া সম্ভব হয়নি।');

  const saved = await save({ ...base, answer: result.text, source: 'ai', provider: result.provider, model: result.model });
  return { text: result.text, source: 'ai', id: saved?._id ? String(saved._id) : null };
}
