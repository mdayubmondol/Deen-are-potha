import mongoose from 'mongoose';

// One document per user per day: which prayers and checklist items were done (/progress)
const DailyProgressSchema = new mongoose.Schema(
  {
    user: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    date: { type: String, required: true }, // "2026-10-20" in the user's local time
    prayers: { type: Object, default: {} },
    checklist: { type: Object, default: {} },
  },
  { timestamps: true, minimize: false }
);

DailyProgressSchema.index({ user: 1, date: 1 }, { unique: true });

// Hot reload in development re-runs this file: drop the cached model so schema changes apply
if (process.env.NODE_ENV !== 'production' && mongoose.models.DailyProgress) mongoose.deleteModel('DailyProgress');

export default mongoose.models.DailyProgress || mongoose.model('DailyProgress', DailyProgressSchema);
