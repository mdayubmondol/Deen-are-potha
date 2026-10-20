'use client';
import { useState } from 'react';
import { FaShareAlt } from 'react-icons/fa';
import { cn } from '@/lib/utils';

// Native share sheet on phones; copies the text on desktop
export default function ShareButton({ title, text, url, label = 'শেয়ার করুন', className }) {
  const [copied, setCopied] = useState(false);

  async function share() {
    const link = url ? new URL(url, window.location.origin).href : window.location.href;
    try {
      if (navigator.share) {
        await navigator.share({ title, text, url: link });
        return;
      }
      await navigator.clipboard.writeText(`${text}\n\n${link}`);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      /* share sheet closed */
    }
  }

  return (
    <button type="button" onClick={share} className={cn('flex w-full items-center justify-center gap-4 bg-leaf py-4 font-bold text-brand-900 transition hover:bg-leaf-light', className)}>
      <FaShareAlt aria-hidden /> {copied ? 'কপি হয়েছে!' : label}
    </button>
  );
}
