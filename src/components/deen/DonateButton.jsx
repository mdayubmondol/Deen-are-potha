'use client';
import { useEffect, useState } from 'react';
import Link from 'next/link';
import { FaHandHoldingHeart, FaLock } from 'react-icons/fa';
import { siteConfig } from '@/config/site';
import { cn } from '@/lib/utils';
import DonateForm from './DonateForm';
import Modal from './Modal';

// "ডোনেট করুন" popup: the online donation form (PayStation / gateway set in Dashboard → Donations)
export function DonateModal({ onClose }) {
  const [online, setOnline] = useState(null); // { enabled, gateway, presets, minAmount }

  useEffect(() => {
    let cancelled = false;
    fetch('/api/donation-settings')
      .then((res) => res.json())
      .then((data) => !cancelled && setOnline(data.data?.online || { enabled: false }))
      .catch(() => !cancelled && setOnline({ enabled: false }));
    return () => {
      cancelled = true;
    };
  }, []);

  return (
    <Modal title="অনুদান দিন" onClose={onClose} className="max-w-lg">
      <div className="pr-8 text-center">
        <span className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-brand-50 text-2xl text-brand-600 dark:bg-brand-900/50 dark:text-brand-300">
          <FaHandHoldingHeart aria-hidden />
        </span>
        <h2 className="mt-3 text-2xl font-bold text-ink">‘{siteConfig.name}’ কে সাপোর্ট করুন</h2>
        <p className="mt-2 text-sm leading-relaxed text-muted">
          ওয়েবসাইট ও অ্যাপটিকে বিজ্ঞাপনমুক্ত রাখতে আপনার সহযোগিতা প্রয়োজন। বিকাশ, নগদ, রকেট, কার্ড বা ইন্টারনেট ব্যাংকিংয়ে নিরাপদে অনুদান দিন।
        </p>
      </div>

      <div className="mt-5">
        {!online && <div className="h-72 animate-pulse rounded-2xl bg-line/5" />}
        {online?.enabled && <DonateForm presets={online.presets} minAmount={online.minAmount} gateway={online.gateway} />}
        {online && !online.enabled && (
          <div className="flex items-start gap-3 rounded-2xl bg-amber-50 p-4 text-sm text-amber-900 dark:bg-amber-500/10 dark:text-amber-100">
            <FaLock className="mt-0.5 shrink-0" aria-hidden />
            <p>অনলাইন অনুদান ব্যবস্থা শীঘ্রই চালু হচ্ছে, ইনশাআল্লাহ। কিছুক্ষণ পর আবার চেষ্টা করুন।</p>
          </div>
        )}
      </div>

      <p className="mt-4 text-center text-xs text-subtle">
        আয়-ব্যয়ের হিসাব দেখুন{' '}
        <Link href="/transparency" onClick={onClose} className="font-semibold text-brand-700 hover:underline dark:text-brand-300">
          স্বচ্ছতার হিসাব
        </Link>{' '}
        পাতায়।
      </p>
    </Modal>
  );
}

// "ডোনেট করুন" button (header, mobile menu, blog posts) — opens the donation popup
export default function DonateButton({ className, children = 'ডোনেট করুন', variant = 'solid' }) {
  const [open, setOpen] = useState(false);
  return (
    <>
      <button
        type="button"
        onClick={() => setOpen(true)}
        className={cn(
          'inline-flex items-center justify-center gap-2 rounded-full px-4 py-2 text-sm font-semibold transition',
          variant === 'solid' ? 'bg-brand-600 text-white hover:bg-brand-700' : 'bg-white text-brand-800 shadow hover:bg-brand-50',
          className
        )}
      >
        <FaHandHoldingHeart aria-hidden /> {children}
      </button>
      {open && <DonateModal onClose={() => setOpen(false)} />}
    </>
  );
}
