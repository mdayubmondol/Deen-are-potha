'use client';
import { useState } from 'react';
import Link from 'next/link';
import { FaCloud, FaMobileAlt, FaRedo } from 'react-icons/fa';
import { DHIKR, findDhikr } from '@/data/dhikr';
import useStoredState from '@/hooks/useStoredState';
import useTasbih from '@/hooks/useTasbih';
import { toBn } from '@/lib/bn';
import { cn } from '@/lib/utils';

// Digital tasbih. Every tap is added to today's count (account when signed in, otherwise this browser).
// "রিসেট" only restarts the current round — counted dhikr are never removed.
export default function TasbihCounter() {
  const [selected, setSelected] = useStoredState('deen:tasbih-selected', DHIKR[0].key);
  const [targets, setTargets] = useStoredState('deen:tasbih-targets', {});
  const [roundStart, setRoundStart] = useState({}); // dhikr → count when the round was reset
  const { counts, total, add, user, syncing } = useTasbih();
  const dhikr = findDhikr(selected) || DHIKR[0];
  const target = targets[dhikr.key] || dhikr.target;
  const count = counts[dhikr.key] || 0;
  const done = Math.max(0, count - (roundStart[dhikr.key] || 0));
  const round = done % target;
  const shown = done && round === 0 ? target : round;
  const progress = done && round === 0 ? 1 : round / target;
  const rounds = Math.floor(done / target);

  function tap() {
    add(dhikr.key);
    try {
      navigator.vibrate?.((done + 1) % target === 0 ? [80, 60, 80] : 15);
    } catch {}
  }

  const r = 120;
  const c = 2 * Math.PI * r;
  const targetOptions = [...new Set([dhikr.target, 33, 100, 1000])].sort((a, b) => a - b);

  return (
    <div className="mx-auto max-w-5xl">
      {user === undefined ? null : user ? (
        <p className="mb-5 flex items-center justify-center gap-2 rounded-2xl bg-brand-50 px-4 py-2.5 text-sm text-brand-800 dark:bg-brand-900/30 dark:text-brand-200">
          <FaCloud aria-hidden /> {syncing ? 'অ্যাকাউন্ট থেকে লোড হচ্ছে…' : 'আপনার প্রতিটি যিকির তারিখ অনুযায়ী অ্যাকাউন্টে সংরক্ষিত হচ্ছে।'}
          <Link href="/profile" className="font-semibold underline">ইতিহাস দেখুন</Link>
        </p>
      ) : (
        <p className="mb-5 flex flex-wrap items-center justify-center gap-2 rounded-2xl bg-amber-50 px-4 py-2.5 text-sm text-amber-900 dark:bg-amber-500/10 dark:text-amber-100">
          <FaMobileAlt aria-hidden /> গণনা এখন শুধু এই ব্রাউজারে সংরক্ষিত হচ্ছে।
          <Link href="/login?from=/tasbih" className="font-semibold underline">লগইন করুন</Link> — সব গণনা অ্যাকাউন্টে চলে যাবে।
        </p>
      )}

      <div className="grid gap-8 lg:grid-cols-[320px_1fr]">
        {/* Dhikr list */}
        <nav aria-label="যিকির" className="no-scrollbar -mx-4 flex gap-2 overflow-x-auto px-4 lg:mx-0 lg:max-h-[560px] lg:flex-col lg:overflow-y-auto lg:px-0">
          {DHIKR.map((d) => (
            <button
              key={d.key}
              type="button"
              onClick={() => setSelected(d.key)}
              className={cn(
                'flex shrink-0 items-center justify-between gap-3 rounded-2xl px-4 py-3 text-left text-sm font-semibold transition lg:w-full',
                d.key === dhikr.key ? 'bg-brand-600 text-white shadow' : 'bg-surface text-body ring-1 ring-line/10 hover:ring-brand-500/40'
              )}
            >
              <span className="max-w-[16rem] truncate">{d.label}</span>
              <span className={cn('rounded-full px-2 py-0.5 text-xs', d.key === dhikr.key ? 'bg-white/20' : 'bg-brand-50 text-brand-700 dark:bg-brand-900/40 dark:text-brand-300')}>
                {toBn(counts[d.key] || 0)}
              </span>
            </button>
          ))}
        </nav>

        {/* Counter */}
        <div className="space-y-6 text-center">
          <div>
            <p className="arabic text-3xl text-brand-700 sm:text-4xl dark:text-brand-300">{dhikr.arabic}</p>
            <p className="mt-1 font-semibold text-ink">{dhikr.label}</p>
            <p className="text-sm text-muted">{dhikr.meaning}</p>
          </div>

          <button type="button" onClick={tap} aria-label="গণনা করুন" className="relative mx-auto block h-72 w-72 select-none rounded-full transition active:scale-[0.97]">
            <svg viewBox="0 0 260 260" className="absolute inset-0 -rotate-90">
              <circle cx="130" cy="130" r={r} fill="none" strokeWidth="14" className="stroke-brand-100 dark:stroke-brand-900" />
              <circle cx="130" cy="130" r={r} fill="none" strokeWidth="14" strokeLinecap="round" strokeDasharray={c} strokeDashoffset={c - c * progress} className="stroke-brand-600 transition-all duration-200" />
            </svg>
            <span className="absolute inset-6 flex flex-col items-center justify-center rounded-full bg-gradient-to-br from-brand-500 to-brand-700 text-white shadow-xl">
              <span className="text-6xl font-bold tabular-nums">{toBn(shown)}</span>
              <span className="mt-1 text-white/80">/ {toBn(target)}</span>
              {rounds > 0 && <span className="mt-1 text-xs text-amber-200">{toBn(rounds)} রাউন্ড সম্পন্ন</span>}
            </span>
          </button>

          <div className="flex flex-wrap items-center justify-center gap-2">
            {targetOptions.map((t) => (
              <button
                key={t}
                type="button"
                onClick={() => setTargets((all) => ({ ...all, [dhikr.key]: t }))}
                className={cn('rounded-full border px-4 py-1.5 font-semibold', t === target ? 'border-brand-600 bg-brand-600 text-white' : 'border-line/15 text-body')}
              >
                {toBn(t)}
              </button>
            ))}
            <button
              type="button"
              onClick={() => setRoundStart((s) => ({ ...s, [dhikr.key]: count }))}
              className="ml-2 flex items-center gap-2 rounded-full border border-line/15 px-4 py-1.5 text-body hover:bg-line/5"
            >
              <FaRedo size={12} aria-hidden /> নতুন রাউন্ড
            </button>
          </div>

          <div className="grid gap-3 sm:grid-cols-2">
            <div className="rounded-2xl bg-canvas-2 px-4 py-3">
              <p className="text-xs text-muted">আজ এই যিকির</p>
              <p className="text-2xl font-bold text-brand-700 dark:text-brand-300">{toBn(count)} বার</p>
            </div>
            <div className="rounded-2xl bg-canvas-2 px-4 py-3">
              <p className="text-xs text-muted">আজ সব যিকির মিলিয়ে</p>
              <p className="text-2xl font-bold text-ink">{toBn(total)} বার</p>
            </div>
          </div>

          <p className="rounded-2xl border border-amber-200 bg-amber-50 px-4 py-3 text-left text-sm leading-relaxed text-amber-900 dark:border-amber-500/20 dark:bg-amber-500/10 dark:text-amber-100">
            <b className="text-amber-700 dark:text-amber-300">ফজিলত:</b> {dhikr.fazilat}
          </p>
        </div>
      </div>
    </div>
  );
}
