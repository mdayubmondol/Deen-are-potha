import Link from 'next/link';
import { FaChevronRight, FaEye } from 'react-icons/fa';
import { toBn } from '@/lib/bn';

export function BlogCard({ post }) {
  return (
    <Link href={`/blog/${post.slug}`} className="group flex h-full flex-col overflow-hidden rounded-3xl border border-line/5 bg-surface shadow-sm transition hover:shadow-lg">
      <div className="aspect-[16/10] overflow-hidden bg-brand-100 dark:bg-brand-900/40">
        {post.coverImage ? (
          // eslint-disable-next-line @next/next/no-img-element -- cover images can be any URL set in the dashboard
          <img src={post.coverImage} alt="" loading="lazy" className="h-full w-full object-cover transition duration-500 group-hover:scale-105" />
        ) : (
          <div className="flex h-full items-center justify-center text-5xl text-brand-600/40">۞</div>
        )}
      </div>
      <div className="flex flex-1 flex-col p-5">
        {post.category && <span className="mb-2 text-xs font-semibold text-brand-700 dark:text-brand-300">{post.category}</span>}
        <h3 className="line-clamp-2 text-lg font-bold leading-snug text-ink group-hover:text-brand-700">{post.title}</h3>
        <p className="mt-2 line-clamp-3 text-sm leading-relaxed text-muted">{post.excerpt}</p>
        <p className="mt-auto flex items-center justify-between gap-3 pt-4 text-sm text-subtle">
          <span>{formatPostDate(post.publishedAt || post.createdAt)}</span>
          <span className="inline-flex items-center gap-1.5"><FaEye aria-hidden /> {formatViews(post.views)}</span>
        </p>
      </div>
    </Link>
  );
}

// 1234 → "১,২৩৪" ; 15300 → "১৫.৩ হাজার"
export function formatViews(views = 0) {
  if (views >= 10000) return `${toBn((views / 1000).toFixed(1).replace(/.0$/, ''))} হাজার`;
  return toBn(views.toLocaleString('en-IN'));
}

const MONTHS = ['জানুয়ারি', 'ফেব্রুয়ারি', 'মার্চ', 'এপ্রিল', 'মে', 'জুন', 'জুলাই', 'আগস্ট', 'সেপ্টেম্বর', 'অক্টোবর', 'নভেম্বর', 'ডিসেম্বর'];

// "১৩ অক্টোবর, ২০২৬" in Bangladesh time
export function formatPostDate(value) {
  if (!value) return '';
  const [y, m, d] = new Intl.DateTimeFormat('en-CA', { timeZone: 'Asia/Dhaka' }).format(new Date(value)).split('-').map(Number);
  return `${toBn(d)} ${MONTHS[m - 1]}, ${toBn(y)}`;
}

export function ZakatCards() {
  const cards = [
    { href: '/zakat/guide', title: 'যাকাত গাইড', text: 'নিসাব, কোন সম্পদে যাকাত, কাকে দেবেন — বাংলাদেশের প্রেক্ষাপটে সহজ নির্দেশিকা।', emoji: '📖' },
    { href: '/zakat/calculator', title: 'যাকাত ক্যালকুলেটর', text: 'স্বর্ণ-রুপার ভরি দর, নগদ, সঞ্চয়পত্র ও ব্যবসার হিসাব দিয়ে টাকায় যাকাত বের করুন।', emoji: '🧮' },
    { href: '/zakat/guide#fitra', title: 'ফিতরা ও উশর', text: 'সদকাতুল ফিতরের পরিমাণ ও ফসলের যাকাত (উশর) কীভাবে দেবেন জেনে নিন।', emoji: '🌾' },
  ];
  return (
    <div className="grid gap-5 md:grid-cols-3">
      {cards.map((c) => (
        <Link key={c.href} href={c.href} className="group overflow-hidden rounded-3xl bg-surface shadow-sm transition hover:shadow-lg">
          <div className="flex h-32 items-center justify-center bg-gradient-to-br from-brand-100 to-leaf/40 text-6xl dark:from-brand-900/50 dark:to-brand-800/40" aria-hidden>
            {c.emoji}
          </div>
          <div className="flex items-start gap-4 p-5">
            <div className="flex-1">
              <h3 className="text-xl font-bold text-ink">{c.title}</h3>
              <p className="mt-1 text-sm leading-relaxed text-muted">{c.text}</p>
            </div>
            <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-line/15 text-muted transition group-hover:border-brand-500 group-hover:text-brand-600">
              <FaChevronRight aria-hidden />
            </span>
          </div>
        </Link>
      ))}
    </div>
  );
}
