import mongoose from 'mongoose';

// Images uploaded from the dashboard (blog covers / inline images), served by /api/media/[id].
// Stored in MongoDB so uploads work on any host, including serverless ones.
const MediaSchema = new mongoose.Schema(
  {
    filename: { type: String, trim: true, default: '' },
    contentType: { type: String, required: true },
    size: { type: Number, required: true },
    data: { type: Buffer, required: true },
  },
  { timestamps: true }
);

// Hot reload in development re-runs this file: drop the cached model so schema changes apply
if (process.env.NODE_ENV !== 'production' && mongoose.models.Media) mongoose.deleteModel('Media');

export default mongoose.models.Media || mongoose.model('Media', MediaSchema);
