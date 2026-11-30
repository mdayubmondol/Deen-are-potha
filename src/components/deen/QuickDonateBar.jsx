'use client';
import { useState } from 'react';
import Link from 'next/link';
import { FaChevronDown, FaInfoCircle, FaLock } from 'react-icons/fa';
import { DEFAULT_FUND, DONATION_FUNDS } from '@/data/donation-funds';
import { startDonation, useDonationInfo, validContact } from '@/lib/donate';
import { toBn } from '@/lib/bn';
import { cn } from '@/lib/utils';

const field = 'h-12 w-full rounded-xl border border-amber-900/10 bg-white px-4 text-ink shadow-sm outline-none transition placeholder:text-slate-400 focus:border-brand-600 focus:ring-2 focus:ring-brand-600/20 dark:bg-white dark:text-slate-900';
const label = 'mb-1.5 flex items-center gap-1 text-sm font-bold text-brand-900';

// "আপনার অনুদান প্রদান করুন": fund + mobile/email + amount → payment page, in one row.
// Sits over the bottom edge of the home hero.
export default function QuickDonateBar({ className }) {
  const online = useDonationInfo();
  const [fund, setFund] = useState(DEFAULT_FUND);
  const [contact, setContact] = useState('');
  const [amount, setAmount] = useState('');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const min = online?.minAmount || 10;

  async function submit(e) {
    e.preventDefault();
    setError('');
    if (online && !online.enabled) return setError('অনলাইন অনুদান ব্যবস্থা শীঘ্রই চালু হচ্ছে, ইনশাআল্লাহ।');
    if (!validContact(contact)) return setError('সঠিক মোবাইল নম্বর (01XXXXXXXXX) অথবা ইমেইল লিখুন।');
    if (!(Number(amount) >= min)) return setError(`ন্যূনতম অনুদান ৳${toBn(min)}।`);
    setBusy(true);
    try {
      await startDonation({ fund, contact: contact.trim(), amount: Number(amount) });
    } catch (err) {
      setError(err.message);
      setBusy(false);
    }
  }

  return (
    <section className={cn('container relative z-10 max-w-5xl', className)}>
      <form onSubmit={submit} noValidate className="relative overflow-hidden rounded-3xl bg-gradient-to-br from-amber-300 via-amber-300 to-amber-400 px-5 py-7 shadow-xl shadow-amber-900/10 sm:px-8">
        <div className="bg-pattern-light absolute inset-0 opacity-60" aria-hidden />
        <div className="relative">
          <h2 className="text-center text-2xl font-bold text-brand-900 sm:text-3xl">আপনার অনুদান প্রদান করুন</h2>

          <div className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-[1fr_1fr_1fr_auto] lg:items-end">
            <div>
              <label htmlFor="qd-fund" className={label}>তহবিল <span className="text-red-600">*</span></label>
              <div className="relative">
                <select id="qd-fund" value={fund} onChange={(e) => setFund(e.target.value)} className={cn(field, 'appearance-none pr-10')}>
                  {DONATION_FUNDS.map((f) => <option key={f.id} value={f.id}>{f.label}</option>)}
                </select>
                <FaChevronDown className="pointer-events-none absolute right-4 top-1/2 -translate-y-1/2 text-xs text-slate-500" aria-hidden />
              </div>
            </div>

            <div>
              <label htmlFor="qd-contact" className={label}>
                মোবাইল / ইমেইল <span className="text-red-600">*</span>
                <span className="group relative ml-1 text-brand-900/70">
                  <FaInfoCircle aria-hidden tabIndex={0} />
                  <span role="tooltip" className="pointer-events-none absolute bottom-full left-1/2 z-20 mb-2 w-56 -translate-x-1/2 rounded-lg bg-brand-900 px-3 py-2 text-xs font-normal leading-relaxed text-white opacity-0 shadow-lg transition group-hover:opacity-100 group-focus-within:opacity-100">
                    পেমেন্টের রসিদ ও প্রয়োজনে যোগাযোগের জন্য। কারো সাথে শেয়ার করা হয় না।
                  </span>
                </span>
              </label>
              <input id="qd-contact" value={contact} onChange={(e) => setContact(e.target.value)} placeholder="মোবাইল নম্বর / ইমেইল লিখুন" autoComplete="tel" maxLength={160} className={field} />
            </div>

            <div>
              <label htmlFor="qd-amount" className={label}>পরিমাণ <span className="text-red-600">*</span></label>
              <div className="relative">
                <span className="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 font-bold text-slate-600">৳</span>
                <input id="qd-amount" type="number" inputMode="numeric" min={min} value={amount} onChange={(e) => setAmount(e.target.value)} placeholder="সংখ্যায় লিখুন" className={cn(field, 'pl-9')} />
              </div>
            </div>

            <button type="submit" disabled={busy} className="flex h-12 items-center justify-center gap-2 rounded-xl bg-brand-700 px-8 font-bold text-white shadow-lg shadow-brand-900/20 transition hover:bg-brand-800 disabled:opacity-60 sm:col-span-2 lg:col-span-1">
              <FaLock className="text-sm" aria-hidden /> {busy ? 'অপেক্ষা করুন…' : 'দান করুন'}
            </button>
          </div>

          {error && <p role="alert" className="mt-4 rounded-xl bg-white/70 px-4 py-2 text-center text-sm font-semibold text-red-700">{error}</p>}
          <p className="mt-4 text-center text-sm font-semibold text-brand-900">
            বিকাশ, নগদ, রকেট বা কার্ডে নিরাপদ পেমেন্ট। প্রতিটি টাকার হিসাব দেখুন{' '}
            <Link href="/transparency" className="text-brand-700 underline-offset-2 hover:underline">স্বচ্ছতার হিসাব</Link> পাতায়।
          </p>
        </div>
      </form>
    </section>
  );
}
