'use client';
import { useState } from 'react';
import { FaMobileAlt, FaUniversity, FaWallet } from 'react-icons/fa';
import { cn } from '@/lib/utils';

const ICONS = { mobile: FaMobileAlt, bank: FaUniversity, other: FaWallet };

function CopyButton({ value }) {
  const [copied, setCopied] = useState(false);
  return (
    <button
      type="button"
      onClick={() => navigator.clipboard?.writeText(value).then(() => setCopied(true))}
      className="shrink-0 rounded-xl bg-brand-800 px-4 py-2 text-sm font-bold text-white transition hover:bg-brand-700"
    >
      {copied ? 'কপি হয়েছে' : 'কপি করুন'}
    </button>
  );
}

// Donation methods set in Dashboard → Donations (mobile banking, bank account, others)
export default function PaymentMethods({ methods, compact = false }) {
  if (!methods?.length) return <p className="text-sm text-muted">এই মুহূর্তে কোনো পেমেন্ট মাধ্যম যুক্ত করা নেই।</p>;
  return (
    <ul className={cn('space-y-3', compact && 'space-y-2')}>
      {methods.map((m) => {
        const Icon = ICONS[m.kind] || FaWallet;
        const copyValue = m.number || '';
        return (
          <li key={m.id} className="flex items-start justify-between gap-3 rounded-2xl border border-line/10 bg-canvas-2/60 px-4 py-3">
            <div className="flex min-w-0 gap-3">
              <span className="mt-0.5 flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-brand-600 text-white"><Icon aria-hidden /></span>
              <div className="min-w-0">
                <p className="text-sm font-semibold text-brand-700 dark:text-brand-300">
                  {m.name}
                  {m.accountType && <span className="font-normal text-muted"> ({m.accountType})</span>}
                </p>
                {m.number && <p className="break-all text-lg font-bold tracking-wide text-ink">{m.number}</p>}
                {m.kind === 'bank' && (
                  <p className="text-xs leading-relaxed text-muted">
                    {[m.accountName && `হিসাবের নাম: ${m.accountName}`, m.bankName, m.branch && `শাখা: ${m.branch}`, m.routing && `রাউটিং: ${m.routing}`].filter(Boolean).join(' • ')}
                  </p>
                )}
                {m.note && <p className="mt-0.5 text-xs text-subtle">{m.note}</p>}
              </div>
            </div>
            {copyValue && <CopyButton value={copyValue} />}
          </li>
        );
      })}
    </ul>
  );
}
