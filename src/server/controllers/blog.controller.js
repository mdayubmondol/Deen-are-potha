// Blog CRUD (admin) — public reading goes through blog.service from the /blog pages
import { revalidatePath } from 'next/cache';
import mongoose from 'mongoose';
import Blog from '@/models/Blog';
import { ok, created, HttpError, readJson } from '@/server/http';
import { toPlain } from '@/server/validate';
import { createBlog, listAllBlogs, readBlogInput, updateBlog } from '@/server/services/blog.service';

function validId(id) {
  if (!mongoose.isValidObjectId(id)) throw new HttpError(400, 'Invalid id.');
  return id;
}

function validate(input) {
  if (!input.title) throw new HttpError(400, 'Title is required.');
  if (!input.content) throw new HttpError(400, 'Content is required.');
  return input;
}

// Public pages are cached; refresh them after any change
function refreshPublicPages(slug) {
  revalidatePath('/');
  revalidatePath('/blog');
  if (slug) revalidatePath(`/blog/${slug}`);
}

export async function list({ query }) {
  const page = Math.max(1, Number(query.get('page')) || 1);
  return ok(await listAllBlogs({ page, search: query.get('search') || '', status: query.get('status') || '' }));
}

export async function create({ req, session }) {
  const input = validate(readBlogInput(await readJson(req)));
  if (!input.author) input.author = session.name || '';
  const blog = await createBlog(input);
  refreshPublicPages(blog.slug);
  return created(blog, 'Post created.');
}

export async function read({ params }) {
  const blog = await Blog.findById(validId(params.id)).lean();
  if (!blog) throw new HttpError(404, 'Post not found.');
  return ok(toPlain(blog));
}

export async function update({ req, params }) {
  const input = validate(readBlogInput(await readJson(req)));
  const before = await Blog.findById(validId(params.id)).select('slug').lean();
  const blog = await updateBlog(params.id, input);
  if (!blog) throw new HttpError(404, 'Post not found.');
  refreshPublicPages(blog.slug);
  if (before?.slug !== blog.slug) refreshPublicPages(before?.slug);
  return ok(blog, 'Post saved.');
}

export async function remove({ params }) {
  const blog = await Blog.findByIdAndDelete(validId(params.id)).lean();
  if (!blog) throw new HttpError(404, 'Post not found.');
  refreshPublicPages(blog.slug);
  return ok({ _id: blog._id, title: blog.title }, 'Post deleted.');
}
