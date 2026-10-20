import mongoose from 'mongoose';
import connectDB from '@/lib/db';
import Media from '@/models/Media';

// Public: serve an uploaded image (immutable — a new upload gets a new id)
export async function GET(req, { params }) {
  const { id } = await params;
  if (!mongoose.isValidObjectId(id)) return new Response('Not found', { status: 404 });
  try {
    await connectDB();
    const media = await Media.findById(id).lean();
    if (!media) return new Response('Not found', { status: 404 });
    return new Response(media.data.buffer ? Buffer.from(media.data.buffer) : media.data, {
      headers: {
        'Content-Type': media.contentType,
        'Cache-Control': 'public, max-age=31536000, immutable',
      },
    });
  } catch {
    return new Response('Server error', { status: 500 });
  }
}
