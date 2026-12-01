'use client';
import { useState } from 'react';
import { FaLock } from 'react-icons/fa';
import { toBn } from '@/lib/bn';
import { cn } from '@/lib/utils';
import useSession from '@/hooks/useSession';

const inputClass = 'w-full rounded-xl border border-line/15 bg-canvas px-4 py-2.5 text-ink outline-none focus:border-brand-500';

const GATEWAY_NAMES = { sslcommerz: 'SSLCommerz', paystation: 'PayStation' };

// Online donation through the gateway chosen in Dashboard → Donations (SSLCommerz or PayStation):
// card, bKash, Nagad, Rocket, internet banking — whatever the gateway offers
export default function DonateForm({ presets = [100, 500, 1000, 5000], minAmount = 10, gateway = 'sslcommerz' }) {
  const [amount, setAmount] = useState(String(presets[1] || presets[0] || 500));
  const [form, setForm] = useState({ name: '', phone: '', email: '', message: '' });
  const user = useSession(); // signed-in donors: blanks are filled from the account and the donation shows on /profile
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const set = (key) => (e) => setForm((f) => ({ ...f, [key]: e.target.value }));

  async function submit(e) {
    e.preventDefault();
    setBusy(true);
    setError('');
    try {
      // Starts the payment on whichever gateway is active (the route name is historical)
      const res = await fetch('/api/donations/sslcommerz/init', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ ...form, amount: Number(amount) }),
      });
      const data = await res.json();
      if (!data.success) throw new Error(data.message);
      window.location.href = data.data.url; // gateway payment page
    } catch (err) {
      setError(err.message || 'পেমেন্ট শুরু করা যায়নি।');
      setBusy(false);
    }
  }

  return (
    <form onSubmit={submit} className="space-y-4">
      <div>
        <p className="mb-2 text-sm font-medium text-body">অনুদানের পরিমাণ (টাকা)</p>
        <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
          {presets.map((p) => (
            <button
              key={p}
              type="button"
              onClick={() => setAmount(String(p))}
              className={cn('rounded-xl border py-2.5 font-bold transition', Number(amount) === p ? 'border-brand-600 bg-brand-600 text-white' : 'border-line/15 text-body hover:border-brand-500')}
            >
              ৳{toBn(p.toLocaleString('en-IN'))}
            </button>
          ))}
        </div>
        <input
          type="number"
          min={minAmount}
          value={amount}
          onChange={(e) => setAmount(e.target.value)}
          aria-label="অন্য পরিমাণ"
          placeholder="অন্য পরিমাণ লিখুন"
          className={cn(inputClass, 'mt-2')}
          required
        />
        <p className="mt-1 text-xs text-subtle">ন্যূনতম ৳{toBn(minAmount)}</p>
      </div>
      <div className="grid gap-3 sm:grid-cols-2">
        <input value={form.name} onChange={set('name')} aria-label="আপনার নাম" placeholder="নাম (যেমন: আব্দুল্লাহ রহমান)" className={inputClass} maxLength={100} />
        <input value={form.phone} onChange={set('phone')} aria-label="মোবাইল নম্বর" placeholder="মোবাইল (যেমন: 01XXXXXXXXX)" inputMode="tel" className={inputClass} maxLength={20} required={!user?.mobile} />
      </div>
      <input type="email" value={form.email} onChange={set('email')} aria-label="ইমেইল" placeholder="ইমেইল (যেমন: name@example.com)" className={inputClass} maxLength={160} />
      {/* Empty fields fall back to the signed-in account's details on the server */}
      {user && <p className="-mt-1 text-xs text-subtle">খালি রাখলে আপনার অ্যাকাউন্টের নাম, মোবাইল ও ইমেইল ব্যবহার হবে।</p>}
      <textarea value={form.message} onChange={set('message')} placeholder="বার্তা বা দোয়ার অনুরোধ (ঐচ্ছিক)" rows={2} className={inputClass} maxLength={500} />
      {error && <p className="rounded-xl bg-red-500/10 px-4 py-2.5 text-sm text-red-700 dark:text-red-300">{error}</p>}
      <button type="submit" disabled={busy} className="flex w-full items-center justify-center gap-2 rounded-xl bg-amber-400 py-3.5 text-lg font-bold text-brand-900 transition hover:bg-amber-300 disabled:opacity-60">
        <FaLock aria-hidden /> {busy ? 'পেমেন্ট পেজে নেওয়া হচ্ছে…' : `৳${toBn(Number(amount || 0).toLocaleString('en-IN'))} অনুদান দিন`}
      </button>
      <p className="text-center text-xs text-subtle">{GATEWAY_NAMES[gateway] || 'SSLCommerz'}-এর নিরাপদ পেমেন্ট গেটওয়ে — কার্ড, বিকাশ, নগদ, রকেট ও ইন্টারনেট ব্যাংকিং।{user ? ' অনুদানটি আপনার প্রোফাইলের ইতিহাসে দেখা যাবে।' : ' লগইন করে দিলে প্রোফাইলে অনুদানের ইতিহাস দেখতে পাবেন।'}</p>
      {gateway === 'paystation' && (
        // eslint-disable-next-line @next/next/no-img-element
        <img src="/paystation-methods.png" alt="Verified by PayStation — Visa, Mastercard, American Express, NexusPay, UnionPay, বিকাশ, নগদ, রকেট, উপায়, তাপ, ইসলামিক ওয়ালেট ও আরও অনেক মাধ্যমে পেমেন্ট" width={1920} height={378} loading="lazy" className="h-auto w-full rounded-xl" />
      )}
    </form>
  );
}
