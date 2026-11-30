'use client';
import { useEffect, useState } from 'react';
import { FaCheckCircle, FaHandHoldingHeart, FaShieldAlt } from 'react-icons/fa';
import { startDonation, useDonationInfo, validContact } from '@/lib/donate';
import { toBn } from '@/lib/bn';
import { cn } from '@/lib/utils';
import Modal from './Modal';

const DAILY = [100, 50, 30, 20, 10];
const DAYS = 30;
const STORAGE_KEY = 'deen:regular-donation-popup'; // time it was last closed
const SHOW_AGAIN_AFTER = 7 * 24 * 60 * 60 * 1000; // a week
const DELAY = 6000; // let the visitor see the page first

const taka = (n) => `৳${toBn(Number(n).toLocaleString('en-IN'))}`;

// "নিয়মিত দান" announcement: opens by itself on the home page (once a week at most, and only when
// online donations are on). The donor picks a daily amount and pays one month of it in one payment —
// the gateway takes one-off payments, so nothing is charged automatically later.
export default function RegularDonationPopup() {
  const online = useDonationInfo();
  const [open, setOpen] = useState(false);
  const [daily, setDaily] = useState(30);
  const [step, setStep] = useState('choose'); // choose | contact
  const [contact, setContact] = useState('');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const monthly = daily * DAYS;

  useEffect(() => {
    if (!online?.enabled) return undefined;
    let last = 0;
    try {
      last = Number(localStorage.getItem(STORAGE_KEY)) || 0;
    } catch {
      /* storage blocked → show */
    }
    if (Date.now() - last < SHOW_AGAIN_AFTER) return undefined;
    const id = setTimeout(() => setOpen(true), DELAY);
    return () => clearTimeout(id);
  }, [online]);

  function close() {
    setOpen(false);
    try {
      localStorage.setItem(STORAGE_KEY, String(Date.now()));
    } catch {
      /* ignore */
    }
  }

  async function pay(e) {
    e.preventDefault();
    setError('');
    if (!validContact(contact)) return setError('সঠিক মোবাইল নম্বর (01XXXXXXXXX) অথবা ইমেইল লিখুন।');
    setBusy(true);
    try {
      localStorage.setItem(STORAGE_KEY, String(Date.now()));
    } catch {
      /* ignore */
    }
    try {
      await startDonation({ fund: 'general', contact: contact.trim(), amount: monthly, message: `নিয়মিত দান: প্রতিদিন ৳${daily} × ${DAYS} দিন` });
    } catch (err) {
      setError(err.message);
      setBusy(false);
    }
  }

  if (!open) return null;

  return (
    <Modal title="নিয়মিত দান" onClose={close} className="max-w-xl !p-0">
      <div className="flex items-center gap-3 border-b border-line/10 px-6 py-4 pr-14">
        <span className="flex h-10 w-10 items-center justify-center rounded-full bg-brand-600 text-white"><FaHandHoldingHeart aria-hidden /></span>
        <p className="text-lg font-bold text-ink">নিয়মিত দান</p>
      </div>

      <div className="px-6 pb-6 pt-5">
        <h2 className="text-xl font-bold text-ink sm:text-2xl">অল্প হলেও নিয়মিত দান করুন</h2>
        <blockquote className="mt-4 rounded-2xl bg-canvas-2 px-5 py-4 text-center font-semibold leading-relaxed text-ink">
          “আল্লাহর কাছে সর্বাধিক প্রিয় আমল তা-ই, যা নিয়মিত করা হয়, যদিও তা অল্প হয়।”
          <span className="mt-1 block text-sm font-normal text-muted">(সহীহ বুখারী, হাদীস ৬৪৬৪)</span>
        </blockquote>

        {step === 'choose' ? (
          <>
            <p className="mt-5 font-semibold text-ink">যেভাবে কাজ করে</p>
            <ol className="mt-3 space-y-2.5 text-sm text-body">
              {[
                'প্রতিদিন কত টাকা দিতে চান, একটি অঙ্ক বেছে নিন।',
                'পুরো এক মাসের (৩০ দিনের) পরিমাণ একবারেই বিকাশ, নগদ, রকেট বা কার্ডে দান করুন।',
                'পরের মাসে আবার দিতে চাইলে দিন — কোনো স্বয়ংক্রিয় কাটা বা বাধ্যবাধকতা নেই।',
              ].map((text, i) => (
                <li key={text} className="flex items-start gap-3">
                  <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-brand-50 text-xs font-bold text-brand-700 dark:bg-brand-900/50 dark:text-brand-300">{toBn(i + 1)}</span>
                  {text}
                </li>
              ))}
            </ol>

            <div className="mt-5 rounded-2xl bg-brand-50/70 p-4 dark:bg-brand-900/20">
              <p className="text-sm font-semibold text-ink">প্রতিদিন কত টাকা দিতে চান?</p>
              <div className="mt-3 grid grid-cols-5 gap-2">
                {DAILY.map((d) => (
                  <button
                    key={d}
                    type="button"
                    onClick={() => setDaily(d)}
                    aria-pressed={daily === d}
                    className={cn('rounded-xl border py-2.5 text-sm font-bold transition sm:text-base', daily === d ? 'border-brand-600 bg-brand-600 text-white' : 'border-line/10 bg-surface text-body hover:border-brand-500')}
                  >
                    {taka(d)}
                  </button>
                ))}
              </div>
              <p className="mt-3 rounded-xl bg-surface px-4 py-3 text-sm text-body">
                প্রতিদিন {taka(daily)} হলে এক মাসে হয় <b className="text-brand-700 dark:text-brand-300">{taka(monthly)}</b>
              </p>
            </div>

            <div className="mt-5 grid gap-3 sm:grid-cols-2">
              <button type="button" onClick={() => setStep('contact')} className="rounded-xl bg-brand-600 py-3 font-bold text-white transition hover:bg-brand-700">
                এক মাসের {taka(monthly)} দান করুন
              </button>
              <button type="button" onClick={close} className="rounded-xl border border-line/15 py-3 font-semibold text-body transition hover:bg-line/5">
                এখন নয়
              </button>
            </div>
          </>
        ) : (
          <form onSubmit={pay} noValidate className="mt-5">
            <p className="flex items-center gap-2 font-semibold text-ink">
              <FaCheckCircle className="text-brand-600" aria-hidden /> প্রতিদিন {taka(daily)} × ৩০ দিন = {taka(monthly)}
            </p>
            <label htmlFor="rd-contact" className="mt-4 block text-sm font-semibold text-body">মোবাইল নম্বর বা ইমেইল (রসিদের জন্য)</label>
            <input
              id="rd-contact"
              value={contact}
              onChange={(e) => setContact(e.target.value)}
              placeholder="01XXXXXXXXX বা email@example.com"
              autoComplete="tel"
              maxLength={160}
              className="mt-1.5 w-full rounded-xl border border-line/15 bg-canvas px-4 py-3 text-ink outline-none focus:border-brand-500"
            />
            {error && <p role="alert" className="mt-3 rounded-xl bg-red-500/10 px-4 py-2 text-sm text-red-700 dark:text-red-300">{error}</p>}
            <div className="mt-5 grid gap-3 sm:grid-cols-2">
              <button type="submit" disabled={busy} className="rounded-xl bg-brand-600 py-3 font-bold text-white transition hover:bg-brand-700 disabled:opacity-60">
                {busy ? 'পেমেন্ট পেজে নেওয়া হচ্ছে…' : `${taka(monthly)} পেমেন্ট করুন`}
              </button>
              <button type="button" onClick={() => setStep('choose')} className="rounded-xl border border-line/15 py-3 font-semibold text-body transition hover:bg-line/5">
                ← পরিমাণ বদলান
              </button>
            </div>
          </form>
        )}

        <p className="mt-4 flex items-center gap-2 text-sm text-muted">
          <FaShieldAlt className="text-brand-600" aria-hidden /> নিরাপদ পেমেন্ট গেটওয়ে। কোনো স্বয়ংক্রিয় কাটা নেই।
        </p>
      </div>
    </Modal>
  );
}
