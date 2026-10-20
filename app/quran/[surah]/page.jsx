import Link from 'next/link';
import { notFound } from 'next/navigation';
import { FaChevronLeft, FaChevronRight } from 'react-icons/fa';
import Container from '@/components/ui/Container';
import QuranReader from '@/components/deen/quran/QuranReader';
import { getSurah } from '@/lib/quran-api';
import { revelationBn, surahNameBn } from '@/data/quran';
import { toBn } from '@/lib/bn';

export const revalidate = 2592000; // 30 days

const parse = (value) => {
  const n = Number(value);
  return Number.isInteger(n) && n >= 1 && n <= 114 ? n : null;
};

export async function generateMetadata({ params }) {
  const n = parse((await params).surah);
  if (!n) return {};
  return {
    title: `সূরা ${surahNameBn(n)}`,
    description: `সূরা ${surahNameBn(n)} — আরবি পাঠ, বাংলা অনুবাদ ও তিলাওয়াত অডিও।`,
  };
}

export default async function SurahPage({ params }) {
  const n = parse((await params).surah);
  if (!n) notFound();

  let surah;
  try {
    surah = await getSurah(n);
  } catch {
    return (
      <Container className="max-w-4xl py-20 text-center">
        <p className="text-lg text-muted">সূরাটি লোড করা যায়নি। ইন্টারনেট সংযোগ দেখে আবার চেষ্টা করুন।</p>
      </Container>
    );
  }

  const ayahs = surah.ayahs.map((a) => ({ ...a, surah: n }));

  return (
    <Container className="max-w-4xl pb-16 pt-6">
      <header className="card-green mb-6 p-6 text-center sm:p-8">
        <p className="arabic text-4xl">{surah.name.replace(/^سُورَةُ\s+/, '')}</p>
        <h1 className="mt-2 text-3xl font-bold text-white">সূরা {surahNameBn(n)}</h1>
        <p className="mt-1 text-white/85">
          {revelationBn(surah.revelationType)} • {toBn(surah.numberOfAyahs)} আয়াত • সূরা নং {toBn(n)}
        </p>
      </header>

      <QuranReader ayahs={ayahs} fullSurah={n} />

      <nav className="mt-10 flex justify-between gap-4" aria-label="সূরা">
        {n > 1 ? (
          <Link href={`/quran/${n - 1}`} className="flex items-center gap-2 rounded-full border border-line/15 px-4 py-2 font-semibold text-brand-700 hover:bg-brand-500/5 dark:text-brand-300">
            <FaChevronLeft aria-hidden /> {surahNameBn(n - 1)}
          </Link>
        ) : <span />}
        {n < 114 && (
          <Link href={`/quran/${n + 1}`} className="flex items-center gap-2 rounded-full border border-line/15 px-4 py-2 font-semibold text-brand-700 hover:bg-brand-500/5 dark:text-brand-300">
            {surahNameBn(n + 1)} <FaChevronRight aria-hidden />
          </Link>
        )}
      </nav>
    </Container>
  );
}
