'use client';
import { useState } from 'react';
import { FaImage } from 'react-icons/fa';
import { shareBanner } from '@/lib/banner';
import { cn } from '@/lib/utils';

// "৪:৫ ব্যানার শেয়ার" — builds a share image from the given text
export default function BannerButton({ label, arabic, bangla, reference, children = '৪:৫ ব্যানার শেয়ার', className }) {
  const [busy, setBusy] = useState(false);
  async function go() {
    setBusy(true);
    try {
      await shareBanner({ label, arabic, bangla, reference });
    } finally {
      setBusy(false);
    }
  }
  return (
    <button
      type="button"
      onClick={go}
      disabled={busy}
      className={cn('inline-flex items-center gap-2 rounded-lg bg-brand-800 px-3 py-1.5 text-sm font-semibold text-white transition hover:bg-brand-700 disabled:opacity-60', className)}
    >
      <FaImage aria-hidden /> {busy ? 'তৈরি হচ্ছে…' : children}
    </button>
  );
}
