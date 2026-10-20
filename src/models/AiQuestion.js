import mongoose from 'mongoose';

// Every Deen AI question and answer (Dashboard → Deen AI Q&A). Kept for 1 year.
const AiQuestionSchema = new mongoose.Schema(
  {
    user: { type: mongoose.Schema.Types.ObjectId, ref: 'User', index: true },
    name: { type: String, trim: true, default: '' },
    email: { type: String, trim: true, lowercase: true, default: '' },
    question: { type: String, required: true, maxlength: 2000 },
    answer: { type: String, default: '' },
    provider: { type: String, default: '' },
    model: { type: String, default: '' },
    ip: { type: String, default: '' },
    createdAt: { type: Date, default: Date.now, expires: 60 * 60 * 24 * 365 },
  },
  { versionKey: false }
);

AiQuestionSchema.index({ createdAt: -1 });

// Hot reload in development re-runs this file: drop the cached model so schema changes apply
if (process.env.NODE_ENV !== 'production' && mongoose.models.AiQuestion) mongoose.deleteModel('AiQuestion');

export default mongoose.models.AiQuestion || mongoose.model('AiQuestion', AiQuestionSchema);
