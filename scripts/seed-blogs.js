// Adds the 20 sample blog posts (scripts/sample-blogs.js) as published posts.
//   npm run seed-blogs            → add/update the samples (matched by slug, safe to run again)
//                                   and give posts under 100 views a starting view count
//   npm run seed-blogs -- --remove → delete the samples again
import mongoose from 'mongoose';
import Blog from '../src/models/Blog.js';
import { SAMPLE_BLOGS } from './sample-blogs.js';

const uri = process.env.MONGO_URI;
if (!uri) {
  console.error('MONGO_URI is not set (run with: npm run seed-blogs)');
  process.exit(1);
}

// Same rules as slugify() in src/server/services/blog.service.js
const slugify = (text) =>
  String(text).normalize('NFC').toLowerCase().replace(/[^\p{L}\p{M}\p{N}]+/gu, '-').replace(/^-+|-+$/g, '').slice(0, 120);

const excerptOf = (content) =>
  content.replace(/^>.*$/gm, '').replace(/^#+\s*/gm, '').replace(/\*\*/g, '').replace(/\[([^\]]+)]\([^)]*\)/g, '$1').replace(/\s+/g, ' ').trim().slice(0, 200);

await mongoose.connect(uri);
const slugs = SAMPLE_BLOGS.map((b) => slugify(b.title));

if (process.argv.includes('--remove')) {
  const { deletedCount } = await Blog.deleteMany({ slug: { $in: slugs } });
  console.log(`Removed ${deletedCount} sample posts.`);
} else {
  const now = Date.now();
  for (const [i, post] of SAMPLE_BLOGS.entries()) {
    const slug = slugs[i];
    await Blog.updateOne(
      { slug },
      {
        $set: {
          title: post.title,
          content: post.content,
          excerpt: excerptOf(post.content),
          coverImage: `/blog-covers/${post.cover}.svg`,
          category: post.category,
          author: 'দীন এর পথে ডেস্ক',
          status: 'published',
          featured: Boolean(post.featured),
        },
        // One post per day going back, newest first; keep views/date if it already exists
        $setOnInsert: { publishedAt: new Date(now - i * 24 * 60 * 60 * 1000), views: 0 },
      },
      { upsert: true }
    );
  }
  console.log(`Saved ${SAMPLE_BLOGS.length} sample posts.`);

  // Starting view counts so "জনপ্রিয়" has something to rank: every published post with fewer than
  // 100 views gets a random 150–2,500 (real visits keep adding to it)
  const fresh = await Blog.find({ status: 'published', views: { $lt: 100 } }).select('_id').lean();
  for (const { _id } of fresh) {
    await Blog.updateOne({ _id }, { $set: { views: 150 + Math.floor(Math.random() * 2350) } });
  }
  console.log(`Gave ${fresh.length} posts a starting view count.`);
}

await mongoose.disconnect();
