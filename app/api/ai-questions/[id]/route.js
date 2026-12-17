import mongoose from 'mongoose';
import { route, ok, readJson, HttpError } from '@/server/http';
import AiQuestion from '@/models/AiQuestion';
import { toPlain } from '@/server/validate';

export const dynamic = 'force-dynamic';

function idOf(params) {
  if (!mongoose.isValidObjectId(params.id)) throw new HttpError(400, 'Invalid id.');
  return params.id;
}

// Admin review: { review?: 'pending' | 'approved' | 'rejected', answer?: corrected text }
// Approved and corrected answers are what the next "Train" of the own AI learns.
export const PUT = route(
  async ({ req, params, session }) => {
    const body = await readJson(req);
    const item = await AiQuestion.findById(idOf(params));
    if (!item) throw new HttpError(404, 'Question not found.');

    if (body.answer !== undefined) {
      const answer = String(body.answer).trim();
      if (!answer) throw new HttpError(400, 'The answer can’t be empty.');
      if (answer.length > 20000) throw new HttpError(400, 'The answer is too long.');
      if (answer !== item.answer) {
        if (item.originalAnswer === undefined) item.originalAnswer = item.answer;
        item.answer = answer;
      }
    }
    if (body.review !== undefined) {
      if (!['pending', 'approved', 'rejected'].includes(body.review)) throw new HttpError(400, 'Invalid review.');
      item.review = body.review;
    }
    item.reviewedBy = session.name || session.email || '';
    item.reviewedAt = new Date();
    await item.save();

    const saved = await AiQuestion.findById(item._id).populate('matchedId', 'question').lean();
    const message = { approved: 'Approved — the next training uses this answer.', rejected: 'Rejected — this answer won’t be used again.' }[body.review] || 'Saved.';
    return ok({ ...toPlain(saved), title: item.question.slice(0, 60) }, message);
  },
  { roles: ['admin'] }
);

// Admin: delete one saved question
export const DELETE = route(
  async ({ params }) => {
    const item = await AiQuestion.findByIdAndDelete(idOf(params)).lean();
    if (!item) throw new HttpError(404, 'Question not found.');
    return ok({ _id: item._id, title: item.question.slice(0, 60) }, 'Deleted.');
  },
  { roles: ['admin'] }
);
