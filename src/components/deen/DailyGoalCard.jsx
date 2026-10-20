'use client';
import Link from 'next/link';
import { FaChevronRight } from 'react-icons/fa';
import useDailyProgress, { CHECKLIST } from '@/hooks/useDailyProgress';
import { PRAYERS } from '@/lib/prayer';
import { toBn } from '@/lib/bn';

function Ring({ percent }) {
  const r = 52;
  const c = 2 * Math.PI * r;
  return (
    <div className="relative h-32 w-32 shrink-0 sm:h-36 sm:w-36">
      <svg viewBox="0 0 120 120" className="h-full w-full -rotate-90">
        <circle cx="60" cy="60" r={r} fill="none" stroke="rgba(255,255,255,0.25)" strokeWidth="9" />
        <circle cx="60" cy="60" r={r} fill="none" stroke="white" strokeWidth="9" strokeLinecap="round" strokeDasharray={c} strokeDashoffset={c - (c * percent) / 100} className="transition-all duration-500" />
      </svg>
      <div className="absolute inset-0 flex flex-col items-center justify-center">
        <span className="text-xs">মোট সমাপ্তি</span>
        <span className="text-2xl font-bold">{toBn(percent)}%</span>
      </div>
    </div>
  );
}

// "দৈনিক লক্ষ্য" card on the home page
export default function DailyGoalCard() {
  const { prayersDone, checklistDone, percent } = useDailyProgress();
  return (
    <div className="card-green p-5 sm:p-6">
      <div className="flex items-center gap-5 sm:gap-8">
        <Ring percent={percent} />
        <div className="min-w-0 flex-1">
          <p className="text-lg font-bold sm:text-xl">আপনার দৈনিক অগ্রগতি</p>
          <dl className="mt-3 space-y-2 text-base sm:text-lg">
            <div className="flex justify-between gap-3">
              <dt>নামাজ সমাপ্তি</dt>
              <dd className="font-bold">{toBn(prayersDone)}/{toBn(PRAYERS.length)}</dd>
            </div>
            <div className="flex justify-between gap-3">
              <dt>দৈনিক চেকলিস্ট</dt>
              <dd className="font-bold">{toBn(checklistDone)}/{toBn(CHECKLIST.length)}</dd>
            </div>
          </dl>
        </div>
      </div>
      <Link href="/progress" className="mt-5 flex items-center justify-between rounded-2xl bg-white/10 px-4 py-3 font-semibold transition hover:bg-white/20">
        আপনার দৈনিক অগ্রগতি চেক করুন <FaChevronRight aria-hidden />
      </Link>
    </div>
  );
}
