import mongoose from 'mongoose';

const VisitorLogSchema = new mongoose.Schema({
  ip: { type: String, default: 'Unknown' },
  country: { type: String, default: 'Unknown' },
  referrer: { type: String, default: '' },
  source: { type: String, enum: ['Direct', 'Search Engine', 'Referral'], default: 'Direct' },
  sourceName: { type: String, default: 'Direct' },
  path: { type: String, default: '/' },
  userAgent: { type: String, default: 'Unknown' },
  createdAt: { type: Date, default: Date.now, index: true },
});

// Hot reload in development re-runs this file: drop the cached model so schema changes apply
if (process.env.NODE_ENV !== 'production' && mongoose.models.VisitorLog) mongoose.deleteModel('VisitorLog');

export default mongoose.models.VisitorLog || mongoose.model('VisitorLog', VisitorLogSchema);
