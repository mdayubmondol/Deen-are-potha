'use client';
import { useState } from 'react';
import Link from 'next/link';
import { FaArrowRight, FaBookmark, FaChevronRight, FaSearch, FaTrash } from 'react-icons/fa';
import { JUZ_RANGES, revelationBn, surahNameBn } from '@/data/quran';
import { useBookmarks, useLastRead } from '@/hooks/useQuranStore';
import { toBn } from '@/lib/bn';
import { cn } from '@/lib/utils';
import Container from '@/components/ui/Container';
import AyahNumber from './AyahNumber';

const TABS = [
  { key: 'surah', label: 'সূরা' },
  { key: 'para', label: 'পারা' },
  { key: 'bookmark', label: 'বুকমার্ক' },
];

export const arabicSurahName = (name = '') => name.replace(/^سُورَةُ\s+/, '');

function LastRead({ surahs }) {
  const [last] = useLastRead();
  const surah = last && surahs.find((s) => s.number === last.surah);
  return (
    <div className="card-green rounded-none p-6 sm:rounded-3xl sm:p-8">
      <p className="text-lg">শেষ পড়া</p>
      <p className="mt-1 text-xl font-bold sm:text-2xl">
        {surah ? `সূরা ${surahNameBn(surah.number)} — আয়াত ${toBn(last.ayah)}` : 'কোনো সূরা পড়েননি।'}
      </p>
      <Link
        href={surah ? `/quran/${surah.number}#ayah-${last.ayah}` : '/quran/1'}
        className="mt-6 inline-flex items-center gap-2 rounded-2xl bg-white/90 px-5 py-3 text-lg font-bold text-brand-700 transition hover:bg-white"
      >
        {surah ? 'চালিয়ে যান' : 'শুরু করুন'} <FaArrowRight aria-hidden />
      </Link>
    </div>
  );
}

function SurahList({ surahs }) {
  const [query, setQuery] = useState('');
  const q = query.trim().toLowerCase();
  const list = q
    ? surahs.filter((s) => surahNameBn(s.number).includes(query.trim()) || s.englishName.toLowerCase().includes(q) || String(s.number) === q)
    : surahs;

  return (
    <>
      <label className="relative mb-4 block">
        <FaSearch className="absolute left-4 top-1/2 -translate-y-1/2 text-faint" aria-hidden />
        <input
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="সূরা খুঁজুন (নাম বা নম্বর)"
          className="w-full rounded-2xl border border-line/10 bg-surface py-3 pl-11 pr-4 text-ink outline-none focus:border-brand-500"
        />
      </label>
      {!surahs.length && <p className="py-10 text-center text-muted">সূরার তালিকা লোড করা যায়নি। পরে আবার চেষ্টা করুন।</p>}
      <ul className="grid gap-x-6 md:grid-cols-2">
        {list.map((s) => (
          <li key={s.number} className="border-b border-line/10">
            <Link href={`/quran/${s.number}`} className="flex items-center gap-4 rounded-xl px-2 py-4 transition hover:bg-brand-500/5">
              <AyahNumber value={s.number} />
              <div className="min-w-0 flex-1">
                <p className="text-lg font-bold text-brand-700 dark:text-brand-300">{surahNameBn(s.number)}</p>
                <p className="text-sm text-muted">
                  {revelationBn(s.revelationType)} • {toBn(s.numberOfAyahs)} আয়াত
                </p>
              </div>
              <span className="arabic text-2xl text-brand-700 dark:text-brand-300">{arabicSurahName(s.name)}</span>
            </Link>
          </li>
        ))}
      </ul>
    </>
  );
}

function ParaList() {
  return (
    <ul className="grid gap-x-6 md:grid-cols-2">
      {JUZ_RANGES.map(([from, to], i) => (
        <li key={i} className="border-b border-line/10">
          <Link href={`/quran/para/${i + 1}`} className="flex items-center gap-4 rounded-xl px-2 py-5 transition hover:bg-brand-500/5">
            <AyahNumber value={i + 1} bangla size={56} />
            <div className="min-w-0 flex-1">
              <p className="text-lg font-bold text-brand-700 dark:text-brand-300">পারা {toBn(i + 1)}</p>
              <p className="text-muted">{surahNameBn(from)}-{surahNameBn(to)}</p>
            </div>
            <FaChevronRight className="text-xl text-leaf" aria-hidden />
          </Link>
        </li>
      ))}
    </ul>
  );
}

function BookmarkList() {
  const { bookmarks, toggle } = useBookmarks();
  if (!bookmarks.length) {
    return (
      <div className="flex flex-col items-center py-20 text-center">
        <FaBookmark className="text-6xl text-brand-600" aria-hidden />
        <p className="mt-6 text-2xl font-bold text-brand-600">আপনার বুকমার্ক তালিকা এখন খালি আছে</p>
        <p className="mt-2 text-muted">সূরা পড়ার সময় আয়াতের পাশে বুকমার্ক বাটনে চাপ দিন।</p>
      </div>
    );
  }
  return (
    <ul className="space-y-3">
      {bookmarks.map((b) => (
        <li key={`${b.surah}:${b.ayah}`} className="flex items-start gap-3 rounded-2xl border border-line/10 bg-surface p-4">
          <Link href={`/quran/${b.surah}#ayah-${b.ayah}`} className="min-w-0 flex-1">
            <p className="font-bold text-brand-700 dark:text-brand-300">
              সূরা {surahNameBn(b.surah)} — আয়াত {toBn(b.ayah)}
            </p>
            {b.text && <p className="mt-1 line-clamp-2 text-sm text-muted">{b.text}</p>}
          </Link>
          <button type="button" onClick={() => toggle(b)} aria-label="বুকমার্ক মুছুন" className="rounded-lg p-2 text-muted hover:bg-red-500/10 hover:text-red-600">
            <FaTrash />
          </button>
        </li>
      ))}
    </ul>
  );
}

export default function QuranHome({ surahs }) {
  const [tab, setTab] = useState('surah');
  return (
    <Container className="max-w-6xl px-0 pb-12 sm:px-6 sm:pt-8">
      <LastRead surahs={surahs} />
      <div className="px-4 sm:px-0">
        <div role="tablist" className="mt-6 grid grid-cols-3 rounded-xl bg-surface shadow-sm">
          {TABS.map((t) => (
            <button
              key={t.key}
              role="tab"
              type="button"
              aria-selected={tab === t.key}
              onClick={() => setTab(t.key)}
              className={cn('border-b-[3px] py-4 text-lg transition', tab === t.key ? 'border-ink font-semibold text-ink' : 'border-transparent text-muted hover:text-ink')}
            >
              {t.label}
            </button>
          ))}
        </div>
        <div className="mt-4">
          {tab === 'surah' && <SurahList surahs={surahs} />}
          {tab === 'para' && <ParaList />}
          {tab === 'bookmark' && <BookmarkList />}
        </div>
      </div>
    </Container>
  );
}
