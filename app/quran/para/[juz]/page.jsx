import Link from 'next/link';
import { notFound } from 'next/navigation';
import { FaChevronLeft, FaChevronRight } from 'react-icons/fa';
import Container from '@/components/ui/Container';
import QuranReader from '@/components/deen/quran/QuranReader';
import { getJuz } from '@/lib/quran-api';
import { JUZ_RANGES, surahNameBn } from '@/data/quran';
import { toBn } from '@/lib/bn';

export const revalidate = 2592000; // 30 days

const parse = (value) => {
  const n = Number(value);
  return Number.isInteger(n) && n >= 1 && n <= 30 ? n : null;
};

export async function generateMetadata({ params }) {
  const n = parse((await params).juz);
  return n ? { title: `পারা ${toBn(n)}`, description: `কুরআনের ${toBn(n)} নম্বর পারা — আরবি ও বাংলা অনুবাদ।` } : {};
}

export default async function ParaPage({ params }) {
  const n = parse((await params).juz);
  if (!n) notFound();

  let ayahs;
  try {
    ayahs = await getJuz(n);
  } catch {
    return (
      <Container className="max-w-4xl py-20 text-center">
        <p className="text-lg text-muted">পারাটি লোড করা যায়নি। ইন্টারনেট সংযোগ দেখে আবার চেষ্টা করুন।</p>
      </Container>
    );
  }
  const [from, to] = JUZ_RANGES[n - 1];

  return (
    <Container className="max-w-4xl pb-16 pt-6">
      <header className="card-green mb-6 p-6 text-center sm:p-8">
        <h1 className="text-3xl font-bold text-white">পারা {toBn(n)}</h1>
        <p className="mt-1 text-white/85">
          {surahNameBn(from)} — {surahNameBn(to)} • {toBn(ayahs.length)} আয়াত
        </p>
      </header>

      <QuranReader ayahs={ayahs} />

      <nav className="mt-10 flex justify-between gap-4" aria-label="পারা">
        {n > 1 ? (
          <Link href={`/quran/para/${n - 1}`} className="flex items-center gap-2 rounded-full border border-line/15 px-4 py-2 font-semibold text-brand-700 dark:text-brand-300">
            <FaChevronLeft aria-hidden /> পারা {toBn(n - 1)}
          </Link>
        ) : <span />}
        {n < 30 && (
          <Link href={`/quran/para/${n + 1}`} className="flex items-center gap-2 rounded-full border border-line/15 px-4 py-2 font-semibold text-brand-700 dark:text-brand-300">
            পারা {toBn(n + 1)} <FaChevronRight aria-hidden />
          </Link>
        )}
      </nav>
    </Container>
  );
}
