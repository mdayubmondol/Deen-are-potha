import mongoose from 'mongoose';

export const CERT_STATUSES = ['none', 'requested', 'issued', 'revoked'];

// "ফজরের বীর" 40-day Fajr challenge (public page /fajr → Dashboard → Fajr Challenge).
// The page has no accounts: each tracker profile in the browser holds a random `key` and saves itself
// through /api/fajr/sync with it. `days` maps 'YYYY-MM-DD' → 1 (prayed) or 2 (prayed, first takbir).
const FajrParticipantSchema = new mongoose.Schema(
  {
    key: { type: String, required: true, unique: true, select: false },
    name: { type: String, required: true, trim: true, maxlength: 60 },
    age: { type: String, trim: true, default: '', maxlength: 20 },
    mosque: { type: String, required: true, trim: true, maxlength: 100 },
    contact: { type: String, trim: true, default: '', maxlength: 80 },
    // Normalised name / guardian phone or email, to restore the tracker on another phone (see fajr.service)
    nameKey: { type: String, default: '' },
    contactKey: { type: String, default: '' },
    start: { type: String, required: true, match: /^\d{4}-\d{2}-\d{2}$/ },
    days: { type: Map, of: Number, default: {} },
    // Cached from `days` for sorting / filtering
    daysDone: { type: Number, default: 0, index: true },
    takbir: { type: Number, default: 0 },
    lastActiveAt: { type: Date, default: Date.now },
    certificate: {
      status: { type: String, enum: CERT_STATUSES, default: 'none', index: true },
      imam: { type: String, trim: true, default: '', maxlength: 60 },
      imamPhone: { type: String, trim: true, default: '', maxlength: 20 },
      requestedAt: { type: Date },
      // Public certificate number (random, so numbers can't be guessed in sequence)
      number: { type: String, unique: true, sparse: true },
      issuedAt: { type: Date },
      issuedBy: { type: String, default: '' },
      // Name and mosque as approved by the admin (printed on the certificate)
      name: { type: String, trim: true, default: '', maxlength: 60 },
      mosque: { type: String, trim: true, default: '', maxlength: 100 },
      note: { type: String, trim: true, default: '', maxlength: 300 },
    },
  },
  { timestamps: true, minimize: false }
);

FajrParticipantSchema.index({ createdAt: -1 });
FajrParticipantSchema.index({ nameKey: 1, contactKey: 1 });

// Hot reload in development re-runs this file: drop the cached model so schema changes apply
if (process.env.NODE_ENV !== 'production' && mongoose.models.FajrParticipant) mongoose.deleteModel('FajrParticipant');

export default mongoose.models.FajrParticipant || mongoose.model('FajrParticipant', FajrParticipantSchema);
