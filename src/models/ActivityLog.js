import mongoose from 'mongoose';

export const ACTIVITY_ACTIONS = ['create', 'update', 'delete', 'logout', 'password_change'];

// Something a signed-in user did (changed a setting, signed out…).
// Written automatically for every successful change made through the API (src/server/http.js).
// Shown in Dashboard → User Activity. Kept for 180 days (TTL index on createdAt).
const ActivityLogSchema = new mongoose.Schema({
  user: { type: mongoose.Schema.Types.ObjectId, ref: 'User', index: true },
  name: { type: String, trim: true, default: '' },
  email: { type: String, trim: true, lowercase: true, default: '' },
  role: { type: String, default: '' },
  action: { type: String, default: '' },
  entity: { type: String, default: '' }, // e.g. 'Site settings'
  entityId: { type: String, default: '' },
  summary: { type: String, default: '' }, // human-readable sentence
  method: { type: String, default: '' },
  path: { type: String, default: '' },
  ip: { type: String, default: '' },
  country: { type: String, default: '' },
  browser: { type: String, default: '' },
  os: { type: String, default: '' },
  device: { type: String, default: '' },
  createdAt: { type: Date, default: Date.now, expires: 60 * 60 * 24 * 180 },
});

// Hot reload in development re-runs this file: drop the cached model so schema changes apply
if (process.env.NODE_ENV !== 'production' && mongoose.models.ActivityLog) mongoose.deleteModel('ActivityLog');

export default mongoose.models.ActivityLog || mongoose.model('ActivityLog', ActivityLogSchema);
