import mongoose from 'mongoose';

// One trained version of the site's own AI (Dashboard → Own AI → Train). The questions it knows are
// AiBrainEntry documents; this document holds the word weights (idf) and the version's numbers.
const AiBrainSchema = new mongoose.Schema(
  {
    version: { type: Number, required: true, unique: true },
    status: { type: String, enum: ['training', 'ready'], default: 'training' },
    active: { type: Boolean, default: false, index: true },
    pairs: { type: Number, default: 0 }, // questions it knows
    newPairs: { type: Number, default: 0 }, // not in the version before
    approved: { type: Number, default: 0 }, // of which approved by an admin
    merged: { type: Number, default: 0 }, // repeated questions folded into one
    words: { type: Number, default: 0 }, // vocabulary size
    idf: { type: mongoose.Schema.Types.Mixed, default: {} },
    unknownIdf: { type: Number, default: 0 },
    hits: { type: Number, default: 0 }, // answered by this version
    misses: { type: Number, default: 0 }, // sent on to the outside AI while this version was active
    entriesRemoved: { type: Boolean, default: false }, // old versions keep their numbers, not their data
    trainedBy: { type: String, default: '' },
    durationMs: { type: Number, default: 0 },
  },
  { timestamps: true, minimize: false }
);

if (process.env.NODE_ENV !== 'production' && mongoose.models.AiBrain) mongoose.deleteModel('AiBrain');

export default mongoose.models.AiBrain || mongoose.model('AiBrain', AiBrainSchema);
