'use client';
import { useState } from 'react';
import { FaCopy, FaSearch } from 'react-icons/fa';
import { DUA_CATEGORIES } from '@/data/duas';
import { cn } from '@/lib/utils';
import BannerButton from './BannerButton';

function CopyButton({ dua }) {
  const [copied, setCopied] = useState(false);
  const text = `${dua.title}\n\n${dua.arabic}\n\nউচ্চারণ: ${dua.pronunciation}\nঅর্থ: ${dua.meaning}\n(${dua.reference})`;
  return (
    <button
      type="button"
      onClick={() => navigator.clipboard?.writeText(text).then(() => setCopied(true))}
      className="inline-flex items-center gap-2 rounded-lg border border-line/15 px-3 py-1.5 text-sm font-semibold text-body hover:bg-line/5"
    >
      <FaCopy aria-hidden /> {copied ? 'কপি হয়েছে' : 'পূর্ণ দোয়া কপি'}
    </button>
  );
}

function DuaCard({ dua }) {
  return (
    <li id={dua.id} className="scroll-mt-24 rounded-3xl border border-line/5 bg-surface p-5 shadow-sm sm:p-6">
      <div className="flex flex-col gap-2 sm:flex-row sm:items-start sm:justify-between">
        <h3 className="text-lg font-bold text-ink">{dua.title}</h3>
        <span className="shrink-0 self-start rounded-full bg-brand-50 px-3 py-1 text-xs font-semibold text-brand-700 dark:bg-brand-900/50 dark:text-brand-300">{dua.reference}</span>
      </div>
      <p className="arabic mt-4 rounded-2xl bg-canvas-2 px-4 py-3 text-right text-2xl text-ink sm:text-3xl">{dua.arabic}</p>
      <p className="mt-4 rounded-2xl border border-brand-100 bg-brand-50 px-4 py-3 leading-relaxed text-body dark:border-brand-800 dark:bg-brand-900/30">
        <b className="text-brand-800 dark:text-brand-300">বাংলা উচ্চারণ:</b> {dua.pronunciation}
      </p>
      <p className="mt-3 leading-relaxed text-body"><b className="text-ink">পূর্ণাঙ্গ অর্থ:</b> {dua.meaning}</p>
      {dua.fazilat && (
        <p className="mt-3 rounded-2xl border border-amber-200 bg-amber-50 px-4 py-3 text-sm leading-relaxed text-amber-900 dark:border-amber-500/20 dark:bg-amber-500/10 dark:text-amber-100">
          <b className="text-amber-700 dark:text-amber-300">ফজিলত:</b> {dua.fazilat}
        </p>
      )}
      <div className="mt-4 flex flex-wrap justify-end gap-2">
        <BannerButton label={dua.title} arabic={dua.arabic} bangla={dua.meaning} reference={dua.reference} />
        <CopyButton dua={dua} />
      </div>
    </li>
  );
}

// Hisnul Muslim: duas grouped by category, with a filter and search
export default function DuaList({ duas }) {
  const [category, setCategory] = useState('all');
  const [query, setQuery] = useState('');
  const q = query.trim();
  const filtered = duas.filter((d) => (category === 'all' || d.category === category) && (!q || d.title.includes(q) || d.meaning.includes(q) || d.pronunciation.includes(q)));
  const groups = DUA_CATEGORIES.filter((c) => c.key !== 'all')
    .map((c) => ({ ...c, items: filtered.filter((d) => d.category === c.key) }))
    .filter((g) => g.items.length);

  return (
    <>
      <div className="sticky top-16 z-20 -mx-4 space-y-3 border-b border-line/10 bg-canvas/95 px-4 py-3 backdrop-blur sm:mx-0 sm:rounded-2xl sm:border">
        <label className="relative block">
          <FaSearch className="absolute left-4 top-1/2 -translate-y-1/2 text-faint" aria-hidden />
          <input value={query} onChange={(e) => setQuery(e.target.value)} placeholder="দোয়া খুঁজুন (যেমন: ঘুম, রিজিক, ওযু)" className="w-full rounded-xl border border-line/10 bg-surface py-2.5 pl-11 pr-4 text-ink outline-none focus:border-brand-500" />
        </label>
        <div className="no-scrollbar flex gap-2 overflow-x-auto">
          {DUA_CATEGORIES.map((c) => (
            <button
              key={c.key}
              type="button"
              onClick={() => setCategory(c.key)}
              className={cn('shrink-0 rounded-full px-4 py-2 text-sm font-semibold transition', c.key === category ? 'bg-brand-700 text-white' : 'bg-brand-50 text-brand-700 hover:bg-brand-100 dark:bg-brand-900/40 dark:text-brand-300')}
            >
              {c.label}
            </button>
          ))}
        </div>
      </div>

      {!groups.length && <p className="py-16 text-center text-muted">কোনো দোয়া পাওয়া যায়নি।</p>}
      {groups.map((g) => (
        <section key={g.key} className="mt-8">
          <h2 className="mb-4 border-l-4 border-brand-600 pl-3 text-xl font-bold text-brand-900 dark:text-brand-200">{g.label}</h2>
          <ul className="space-y-5">
            {g.items.map((d) => <DuaCard key={d.id} dua={d} />)}
          </ul>
        </section>
      ))}
    </>
  );
}
