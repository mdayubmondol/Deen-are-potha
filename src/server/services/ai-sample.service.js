// Test data for Deen AI Q&A: ~2000 user-style questions with checked answers (src/data/sample-ai-qa.js),
// saved with sample: true. Removing them also stops the own AI from using them at once, because
// the own AI re-reads each answer from Deen AI Q&A before giving it.
import connectDB from '@/lib/db';
import AiQuestion from '@/models/AiQuestion';
import { HttpError } from '@/server/http';
import { buildSampleQa } from '@/data/sample-ai-qa';

export const SAMPLE_COUNT = 2000;

export async function countSamples() {
  await connectDB();
  return AiQuestion.countDocuments({ sample: true });
}

export async function addSamples() {
  await connectDB();
  if (await AiQuestion.exists({ sample: true })) throw new HttpError(409, 'Test Q&A are already added. Delete them first to add again.');
  const now = Date.now();
  const docs = buildSampleQa(SAMPLE_COUNT).map((s, i) => ({
    question: s.question,
    answer: s.answer,
    name: s.name,
    email: '',
    provider: 'sample',
    model: 'test-data',
    source: 'ai',
    channel: i % 3 === 0 ? 'app' : 'web',
    sample: true,
    createdAt: new Date(now - s.daysAgo * 86400000 - s.minutes * 60000),
  }));
  for (let i = 0; i < docs.length; i += 500) await AiQuestion.insertMany(docs.slice(i, i + 500), { ordered: false });
  return { added: docs.length, title: `${docs.length} test Q&A` };
}

export async function removeSamples() {
  await connectDB();
  const { deletedCount } = await AiQuestion.deleteMany({ sample: true });
  return { removed: deletedCount, title: `${deletedCount} test Q&A` };
}
