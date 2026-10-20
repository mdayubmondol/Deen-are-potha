import mongoose from 'mongoose';

export const BLOG_STATUSES = ['draft', 'published'];

// `content` is plain text with light formatting (see src/components/deen/BlogContent.jsx):
// blank line = new paragraph, "## " heading, "- " list item, **bold**, ![caption](image-url)
const BlogSchema = new mongoose.Schema(
  {
    title: { type: String, required: [true, 'Title is required'], trim: true, maxlength: 200 },
    slug: { type: String, required: true, unique: true, trim: true },
    excerpt: { type: String, trim: true, default: '', maxlength: 500 },
    content: { type: String, required: [true, 'Content is required'] },
    coverImage: { type: String, trim: true, default: '' },
    category: { type: String, trim: true, default: '' },
    author: { type: String, trim: true, default: '' },
    status: { type: String, enum: BLOG_STATUSES, default: 'draft' },
    featured: { type: Boolean, default: false },
    publishedAt: { type: Date, default: null },
    views: { type: Number, default: 0 },
  },
  { timestamps: true }
);

BlogSchema.index({ status: 1, publishedAt: -1 });

// Hot reload in development re-runs this file: drop the cached model so schema changes apply
if (process.env.NODE_ENV !== 'production' && mongoose.models.Blog) mongoose.deleteModel('Blog');

export default mongoose.models.Blog || mongoose.model('Blog', BlogSchema);
