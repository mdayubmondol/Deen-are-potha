'use client';
import { useEffect, useState } from 'react';
import Link from 'next/link';
import { GiPrayerBeads } from 'react-icons/gi';
import useTasbih from '@/hooks/useTasbih';
import { DHIKR, findDhikr } from '@/data/dhikr';
import { dateKey, toBn } from '@/lib/bn';
import { cn } from '@/lib/utils';
import { formatPostDate } from './ContentCards';

function Stat({ label, value, hint, amber }) {
  return (
    <div className="rounded-3xl border border-line/5 bg-surface p-5 shadow-sm">
      <span className={cn('flex h-10 w-10 items-center justify-center rounded-xl', amber ? 'bg-amber-50 text-amber-700 dark:bg-amber-500/15 dark:text-amber-300' : 'bg-brand-50 text-brand-700 dark:bg-brand-900/40 dark:text-brand-300')}>
        <GiPrayerBeads aria-hidden />
      </span>
      <p className="mt-3 text-sm text-muted">{label}</p>
      <p className="text-2xl font-bold text-ink">{value}</p>
      {hint && <p className="mt-0.5 text-xs text-subtle">{hint}</p>}
    </div>
  );
}

const sum = (counts) => Object.values(counts || {}).reduce((t, n) => t + n, 0);

// Profile → তাসবিহ: today, last 30 days, lifetime total per dhikr and a day-by-day list
export default function TasbihPanel({ compact = false }) {
  const today = useTasbih();
  const [data, setData] = useState(null);

  useEffect(() => {
    let cancelled = false;
    fetch('/api/tasbih?days=60')
      .then((res) => (res.ok ? res.json() : null))
      .then((res) => !cancelled && setData(res?.data || { items: [], totals: {} }))
      .catch(() => {});
    return () => {
      cancelled = true;
    };
  }, []);

  const todayKey = dateKey(new Date());
  const savedToday = data?.items?.find((d) => d.date === todayKey)?.counts || {};
  // Today comes from the live hook (it also has taps that aren't saved yet)
  const byDate = new Map((data?.items || []).map((d) => [d.date, d.counts]));
  byDate.set(todayKey, today.counts);
  const length = compact ? 7 : 30;
  const days = Array.from({ length }, (_, i) => {
    const date = new Date();
    date.setDate(date.getDate() - (length - 1 - i));
    const key = dateKey(date);
    const counts = byDate.get(key) || {};
    return { key, date, counts, total: sum(counts) };
  });
  const max = Math.max(1, ...days.map((d) => d.total));
  const lifetimeOf = (key) => (data?.totals?.[key] || 0) - (savedToday[key] || 0) + (today.counts[key] || 0);
  const perDhikr = DHIKR.map((d) => ({ ...d, total: lifetimeOf(d.key) })).filter((d) => d.total > 0).sort((a, b) => b.total - a.total);
  const lifetime = perDhikr.reduce((t, d) => t + d.total, 0);

  return (
    <div className="space-y-6">
      <div className="grid gap-4 sm:grid-cols-3">
        <Stat label="আজকের যিকির" value={`${toBn(today.total)} বার`} />
        <Stat label={`গত ${toBn(length)} দিন`} value={`${toBn(days.reduce((t, d) => t + d.total, 0))} বার`} amber />
        <Stat label="সর্বমোট যিকির" value={data ? `${toBn(lifetime)} বার` : '…'} hint="অ্যাকাউন্টে সংরক্ষিত সব গণনা" />
      </div>

      <div className="rounded-3xl border border-line/5 bg-surface p-5 shadow-sm sm:p-6">
        <div className="flex items-center justify-between gap-3">
          <h3 className="text-lg font-bold text-ink">গত {toBn(length)} দিনের যিকির</h3>
          <Link href="/tasbih" className="text-sm font-semibold text-brand-700 hover:underline dark:text-brand-300">তাসবিহ পড়ুন →</Link>
        </div>
        <div className="mt-6 flex h-40 items-end gap-1 sm:gap-1.5" role="img" aria-label="দৈনিক যিকিরের চার্ট">
          {days.map((d) => (
            <div key={d.key} className="group relative flex h-full flex-1 flex-col justify-end">
              <div className={cn('w-full rounded-t-md', d.total ? 'bg-amber-400' : 'bg-line/10')} style={{ height: `${Math.max(3, (d.total / max) * 100)}%` }} />
              <span className="pointer-events-none absolute -top-8 left-1/2 z-10 hidden -translate-x-1/2 whitespace-nowrap rounded-md bg-ink px-2 py-1 text-xs text-canvas group-hover:block">
                {toBn(d.date.getDate())}/{toBn(d.date.getMonth() + 1)}: {toBn(d.total)} বার
              </span>
              {(compact || d.date.getDate() % 5 === 0) && <span className="mt-1 text-center text-[10px] text-subtle">{toBn(d.date.getDate())}</span>}
            </div>
          ))}
        </div>
      </div>

      {!compact && (
        <div className="grid gap-6 lg:grid-cols-2">
          <div className="rounded-3xl border border-line/5 bg-surface p-5 shadow-sm">
            <h3 className="text-lg font-bold text-ink">যিকির অনুযায়ী সর্বমোট</h3>
            {!perDhikr.length ? (
              <p className="mt-4 text-muted">এখনো কোনো যিকির গণনা হয়নি।</p>
            ) : (
              <ul className="mt-4 space-y-3">
                {perDhikr.map((d) => (
                  <li key={d.key}>
                    <div className="flex justify-between gap-3 text-sm">
                      <span className="font-semibold text-ink">{d.label}</span>
                      <span className="shrink-0 font-bold text-brand-700 dark:text-brand-300">{toBn(d.total)} বার</span>
                    </div>
                    <div className="mt-1.5 h-2 overflow-hidden rounded-full bg-canvas-2">
                      <div className="h-full rounded-full bg-brand-600" style={{ width: `${(d.total / perDhikr[0].total) * 100}%` }} />
                    </div>
                  </li>
                ))}
              </ul>
            )}
          </div>
          <div className="rounded-3xl border border-line/5 bg-surface p-5 shadow-sm">
            <h3 className="text-lg font-bold text-ink">দিন অনুযায়ী</h3>
            <ul className="mt-4 max-h-80 space-y-2 overflow-y-auto">
              {[...days].reverse().filter((d) => d.total).map((d) => (
                <li key={d.key} className="rounded-2xl bg-canvas-2 px-4 py-2.5">
                  <div className="flex justify-between gap-3 text-sm">
                    <span className="font-semibold text-ink">{formatPostDate(d.date)}</span>
                    <span className="font-bold text-amber-700 dark:text-amber-300">{toBn(d.total)} বার</span>
                  </div>
                  <p className="mt-0.5 text-xs text-muted">
                    {Object.entries(d.counts).filter(([, n]) => n).map(([k, n]) => `${findDhikr(k)?.label || k} ${toBn(n)}`).join(' • ')}
                  </p>
                </li>
              ))}
              {!days.some((d) => d.total) && <li className="text-muted">এখনো কোনো যিকির নেই।</li>}
            </ul>
          </div>
        </div>
      )}
    </div>
  );
}
