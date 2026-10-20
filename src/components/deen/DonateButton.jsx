'use client';
import { useEffect, useState } from 'react';
import Link from 'next/link';
import { FaHandHoldingHeart } from 'react-icons/fa';
import { siteConfig } from '@/config/site';
import { cn } from '@/lib/utils';
import Modal from './Modal';
import PaymentMethods from './PaymentMethods';

// Payment methods come from Dashboard → Donations (GET /api/donation-settings)
export function DonateModal({ onClose }) {
  const [info, setInfo] = useState(null);

  useEffect(() => {
    fetch('/api/donation-settings')
      .then((res) => res.json())
      .then((data) => setInfo(data.data))
      .catch(() => setInfo({ methods: [], online: { enabled: false } }));
  }, []);

  return (
    <Modal title="অ্যাপকে সাপোর্ট করুন" onClose={onClose}>
      <div className="text-center">
        <h2 className="mt-4 text-2xl font-bold text-ink">‘{siteConfig.name}’ কে সাপোর্ট করুন</h2>
        <p className="mt-3 leading-relaxed text-muted">
          ওয়েবসাইট ও অ্যাপটিকে বিজ্ঞাপনমুক্ত রাখতে এবং নতুন ফিচার যুক্ত করতে আপনার আন্তরিক সহযোগিতা প্রয়োজন। আপনার অনুদান, অল্প হলেও, আমাদের পথচলাকে মসৃণ করবে।
        </p>
      </div>
      {info?.online?.enabled && (
        <Link href="/donate" onClick={onClose} className="mt-6 flex items-center justify-center rounded-2xl bg-amber-400 py-3 font-bold text-brand-900 hover:bg-amber-300">
          অনলাইনে অনুদান দিন (কার্ড / মোবাইল ব্যাংকিং)
        </Link>
      )}
      <div className="mt-5 text-left">
        <p className="mb-3 text-center font-semibold text-body">অথবা নিচের নম্বরে সেন্ড মানি করুন:</p>
        {info ? <PaymentMethods methods={info.methods} compact /> : <div className="h-32 animate-pulse rounded-2xl bg-line/5" />}
      </div>
      <div className="mt-6 text-center">
        <button type="button" onClick={onClose} className="text-muted hover:text-ink">বন্ধ করুন</button>
      </div>
    </Modal>
  );
}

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
