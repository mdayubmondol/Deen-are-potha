import mongoose from 'mongoose';

// Every Deen AI question and answer (Dashboard → Deen AI Q&A). Kept permanently: they are the
// training data of the site's own AI (Dashboard → Own AI).
//   source 'ai'    → answered by the outside AI (provider/model)
//   source 'brain' → answered by the own AI (brainVersion), copied from the saved question matchedId
//   review         → admins approve, edit or reject answers; rejected ones are never used for training
//   channel        → 'web' (the /deen-ai page) or 'app' (the mobile app, through /api/v1/deen-ai with an API key)
//   sample         → test data added from Dashboard → Deen AI Q&A; removed with one click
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
    source: { type: String, enum: ['ai', 'brain'], default: 'ai' },
    brainVersion: { type: Number },
    matchedId: { type: mongoose.Schema.Types.ObjectId, ref: 'AiQuestion' },
    score: { type: Number },
    review: { type: String, enum: ['pending', 'approved', 'rejected'], default: 'pending' },
    originalAnswer: { type: String }, // the answer before an admin first edited it
    reviewedBy: { type: String, default: '' },
    reviewedAt: { type: Date },
    channel: { type: String, enum: ['web', 'app'], default: 'web' },
    apiKey: { type: mongoose.Schema.Types.ObjectId, ref: 'ApiKey' },
    appUserId: { type: String, trim: true, maxlength: 100 },
    sample: { type: Boolean },
    createdAt: { type: Date, default: Date.now },
  },
  { versionKey: false }
);

AiQuestionSchema.index({ createdAt: -1 });
AiQuestionSchema.index({ source: 1, review: 1, createdAt: -1 });
AiQuestionSchema.index({ sample: 1 }, { sparse: true });
AiQuestionSchema.index({ channel: 1, createdAt: -1 });

// Hot reload in development re-runs this file: drop the cached model so schema changes apply
if (process.env.NODE_ENV !== 'production' && mongoose.models.AiQuestion) mongoose.deleteModel('AiQuestion');

export default mongoose.models.AiQuestion || mongoose.model('AiQuestion', AiQuestionSchema);
