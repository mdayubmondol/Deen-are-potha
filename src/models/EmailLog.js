import mongoose from 'mongoose';

export const EMAIL_TYPES = ['welcome', 'manual', 'test', 'fajr-welcome', 'fajr-request', 'fajr-certificate'];
export const EMAIL_STATUSES = ['sent', 'failed'];

// Every email the site tries to send (Dashboard → Emails). Kept for 1 year.
const EmailLogSchema = new mongoose.Schema(
  {
    to: { type: String, required: true, lowercase: true, trim: true, index: true },
    subject: { type: String, required: true, trim: true, maxlength: 300 },
    type: { type: String, enum: EMAIL_TYPES, default: 'manual', index: true },
    status: { type: String, enum: EMAIL_STATUSES, required: true, index: true },
    // Body as sent (capped) so admins can see what went out
    html: { type: String, default: '', maxlength: 100000 },
    error: { type: String, default: '', maxlength: 1000 },
    messageId: { type: String, default: '' },
    // Account the email was about (welcome) and the admin who sent it (manual)
    user: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
    sentBy: { type: String, default: '' },
    createdAt: { type: Date, default: Date.now, expires: 60 * 60 * 24 * 365 },
  },
  { versionKey: false }
);

// Hot reload in development re-runs this file: drop the cached model so schema changes apply
if (process.env.NODE_ENV !== 'production' && mongoose.models.EmailLog) mongoose.deleteModel('EmailLog');

export default mongoose.models.EmailLog || mongoose.model('EmailLog', EmailLogSchema);
