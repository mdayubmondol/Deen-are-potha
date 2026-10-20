// Blog posts — shared by the API routes and the public /blog pages (server components)
import { cache } from 'react';
import connectDB from '@/lib/db';
import Blog from '@/models/Blog';
import { escapeRegex } from '@/lib/utils';
import { str, toPlain } from '@/server/validate';

export const PAGE_SIZE = 10;
const LIST_FIELDS = 'title slug excerpt coverImage category author status featured publishedAt createdAt updatedAt views';

// Bangla-friendly slug: keeps letters (any script), marks and digits
export function slugify(text) {
  return String(text || '')
    .normalize('NFC')
    .toLowerCase()
    .replace(/[^\p{L}\p{M}\p{N}]+/gu, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 120) || 'post';
}

async function uniqueSlug(base, ignoreId) {
  let slug = base;
  for (let i = 2; await Blog.exists({ slug, ...(ignoreId && { _id: { $ne: ignoreId } }) }); i += 1) slug = `${base}-${i}`;
  return slug;
}

// Excerpt from content when none is given: first ~200 chars of text without formatting
function autoExcerpt(content) {
  return content
    .replace(/!\[[^\]]*]\([^)]*\)/g, '')
    .replace(/^#+\s*/gm, '')
    .replace(/\*\*/g, '')
    .replace(/\s+/g, ' ')
    .trim()
    .slice(0, 200);
}

export function readBlogInput(body) {
  const content = str(body.content, 100000);
  const status = body.status === 'published' ? 'published' : 'draft';
  return {
    title: str(body.title, 200),
    content,
    excerpt: str(body.excerpt, 500) || autoExcerpt(content),
    coverImage: str(body.coverImage, 1000),
    category: str(body.category, 60),
    author: str(body.author, 100),
    status,
    featured: Boolean(body.featured),
    slugInput: str(body.slug, 140),
  };
}

export async function createBlog(input) {
  const { slugInput, ...data } = input;
  const slug = await uniqueSlug(slugify(slugInput || data.title));
  const blog = await Blog.create({ ...data, slug, publishedAt: data.status === 'published' ? new Date() : null });
  return toPlain(blog.toObject());
}

export async function updateBlog(id, input) {
  const blog = await Blog.findById(id);
  if (!blog) return null;
  const { slugInput, ...data } = input;
  if (slugInput && slugify(slugInput) !== blog.slug) blog.slug = await uniqueSlug(slugify(slugInput), blog._id);
  if (data.status === 'published' && !blog.publishedAt) blog.publishedAt = new Date();
  Object.assign(blog, data);
  await blog.save();
  return toPlain(blog.toObject());
}

// Admin list (every status)
export async function listAllBlogs({ page = 1, search = '', status = '' } = {}) {
  const filter = {};
  if (status) filter.status = status;
  if (search) filter.title = new RegExp(escapeRegex(search), 'i');
  const [items, total] = await Promise.all([
    Blog.find(filter).select(LIST_FIELDS).sort({ createdAt: -1 }).skip((page - 1) * 20).limit(20).lean(),
    Blog.countDocuments(filter),
  ]);
  return { items: toPlain(items), total, page, pageCount: Math.max(1, Math.ceil(total / 20)) };
}

// Public list of published posts. sort: 'latest' (featured first, then newest) | 'popular' (most viewed).
// Never throws — pages still render without a database.
export async function listPublishedBlogs({ page = 1, search = '', category = '', sort = 'latest', limit = PAGE_SIZE } = {}) {
  try {
    await connectDB();
    const filter = { status: 'published' };
    if (category) filter.category = category;
    if (search) {
      const re = new RegExp(escapeRegex(search), 'i');
      filter.$or = [{ title: re }, { excerpt: re }];
    }
    const order = sort === 'popular' ? { views: -1, publishedAt: -1 } : { featured: -1, publishedAt: -1 };
    const [items, total] = await Promise.all([
      Blog.find(filter).select(LIST_FIELDS).sort(order).skip((page - 1) * limit).limit(limit).lean(),
      Blog.countDocuments(filter),
    ]);
    return { items: toPlain(items), total, page, pageCount: Math.max(1, Math.ceil(total / limit)) };
  } catch (error) {
    console.error('Blog list failed:', error.message);
    return { items: [], total: 0, page, pageCount: 1 };
  }
}

// Categories that have published posts: [{ name, count }], most posts first
export async function listBlogCategories() {
  try {
    await connectDB();
    const rows = await Blog.aggregate([
      { $match: { status: 'published', category: { $nin: ['', null] } } },
      { $group: { _id: '$category', count: { $sum: 1 } } },
      { $sort: { count: -1, _id: 1 } },
    ]);
    return rows.map((r) => ({ name: r._id, count: r.count }));
  } catch {
    return [];
  }
}

// Most viewed published posts (sidebar / "জনপ্রিয় পোস্ট")
export async function popularBlogs(limit = 5) {
  return (await listPublishedBlogs({ sort: 'popular', limit })).items;
}

// cache(): generateMetadata and the page share one lookup (and one view count) per request
export const getPublishedBlog = cache(async (slug) => {
  try {
    await connectDB();
    const blog = await Blog.findOneAndUpdate({ slug, status: 'published' }, { $inc: { views: 1 } }, { returnDocument: 'after' }).lean();
    return blog ? toPlain(blog) : null;
  } catch (error) {
    console.error('Blog read failed:', error.message);
    return null;
  }
});

export async function relatedBlogs(blog, limit = 3) {
  try {
    await connectDB();
    const items = await Blog.find({ status: 'published', _id: { $ne: blog._id } })
      .select(LIST_FIELDS)
      .sort({ publishedAt: -1 })
      .limit(limit)
      .lean();
    return toPlain(items);
  } catch {
    return [];
  }
}
