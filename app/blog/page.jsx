import Link from 'next/link';
import { FaEye, FaFire, FaSearch } from 'react-icons/fa';
import Container from '@/components/ui/Container';
import PageHero from '@/components/deen/PageHero';
import { BlogCard, formatPostDate, formatViews } from '@/components/deen/ContentCards';
import { listBlogCategories, listPublishedBlogs, popularBlogs } from '@/server/services/blog.service';
import { toBn } from '@/lib/bn';
import { cn } from '@/lib/utils';

export const metadata = { title: 'ব্লগ', description: 'ইসলামিক জ্ঞান, নামাজ, রমজান, যাকাত, পরিবার ও সমাজসেবা বিষয়ক লেখা।' };

const SORTS = [
  { key: 'latest', label: 'সর্বশেষ' },
  { key: 'popular', label: 'জনপ্রিয়' },
];

// /blog?category=…&sort=popular&q=…&page=2 — keeps the other filters when one changes
function blogHref(current, changes) {
  const next = { ...current, page: 1, ...changes };
  const q = new URLSearchParams();
  if (next.category) q.set('category', next.category);
  if (next.sort === 'popular') q.set('sort', 'popular');
  if (next.q) q.set('q', next.q);
  if (next.page > 1) q.set('page', String(next.page));
  const s = q.toString();
  return s ? `/blog?${s}` : '/blog';
}

// 1 2 3 … 11 style page numbers
function pageList(page, count) {
  const pages = new Set([1, count, page - 1, page, page + 1].filter((p) => p >= 1 && p <= count));
  const sorted = [...pages].sort((a, b) => a - b);
  return sorted.flatMap((p, i) => (i && p - sorted[i - 1] > 1 ? ['…', p] : [p]));
}

function Chip({ href, active, children }) {
  return (
    <Link
      href={href}
      scroll={false}
      aria-current={active ? 'page' : undefined}
      className={cn(
        'shrink-0 rounded-full px-4 py-2 text-sm font-semibold transition',
        active ? 'bg-brand-600 text-white shadow' : 'bg-surface text-body ring-1 ring-line/10 hover:text-brand-700 hover:ring-brand-500/40'
      )}
    >
      {children}
    </Link>
  );
}

export default async function BlogPage({ searchParams }) {
  const params = await searchParams;
  const current = {
    q: String(params.q || '').slice(0, 100),
    category: String(params.category || '').slice(0, 60),
    sort: params.sort === 'popular' ? 'popular' : 'latest',
    page: Math.max(1, Number(params.page) || 1),
  };
  const [{ items, pageCount, total }, categories, popular] = await Promise.all([
    listPublishedBlogs({ page: current.page, search: current.q, category: current.category, sort: current.sort }),
    listBlogCategories(),
    popularBlogs(5),
  ]);
  const showFeatured = current.page === 1 && !current.q && !current.category && current.sort === 'latest';
  const [featured, ...rest] = showFeatured ? items : [null, ...items];
  const allCount = categories.reduce((t, c) => t + c.count, 0);

  return (
    <>
      <PageHero title="ব্লগ" subtitle="ইসলামিক জ্ঞান, আমল, পরিবার ও সমাজসেবার কথা।" />
      <Container className="max-w-6xl py-10">
        {/* Search + sort */}
        <div className="mb-5 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <form action="/blog" className="w-full sm:max-w-sm">
            {current.category && <input type="hidden" name="category" value={current.category} />}
            {current.sort === 'popular' && <input type="hidden" name="sort" value="popular" />}
            <label className="relative block">
              <FaSearch className="absolute left-3 top-1/2 -translate-y-1/2 text-faint" aria-hidden />
              <input name="q" defaultValue={current.q} placeholder="ব্লগ সার্চ করুন" className="w-full rounded-xl border border-line/10 bg-surface py-2.5 pl-10 pr-3 text-ink outline-none focus:border-brand-500" />
            </label>
          </form>
          <div className="flex shrink-0 rounded-xl bg-canvas-2 p-1" role="group" aria-label="সাজানো">
            {SORTS.map((s) => (
              <Link
                key={s.key}
                href={blogHref(current, { sort: s.key })}
                scroll={false}
                className={cn('flex items-center gap-1.5 rounded-lg px-4 py-1.5 text-sm font-semibold transition', current.sort === s.key ? 'bg-surface text-brand-700 shadow-sm dark:text-brand-300' : 'text-muted hover:text-ink')}
              >
                {s.key === 'popular' && <FaFire className="text-amber-500" aria-hidden />} {s.label}
              </Link>
            ))}
          </div>
        </div>

        {/* Category filter */}
        {categories.length > 0 && (
          <nav aria-label="ক্যাটাগরি" className="no-scrollbar -mx-4 mb-8 flex gap-2 overflow-x-auto px-4 pb-1">
            <Chip href={blogHref(current, { category: '' })} active={!current.category}>সকল ({toBn(allCount)})</Chip>
            {categories.map((c) => (
              <Chip key={c.name} href={blogHref(current, { category: c.name })} active={current.category === c.name}>
                {c.name} ({toBn(c.count)})
              </Chip>
            ))}
          </nav>
        )}

        <div className="grid gap-10 lg:grid-cols-[1fr_300px]">
          <div className="min-w-0">
            {(current.q || current.category) && (
              <p className="mb-4 text-muted">
                {current.category && <b className="text-ink">{current.category}</b>}
                {current.category && current.q && ' • '}
                {current.q && `“${current.q}”`} — {toBn(total)}টি লেখা
              </p>
            )}
            {!items.length && <p className="py-16 text-center text-lg text-muted">{current.q || current.category ? 'কোনো লেখা পাওয়া যায়নি।' : 'শীঘ্রই নতুন লেখা আসছে, ইনশাআল্লাহ।'}</p>}

            {featured && (
              <Link href={`/blog/${featured.slug}`} className="group mb-8 grid overflow-hidden rounded-3xl border border-line/5 bg-surface shadow-sm transition hover:shadow-lg md:grid-cols-2">
                <div className="aspect-[16/10] overflow-hidden bg-brand-100 md:aspect-auto dark:bg-brand-900/40">
                  {featured.coverImage && (
                    // eslint-disable-next-line @next/next/no-img-element -- cover images can be any URL set in the dashboard
                    <img src={featured.coverImage} alt="" className="h-full w-full object-cover transition duration-500 group-hover:scale-105" />
                  )}
                </div>
                <div className="flex flex-col justify-center p-6 md:p-8">
                  {featured.category && <span className="mb-2 text-sm font-semibold text-brand-700 dark:text-brand-300">{featured.category}</span>}
                  <h2 className="text-2xl font-bold leading-snug text-ink group-hover:text-brand-700">{featured.title}</h2>
                  <p className="mt-3 line-clamp-3 text-muted">{featured.excerpt}</p>
                  <p className="mt-6 flex items-center gap-4 text-sm text-subtle">
                    <span>{formatPostDate(featured.publishedAt)}</span>
                    <span className="inline-flex items-center gap-1.5"><FaEye aria-hidden /> {formatViews(featured.views)}</span>
                  </p>
                </div>
              </Link>
            )}

            <div className="grid gap-6 sm:grid-cols-2">
              {rest.map((post) => <BlogCard key={post._id} post={post} />)}
            </div>

            {pageCount > 1 && (
              <nav aria-label="পৃষ্ঠা" className="mt-10 flex items-center justify-center gap-1">
                {pageList(current.page, pageCount).map((p, i) =>
                  p === '…' ? (
                    <span key={`gap${i}`} className="px-2 text-muted">…</span>
                  ) : (
                    <Link
                      key={p}
                      href={blogHref(current, { page: p })}
                      aria-current={p === current.page ? 'page' : undefined}
                      className={cn('flex h-9 w-9 items-center justify-center rounded-full text-sm font-semibold', p === current.page ? 'bg-brand-600 text-white' : 'text-body hover:bg-brand-500/10')}
                    >
                      {toBn(p)}
                    </Link>
                  )
                )}
              </nav>
            )}
          </div>

          {/* Popular posts */}
          {popular.length > 0 && (
            <aside className="lg:sticky lg:top-24 lg:self-start">
              <div className="rounded-3xl border border-line/5 bg-surface p-5 shadow-sm">
                <h2 className="flex items-center gap-2 text-lg font-bold text-ink">
                  <FaFire className="text-amber-500" aria-hidden /> সবচেয়ে জনপ্রিয়
                </h2>
                <ol className="mt-4 space-y-4">
                  {popular.map((post, i) => (
                    <li key={post._id}>
                      <Link href={`/blog/${post.slug}`} className="group flex gap-3">
                        <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-brand-50 text-sm font-bold text-brand-700 dark:bg-brand-900/50 dark:text-brand-300">{toBn(i + 1)}</span>
                        <span className="min-w-0">
                          <span className="line-clamp-2 font-semibold leading-snug text-ink group-hover:text-brand-700">{post.title}</span>
                          <span className="mt-1 flex items-center gap-1.5 text-xs text-subtle"><FaEye aria-hidden /> {formatViews(post.views)} বার পড়া হয়েছে</span>
                        </span>
                      </Link>
                    </li>
                  ))}
                </ol>
                <Link href={blogHref(current, { sort: 'popular', category: '', q: '' })} className="mt-5 block rounded-xl bg-canvas-2 py-2.5 text-center text-sm font-semibold text-brand-700 hover:bg-brand-50 dark:text-brand-300">
                  সব জনপ্রিয় লেখা →
                </Link>
              </div>
            </aside>
          )}
        </div>
      </Container>
    </>
  );
}
