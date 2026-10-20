import { route, ok } from '@/server/http';
import AiQuestion from '@/models/AiQuestion';
import { escapeRegex } from '@/lib/utils';
import { toPlain } from '@/server/validate';

export const dynamic = 'force-dynamic';

// Admin: every Deen AI question & answer, newest first. ?page=&search= (question, answer, name, email)
export const GET = route(
  async ({ query }) => {
    const page = Math.max(1, Number(query.get('page')) || 1);
    const search = query.get('search') || '';
    const filter = {};
    if (search) {
      const re = new RegExp(escapeRegex(search), 'i');
      filter.$or = [{ question: re }, { answer: re }, { name: re }, { email: re }];
    }
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    const [items, total, all, todayCount, users] = await Promise.all([
      AiQuestion.find(filter).sort({ createdAt: -1 }).skip((page - 1) * 20).limit(20).lean(),
      AiQuestion.countDocuments(filter),
      AiQuestion.estimatedDocumentCount(),
      AiQuestion.countDocuments({ createdAt: { $gte: today } }),
      AiQuestion.distinct('user'),
    ]);
    return ok({
      items: toPlain(items),
      total,
      page,
      pageCount: Math.max(1, Math.ceil(total / 20)),
      stats: { all, today: todayCount, users: users.length },
    });
  },
  { roles: ['admin'] }
);
