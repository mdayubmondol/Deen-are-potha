'use client';
import Link from 'next/link';
import { FaCheck, FaCloud, FaMobileAlt } from 'react-icons/fa';
import useDailyProgress, { CHECKLIST } from '@/hooks/useDailyProgress';
import { PRAYERS } from '@/lib/prayer';
import { cn } from '@/lib/utils';

function Check({ checked, label, onClick }) {
  return (
    <button
      type="button"
      role="checkbox"
      aria-checked={checked}
      onClick={onClick}
      className={cn('flex w-full items-center gap-3 rounded-2xl border px-4 py-3.5 text-left text-lg font-semibold transition', checked ? 'border-brand-600 bg-brand-600 text-white' : 'border-line/10 bg-surface text-body hover:border-brand-500')}
    >
      <span className={cn('flex h-7 w-7 shrink-0 items-center justify-center rounded-full border-2', checked ? 'border-white bg-white text-brand-600' : 'border-line/30')}>
        {checked && <FaCheck size={14} />}
      </span>
      {label}
    </button>
  );
}

// Tick off today's prayers and good deeds (account when signed in, otherwise this browser)
export default function ProgressTracker() {
  const { progress, toggle, user, syncing } = useDailyProgress();
  return (
    <div className="space-y-6">
      {user === undefined ? null : user ? (
        <p className="flex items-center gap-2 rounded-2xl bg-brand-50 px-4 py-3 text-sm text-brand-800 dark:bg-brand-900/30 dark:text-brand-200">
          <FaCloud aria-hidden /> {syncing ? 'আপনার অ্যাকাউন্ট থেকে লোড হচ্ছে…' : `আপনার অগ্রগতি অ্যাকাউন্টে সংরক্ষিত হচ্ছে (${user.name}) — যেকোনো ডিভাইস থেকে দেখতে পারবেন।`}
        </p>
      ) : (
        <p className="flex flex-wrap items-center gap-2 rounded-2xl bg-amber-50 px-4 py-3 text-sm text-amber-900 dark:bg-amber-500/10 dark:text-amber-100">
          <FaMobileAlt aria-hidden /> অগ্রগতি এখন শুধু এই ব্রাউজারে সংরক্ষিত হচ্ছে।
          <Link href="/login?from=/progress" className="font-semibold underline">লগইন করুন</Link> — আগের সব অগ্রগতি স্বয়ংক্রিয়ভাবে অ্যাকাউন্টে চলে যাবে।
        </p>
      )}
      <div className="grid gap-8 md:grid-cols-2">
        <section>
          <h2 className="mb-3 text-xl font-bold text-ink">আজকের নামাজ</h2>
          <div className="space-y-2">
            {PRAYERS.map((p) => (
              <Check key={p.key} label={p.label} checked={Boolean(progress.prayers?.[p.key])} onClick={() => toggle('prayers', p.key)} />
            ))}
          </div>
        </section>
        <section>
          <h2 className="mb-3 text-xl font-bold text-ink">দৈনিক চেকলিস্ট</h2>
          <div className="space-y-2">
            {CHECKLIST.map((c) => (
              <Check key={c.key} label={c.label} checked={Boolean(progress.checklist?.[c.key])} onClick={() => toggle('checklist', c.key)} />
            ))}
          </div>
        </section>
      </div>
    </div>
  );
}
