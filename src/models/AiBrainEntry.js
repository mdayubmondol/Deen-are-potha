import mongoose from 'mongoose';

// One question a trained version of the own AI knows (see AiBrain and lib/text-match.js)
const AiBrainEntrySchema = new mongoose.Schema(
  {
    brain: { type: mongoose.Schema.Types.ObjectId, ref: 'AiBrain', required: true, index: true },
    qa: { type: mongoose.Schema.Types.ObjectId, ref: 'AiQuestion', required: true }, // where the answer comes from
    question: { type: String, required: true },
    answer: { type: String, default: '' },
    words: [String],
    t: [String],
    v: [Number],
  },
  { versionKey: false }
);

if (process.env.NODE_ENV !== 'production' && mongoose.models.AiBrainEntry) mongoose.deleteModel('AiBrainEntry');

export default mongoose.models.AiBrainEntry || mongoose.model('AiBrainEntry', AiBrainEntrySchema);
