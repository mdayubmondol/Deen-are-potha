import mongoose from 'mongoose';
import { route, ok, HttpError } from '@/server/http';
import AiQuestion from '@/models/AiQuestion';

export const dynamic = 'force-dynamic';

// Admin: delete one saved question
export const DELETE = route(
  async ({ params }) => {
    if (!mongoose.isValidObjectId(params.id)) throw new HttpError(400, 'Invalid id.');
    const item = await AiQuestion.findByIdAndDelete(params.id).lean();
    if (!item) throw new HttpError(404, 'Question not found.');
    return ok({ _id: item._id, title: item.question.slice(0, 60) }, 'Deleted.');
  },
  { roles: ['admin'] }
);
