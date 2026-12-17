import mongoose from 'mongoose';

// Keys that let the mobile app call /api/v1/deen-ai (Dashboard → Mobile App → AI API).
// Only a SHA-256 hash of the key is stored; the key itself is shown once, when it is created.
const ApiKeySchema = new mongoose.Schema(
  {
    name: { type: String, required: true, trim: true, maxlength: 60 },
    hash: { type: String, required: true, unique: true },
    preview: { type: String, default: '' }, // "dap_ab12…9f3c" for the dashboard list
    active: { type: Boolean, default: true },
    uses: { type: Number, default: 0 },
    lastUsedAt: { type: Date },
    createdBy: { type: String, default: '' },
  },
  { timestamps: true, versionKey: false }
);

// Hot reload in development re-runs this file: drop the cached model so schema changes apply
if (process.env.NODE_ENV !== 'production' && mongoose.models.ApiKey) mongoose.deleteModel('ApiKey');

export default mongoose.models.ApiKey || mongoose.model('ApiKey', ApiKeySchema);
