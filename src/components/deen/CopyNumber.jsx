'use client';
import { useState } from 'react';

export default function CopyNumber({ value, className = '' }) {
  const [copied, setCopied] = useState(false);
  return (
    <button
      type="button"
      onClick={() => navigator.clipboard?.writeText(value).then(() => setCopied(true))}
      className={`shrink-0 rounded-xl bg-brand-800 px-4 py-2 text-sm font-bold text-white transition hover:bg-brand-700 ${className}`}
    >
      {copied ? 'কপি হয়েছে' : 'কপি করুন'}
    </button>
  );
}
