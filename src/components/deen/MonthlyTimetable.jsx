'use client';
import { useState } from 'react';
import { FaChevronLeft, FaChevronRight } from 'react-icons/fa';
import { useLocation, locationLabel } from '@/providers/LocationProvider';
import { calendarUrl, PRAYERS } from '@/lib/prayer';
import { HIJRI_MONTHS, bnClock, toBn } from '@/lib/bn';
import useJson from '@/hooks/useJson';
import { useHydrated } from '@/hooks/useStoredState';
import { cn } from '@/lib/utils';

// "04:35 (+06)" → "৪:৩৫" (Bangla digits, like the rest of the page)
const bnTime = (hhmm) => {
  const [h, m] = hhmm.slice(0, 5).split(':').map(Number);
  return bnClock(h * 60 + m, false);
};

const MONTHS = ['জানুয়ারি', 'ফেব্রুয়ারি', 'মার্চ', 'এপ্রিল', 'মে', 'জুন', 'জুলাই', 'আগস্ট', 'সেপ্টেম্বর', 'অক্টোবর', 'নভেম্বর', 'ডিসেম্বর'];

// Whole-month prayer timetable (Aladhan calendar endpoint)
export default function MonthlyTimetable() {
  const { location } = useLocation();
  const hydrated = useHydrated();
  const [offset, setOffset] = useState(0);
  const today = new Date();
  const month = new Date(today.getFullYear(), today.getMonth() + offset, 1);
  const { data, loading, error } = useJson(hydrated ? calendarUrl(location, month.getFullYear(), month.getMonth() + 1) : null);
  const days = data?.data || [];
  const isToday = (d) => offset === 0 && Number(d.date.gregorian.day) === today.getDate();

  return (
    <div className="rounded-3xl border border-line/10 bg-surface">
      <div className="flex items-center justify-between gap-3 border-b border-line/10 px-4 py-3">
        <button type="button" onClick={() => setOffset(offset - 1)} aria-label="আগের মাস" className="rounded-full p-2 text-brand-700 hover:bg-brand-500/10"><FaChevronLeft /></button>
        <div className="text-center">
          <p className="font-bold text-ink">{MONTHS[month.getMonth()]} {toBn(month.getFullYear())}</p>
          <p className="text-xs text-muted">{hydrated ? locationLabel(location) : ''}</p>
        </div>
        <button type="button" onClick={() => setOffset(offset + 1)} aria-label="পরের মাস" className="rounded-full p-2 text-brand-700 hover:bg-brand-500/10"><FaChevronRight /></button>
      </div>
      {error && <p className="p-6 text-center text-muted">সময়সূচী লোড করা যায়নি।</p>}
      <div className="overflow-x-auto">
        <table className={cn('min-w-full text-sm', loading && 'animate-pulse')}>
          <thead className="bg-brand-50 text-brand-800 dark:bg-brand-900/40 dark:text-brand-200">
            <tr>
              <th className="px-3 py-2 text-left">তারিখ</th>
              <th className="px-3 py-2 text-left">হিজরি</th>
              {PRAYERS.map((p) => <th key={p.key} className="px-3 py-2 text-left">{p.label}</th>)}
              <th className="px-3 py-2 text-left">সূর্যোদয়</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-line/5">
            {days.map((d) => (
              <tr key={d.date.gregorian.date} className={cn(isToday(d) && 'bg-leaf/20 font-bold')}>
                <td className="whitespace-nowrap px-3 py-2 text-ink">{toBn(Number(d.date.gregorian.day))}</td>
                <td className="whitespace-nowrap px-3 py-2 text-muted">{toBn(Number(d.date.hijri.day))} {HIJRI_MONTHS[d.date.hijri.month.number - 1]}</td>
                {PRAYERS.map((p) => <td key={p.key} className="whitespace-nowrap px-3 py-2 text-body">{bnTime(d.timings[p.key])}</td>)}
                <td className="whitespace-nowrap px-3 py-2 text-body">{bnTime(d.timings.Sunrise)}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
