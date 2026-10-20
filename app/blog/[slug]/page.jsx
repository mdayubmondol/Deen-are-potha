import Link from 'next/link';
import { notFound } from 'next/navigation';
import { FaEye, FaFacebookF, FaFire, FaLinkedinIn, FaWhatsapp } from 'react-icons/fa';
import { FaXTwitter } from 'react-icons/fa6';
import Container from '@/components/ui/Container';
import BlogContent from '@/components/deen/BlogContent';
import DonateButton from '@/components/deen/DonateButton';
import { BlogCard, formatPostDate, formatViews } from '@/components/deen/ContentCards';
import { getPublishedBlog, popularBlogs, relatedBlogs } from '@/server/services/blog.service';
import { siteConfig } from '@/config/site';

export async function generateMetadata({ params }) {
  const post = await getPublishedBlog(decodeURIComponent((await params).slug));
  if (!post) return { title: 'লেখা পাওয়া যায়নি' };
  return {
    title: post.title,
    description: post.excerpt,
    openGraph: { title: post.title, description: post.excerpt, type: 'article', images: post.coverImage ? [post.coverImage] : undefined },
  };
}

export default async function BlogPostPage({ params }) {
  const slug = decodeURIComponent((await params).slug);
  const post = await getPublishedBlog(slug);
  if (!post) notFound();
  const [related, popular] = await Promise.all([relatedBlogs(post), popularBlogs(5)]);
  const url = encodeURIComponent(`${siteConfig.url}/blog/${post.slug}`);
  const shares = [
    { label: 'Facebook', icon: FaFacebookF, href: `https://www.facebook.com/sharer/sharer.php?u=${url}` },
    { label: 'WhatsApp', icon: FaWhatsapp, href: `https://wa.me/?text=${url}` },
    { label: 'LinkedIn', icon: FaLinkedinIn, href: `https://www.linkedin.com/sharing/share-offsite/?url=${url}` },
    { label: 'X', icon: FaXTwitter, href: `https://twitter.com/intent/tweet?url=${url}&text=${encodeURIComponent(post.title)}` },
  ];

  return (
    <>
      <header className="relative overflow-hidden bg-brand-900 text-white">
        {post.coverImage && (
          // eslint-disable-next-line @next/next/no-img-element -- cover images can be any URL set in the dashboard
          <img src={post.coverImage} alt="" className="absolute inset-0 h-full w-full object-cover opacity-30" />
        )}
        <div className="absolute inset-0 bg-gradient-to-t from-brand-900 via-brand-900/70 to-transparent" />
        <Container className="relative max-w-6xl py-14 md:py-20">
          <p className="text-sm text-white/85">
            {formatPostDate(post.publishedAt)}
            {post.category && ` • ${post.category}`}
            {post.author && ` • ${post.author}`}
            {' • '}
            <FaEye className="inline" aria-hidden /> {formatViews(post.views)} বার পড়া হয়েছে
          </p>
          <h1 className="mt-3 max-w-3xl text-3xl font-bold leading-tight text-white md:text-4xl">{post.title}</h1>
        </Container>
      </header>

      <Container className="grid max-w-6xl gap-10 py-10 lg:grid-cols-[1fr_300px]">
        <article className="min-w-0">
          <BlogContent content={post.content} />
        </article>
        <aside className="space-y-5 lg:sticky lg:top-24 lg:self-start">
          <div className="flex items-center justify-between rounded-2xl bg-brand-50 px-5 py-4 dark:bg-brand-900/40">
            <span className="font-semibold text-ink">শেয়ার করুন</span>
            <div className="flex gap-2">
              {shares.map(({ label, icon: Icon, href }) => (
                <a key={label} href={href} target="_blank" rel="noopener noreferrer" aria-label={label} className="flex h-9 w-9 items-center justify-center rounded-full bg-ink text-canvas transition hover:bg-brand-600 hover:text-white">
                  <Icon size={14} />
                </a>
              ))}
            </div>
          </div>
          <div className="card-green p-6 text-center">
            <p className="text-2xl font-bold text-white">চলুন একসাথে দ্বীনের পথে এগিয়ে যাই</p>
            <DonateButton variant="light" className="mt-5 w-full rounded-xl py-3" />
            <Link href="/zakat/calculator" className="mt-3 block rounded-xl border border-white/50 py-3 font-semibold text-white hover:bg-white/10">যাকাত হিসাব করুন</Link>
          </div>
          {popular.length > 0 && (
            <div className="rounded-2xl border border-line/5 bg-surface p-5 shadow-sm">
              <p className="flex items-center gap-2 font-bold text-ink"><FaFire className="text-amber-500" aria-hidden /> জনপ্রিয় লেখা</p>
              <ol className="mt-4 space-y-3">
                {popular.filter((p) => p._id !== post._id).slice(0, 4).map((p) => (
                  <li key={p._id}>
                    <Link href={`/blog/${p.slug}`} className="group block">
                      <span className="line-clamp-2 text-sm font-semibold leading-snug text-ink group-hover:text-brand-700">{p.title}</span>
                      <span className="mt-0.5 flex items-center gap-1 text-xs text-subtle"><FaEye aria-hidden /> {formatViews(p.views)}</span>
                    </Link>
                  </li>
                ))}
              </ol>
            </div>
          )}
        </aside>
      </Container>

      {related.length > 0 && (
        <section className="bg-canvas-2 py-12">
          <Container className="max-w-6xl">
            <h2 className="mb-6 text-center text-3xl font-bold text-ink">আরও পড়ুন</h2>
            <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
              {related.map((p) => <BlogCard key={p._id} post={p} />)}
            </div>
          </Container>
        </section>
      )}
    </>
  );
}
