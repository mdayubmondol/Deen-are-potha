import { route, ok } from '@/server/http';
import AiQuestion from '@/models/AiQuestion';
import { escapeRegex } from '@/lib/utils';
import { toPlain } from '@/server/validate';

export const dynamic = 'force-dynamic';

const PAGE_SIZE = 20;

// Admin: every Deen AI question & answer, newest first.
//   ?page=&search= (question, answer, name, email) &source=ai|brain &review=pending|approved|rejected
//   &channel=web|app|test (test = the sample data added from this page)
export const GET = route(
  async ({ query }) => {
    const page = Math.max(1, Math.floor(Number(query.get('page'))) || 1);
    const search = query.get('search') || '';
    const source = query.get('source');
    const review = query.get('review');
    const channel = query.get('channel');
    const filter = {};
    if (search) {
      const re = new RegExp(escapeRegex(search.slice(0, 200)), 'i');
      filter.$or = [{ question: re }, { answer: re }, { name: re }, { email: re }];
    }
    if (source === 'brain') filter.source = 'brain';
    if (source === 'ai') filter.source = { $ne: 'brain' };
    if (review === 'pending') filter.review = { $nin: ['approved', 'rejected'] };
    if (review === 'approved' || review === 'rejected') filter.review = review;
    if (channel === 'app') filter.channel = 'app';
    if (channel === 'web') filter.channel = { $ne: 'app' };
    if (channel === 'test') filter.sample = true;

    const today = new Date();
    today.setHours(0, 0, 0, 0);
    const [items, total, all, todayCount, users, own, samples, app] = await Promise.all([
      AiQuestion.find(filter).populate('matchedId', 'question').sort({ createdAt: -1 }).skip((page - 1) * PAGE_SIZE).limit(PAGE_SIZE).lean(),
      AiQuestion.countDocuments(filter),
      AiQuestion.estimatedDocumentCount(),
      AiQuestion.countDocuments({ createdAt: { $gte: today } }),
      AiQuestion.distinct('user'),
      AiQuestion.countDocuments({ source: 'brain' }),
      AiQuestion.countDocuments({ sample: true }),
      AiQuestion.countDocuments({ channel: 'app' }),
    ]);
    return ok({
      items: toPlain(items),
      total,
      page,
      pageCount: Math.max(1, Math.ceil(total / PAGE_SIZE)),
      stats: { all, today: todayCount, users: users.filter(Boolean).length, own, samples, app },
    });
  },
  { roles: ['admin'] }
);
