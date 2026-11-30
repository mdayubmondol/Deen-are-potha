'use client';
import { useEffect, useState } from 'react';
import Link from 'next/link';
import { FaCalendarCheck, FaFire, FaHandHoldingHeart, FaRobot } from 'react-icons/fa';
import useDailyProgress from '@/hooks/useDailyProgress';
import { PRAYERS } from '@/lib/prayer';
import { CHECKLIST } from '@/lib/progress';
import { dateKey, toBn } from '@/lib/bn';
import { cn } from '@/lib/utils';
import { formatPostDate } from './ContentCards';

const TOTAL_ITEMS = PRAYERS.length + CHECKLIST.length;
const taka = (n) => `৳${toBn(Math.round(n).toLocaleString('en-IN'))}`;
const countTrue = (obj) => Object.values(obj || {}).filter(Boolean).length;

// GET helper → data or null
function useApiData(url) {
  const [data, setData] = useState(null);
  useEffect(() => {
    let cancelled = false;
    fetch(url)
      .then((res) => (res.ok ? res.json() : null))
      .then((res) => !cancelled && setData(res?.data ?? null))
      .catch(() => {});
    return () => {
      cancelled = true;
    };
  }, [url]);
  return data;
}

// Last `days` dates (oldest first) with each day's saved progress
function buildDays(items, days) {
  const byDate = new Map((items || []).map((d) => [d.date, d]));
  return Array.from({ length: days }, (_, i) => {
    const date = new Date();
    date.setDate(date.getDate() - (days - 1 - i));
    const key = dateKey(date);
    const d = byDate.get(key);
    const prayers = countTrue(d?.prayers);
    const checklist = countTrue(d?.checklist);
    return { key, date, prayers, checklist, percent: Math.round(((prayers + checklist) / TOTAL_ITEMS) * 100) };
  });
}

// Consecutive days (ending today, or yesterday if today isn't finished yet) with all 5 prayers
function prayerStreak(days) {
  let streak = 0;
  for (let i = days.length - 1; i >= 0; i -= 1) {
    if (days[i].prayers === PRAYERS.length) streak += 1;
    else if (i === days.length - 1) continue;
    else break;
  }
  return streak;
}

function Stat({ icon: Icon, label, value, hint, tone = 'brand' }) {
  const tones = { brand: 'bg-brand-50 text-brand-700 dark:bg-brand-900/40 dark:text-brand-300', amber: 'bg-amber-50 text-amber-700 dark:bg-amber-500/15 dark:text-amber-300' };
  return (
    <div className="rounded-3xl border border-line/5 bg-surface p-5 shadow-sm">
      <span className={cn('flex h-10 w-10 items-center justify-center rounded-xl', tones[tone])}><Icon aria-hidden /></span>
      <p className="mt-3 text-sm text-muted">{label}</p>
      <p className="text-2xl font-bold text-ink">{value}</p>
      {hint && <p className="mt-0.5 text-xs text-subtle">{hint}</p>}
    </div>
  );
}

// ---------- Progress ----------

export function ProgressPanel({ compact = false }) {
  const today = useDailyProgress();
  const history = useApiData('/api/progress?days=60');
  // Today's numbers come from the live hook, so ticking on /progress shows up immediately
  const days = buildDays(history?.items, 30).map((d) =>
    d.key === dateKey(new Date()) ? { ...d, prayers: today.prayersDone, checklist: today.checklistDone, percent: today.percent } : d
  );
  const streak = prayerStreak(days);
  const fullDays = days.filter((d) => d.prayers === PRAYERS.length).length;
  const prayed = days.reduce((t, d) => t + d.prayers, 0);
  const shown = compact ? days.slice(-7) : days;

  return (
    <div className="space-y-6">
      <div className="grid gap-4 sm:grid-cols-3">
        <Stat icon={FaCalendarCheck} label="আজকের অগ্রগতি" value={`${toBn(today.percent)}%`} hint={`নামাজ ${toBn(today.prayersDone)}/${toBn(PRAYERS.length)} • চেকলিস্ট ${toBn(today.checklistDone)}/${toBn(CHECKLIST.length)}`} />
        <Stat icon={FaFire} label="নামাজের ধারাবাহিকতা" value={`${toBn(streak)} দিন`} hint="টানা ৫ ওয়াক্ত নামাজ" tone="amber" />
        <Stat icon={FaCalendarCheck} label="গত ৩০ দিন" value={`${toBn(prayed)} ওয়াক্ত`} hint={`${toBn(fullDays)} দিন পূর্ণ ৫ ওয়াক্ত`} />
      </div>

      <div className="rounded-3xl border border-line/5 bg-surface p-5 shadow-sm sm:p-6">
        <div className="flex items-center justify-between gap-3">
          <h3 className="text-lg font-bold text-ink">{compact ? 'গত ৭ দিন' : 'গত ৩০ দিনের অগ্রগতি'}</h3>
          <Link href="/progress" className="text-sm font-semibold text-brand-700 hover:underline dark:text-brand-300">আজকের চেকলিস্ট →</Link>
        </div>
        {!history ? (
          <div className="mt-6 h-40 animate-pulse rounded-2xl bg-line/5" />
        ) : (
          <div className="mt-6 flex h-44 items-end gap-1 sm:gap-1.5" role="img" aria-label="দৈনিক অগ্রগতির চার্ট">
            {shown.map((d) => (
              <div key={d.key} className="group relative flex h-full flex-1 flex-col justify-end">
                <div
                  className={cn('w-full rounded-t-md transition-all', d.prayers === PRAYERS.length ? 'bg-brand-600' : d.percent ? 'bg-brand-300 dark:bg-brand-700' : 'bg-line/10')}
                  style={{ height: `${Math.max(4, d.percent)}%` }}
                />
                <span className="pointer-events-none absolute -top-8 left-1/2 z-10 hidden -translate-x-1/2 whitespace-nowrap rounded-md bg-ink px-2 py-1 text-xs text-canvas group-hover:block">
                  {toBn(d.date.getDate())}/{toBn(d.date.getMonth() + 1)}: {toBn(d.percent)}%
                </span>
                {(compact || d.date.getDate() % 5 === 0) && <span className="mt-1 text-center text-[10px] text-subtle">{toBn(d.date.getDate())}</span>}
              </div>
            ))}
          </div>
        )}
        <p className="mt-3 flex flex-wrap gap-4 text-xs text-muted">
          <span className="flex items-center gap-1.5"><span className="h-2.5 w-2.5 rounded-sm bg-brand-600" /> পূর্ণ ৫ ওয়াক্ত</span>
          <span className="flex items-center gap-1.5"><span className="h-2.5 w-2.5 rounded-sm bg-brand-300 dark:bg-brand-700" /> আংশিক</span>
        </p>
      </div>

      {!compact && history && (
        <div className="overflow-hidden rounded-3xl border border-line/5 bg-surface shadow-sm">
          <table className="min-w-full text-sm">
            <thead className="bg-brand-50 text-brand-800 dark:bg-brand-900/40 dark:text-brand-200">
              <tr>
                <th className="px-4 py-2.5 text-left">তারিখ</th>
                <th className="px-4 py-2.5 text-left">নামাজ</th>
                <th className="px-4 py-2.5 text-left">চেকলিস্ট</th>
                <th className="px-4 py-2.5 text-left">অগ্রগতি</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-line/5">
              {[...days].reverse().filter((d) => d.percent > 0).slice(0, 30).map((d) => (
                <tr key={d.key}>
                  <td className="px-4 py-2.5 text-ink">{formatPostDate(d.date)}</td>
                  <td className="px-4 py-2.5">{toBn(d.prayers)}/{toBn(PRAYERS.length)}</td>
                  <td className="px-4 py-2.5">{toBn(d.checklist)}/{toBn(CHECKLIST.length)}</td>
                  <td className="px-4 py-2.5 font-semibold text-brand-700 dark:text-brand-300">{toBn(d.percent)}%</td>
                </tr>
              ))}
            </tbody>
          </table>
          {!days.some((d) => d.percent > 0) && <p className="p-6 text-center text-muted">এখনো কোনো অগ্রগতি সংরক্ষিত হয়নি। <Link href="/progress" className="font-semibold text-brand-700 underline">আজ থেকে শুরু করুন</Link></p>}
        </div>
      )}
    </div>
  );
}

// ---------- Donations ----------

const STATUS = {
  paid: ['সফল', 'bg-brand-100 text-brand-800 dark:bg-brand-500/20 dark:text-brand-200'],
  pending: ['অপেক্ষমাণ', 'bg-amber-100 text-amber-800'],
  failed: ['ব্যর্থ', 'bg-red-100 text-red-700'],
  cancelled: ['বাতিল', 'bg-surface-2 text-muted'],
};

export function DonationsPanel({ compact = false }) {
  const data = useApiData('/api/donations/mine');
  const items = data?.items || [];
  const shown = compact ? items.slice(0, 3) : items;
  return (
    <div className="space-y-4">
      {!compact && (
        <div className="grid gap-4 sm:grid-cols-2">
          <Stat icon={FaHandHoldingHeart} label="মোট অনুদান (অনলাইন)" value={taka(data?.totalPaid || 0)} hint={`${toBn(items.filter((d) => d.status === 'paid').length)}টি সফল অনুদান`} tone="amber" />
          <div className="flex flex-col justify-center rounded-3xl bg-gradient-to-br from-brand-600 to-brand-800 p-5 text-white shadow-sm">
            <p className="font-semibold">“দান-সাদাকাহ করলে কখনো সম্পদ কমে না।”</p>
            <p className="text-sm text-white/75">— সহীহ মুসলিম: ২৫৮৮</p>
            <Link href="/donate" className="mt-3 self-start rounded-xl bg-amber-400 px-4 py-2 text-sm font-bold text-brand-900 hover:bg-amber-300">আবার অনুদান দিন</Link>
          </div>
        </div>
      )}
      <div className="overflow-hidden rounded-3xl border border-line/5 bg-surface shadow-sm">
        <div className="flex items-center justify-between border-b border-line/5 px-5 py-4">
          <h3 className="text-lg font-bold text-ink">অনুদানের ইতিহাস</h3>
          {compact && <span className="text-sm text-muted">মোট {taka(data?.totalPaid || 0)}</span>}
        </div>
        {!data ? (
          <div className="m-5 h-24 animate-pulse rounded-2xl bg-line/5" />
        ) : !items.length ? (
          <p className="p-6 text-center text-muted">
            এখনো কোনো অনলাইন অনুদান নেই। <Link href="/donate" className="font-semibold text-brand-700 underline dark:text-brand-300">অনুদান দিন</Link>
          </p>
        ) : (
          <ul className="divide-y divide-line/5">
            {shown.map((d) => (
              <li key={d.tranId} className="flex flex-wrap items-center justify-between gap-3 px-5 py-3.5">
                <div>
                  <p className="font-bold text-ink">{taka(d.amount)}</p>
                  <p className="text-xs text-subtle">
                    {formatPostDate(d.paidAt || d.createdAt)} • {d.cardType || (d.gateway === 'paystation' ? 'PayStation' : 'SSLCommerz')} • <span className="font-mono">{d.tranId}</span>
                  </p>
                </div>
                <span className={cn('rounded-full px-3 py-1 text-xs font-semibold', STATUS[d.status]?.[1])}>
                  {STATUS[d.status]?.[0] || d.status}
                  {d.sandbox && ' (টেস্ট)'}
                </span>
              </li>
            ))}
          </ul>
        )}
      </div>
      {!compact && <p className="text-xs text-subtle">শুধু লগইন অবস্থায় অনলাইনে (SSLCommerz) দেওয়া অনুদান এখানে দেখা যায়। বিকাশ/নগদে সরাসরি পাঠানো অনুদান এখানে আসে না।</p>}
    </div>
  );
}

// ---------- Deen AI count (overview) ----------

export function AiStat() {
  const data = useApiData('/api/deen-ai');
  return <Stat icon={FaRobot} label="দ্বীন এআই প্রশ্ন" value={data ? toBn(data.total ?? data.items.length) : '…'} hint={<Link href="/deen-ai" className="text-brand-700 hover:underline dark:text-brand-300">প্রশ্ন করুন →</Link>} />;
}
