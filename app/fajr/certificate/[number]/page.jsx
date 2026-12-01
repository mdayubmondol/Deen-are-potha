import Link from 'next/link';
import { cache } from 'react';
import { getCertificate } from '@/server/services/fajr.service';
import { toBn } from '@/lib/bn';
import PrintButton from './PrintButton';

const MONTHS = ['জানুয়ারি', 'ফেব্রুয়ারি', 'মার্চ', 'এপ্রিল', 'মে', 'জুন', 'জুলাই', 'আগস্ট', 'সেপ্টেম্বর', 'অক্টোবর', 'নভেম্বর', 'ডিসেম্বর'];
const bnDate = (d) => `${toBn(d.getUTCDate())} ${MONTHS[d.getUTCMonth()]} ${toBn(d.getUTCFullYear())}`;
const ymdDate = (s) => new Date(Date.UTC(+s.slice(0, 4), +s.slice(5, 7) - 1, +s.slice(8, 10)));

const load = cache(async (number) => {
  try {
    return await getCertificate(decodeURIComponent(number));
  } catch {
    return null;
  }
});

export async function generateMetadata({ params }) {
  const { number } = await params;
  const cert = await load(number);
  if (!cert) return { title: 'সনদ পাওয়া যায়নি', robots: { index: false } };
  return {
    title: `ফজরের বীর সনদ — ${cert.name}`,
    description: `${cert.name}, ${cert.mosque}-এ ৪০ দিনের ফজর চ্যালেঞ্জ সম্পন্ন করেছে। সনদ নং ${cert.number}`,
    robots: { index: false },
  };
}

// Public, verifiable "ফজরের বীর" certificate issued from Dashboard → Fajr Challenge
export default async function FajrCertificatePage({ params }) {
  const { number } = await params;
  const cert = await load(number);

  if (!cert) {
    return (
      <main className="flex min-h-screen items-center justify-center bg-[#f8faf9] p-6 text-center">
        <div className="max-w-md rounded-3xl border border-red-200 bg-white p-8 shadow-sm">
          <p className="text-2xl font-bold text-red-700">সনদ পাওয়া যায়নি</p>
          <p className="mt-2 text-slate-600">এই নম্বরে কোনো যাচাইকৃত “ফজরের বীর” সনদ নেই। নম্বরটি ঠিকমতো লেখা হয়েছে কিনা দেখুন।</p>
          <Link href="/fajr" className="mt-5 inline-block rounded-full bg-emerald-800 px-5 py-2.5 font-bold text-white hover:bg-emerald-700">ক্যাম্পেইন পেজে যান</Link>
        </div>
      </main>
    );
  }

  const revoked = cert.status === 'revoked';
  const start = ymdDate(cert.start);
  const end = new Date(start.getTime() + 39 * 86400000);

  return (
    <main className="min-h-screen bg-[#f8faf9] px-4 py-8 text-slate-900 print:bg-white print:p-0">
      <style>{`@media print { @page { size: A4 landscape; margin: 12mm } .no-print { display: none !important } }`}</style>

      <div className="no-print mx-auto mb-5 flex max-w-4xl flex-wrap items-center justify-between gap-3">
        {revoked ? (
          <p className="rounded-full bg-red-100 px-4 py-2 text-sm font-bold text-red-700">✗ এই সনদটি বাতিল করা হয়েছে</p>
        ) : (
          <p className="rounded-full bg-emerald-100 px-4 py-2 text-sm font-bold text-emerald-800">✓ যাচাইকৃত সনদ — দ্বীন এর পথে কর্তৃক প্রদত্ত</p>
        )}
        <div className="flex gap-2">
          <Link href="/fajr" className="rounded-full border border-slate-300 px-4 py-2 text-sm font-bold text-slate-700 hover:bg-white">ক্যাম্পেইন পেজ</Link>
          {!revoked && <PrintButton />}
        </div>
      </div>

      <article
        className={`relative mx-auto max-w-4xl rounded-3xl border-[8px] border-double border-amber-500 bg-[#fbf8f0] px-6 py-10 text-center shadow-xl print:shadow-none sm:px-12 ${revoked ? 'opacity-60' : ''}`}
      >
        {revoked && (
          <span className="absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 -rotate-12 rounded-xl border-4 border-red-600 px-6 py-2 text-4xl font-bold text-red-600">বাতিল</span>
        )}
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src="/logo.svg" alt="দ্বীন এর পথে" className="mx-auto h-14 w-auto" />
        <p className="mt-4 text-sm font-bold tracking-wide text-amber-700">সম্মাননা সনদ</p>
        <h1 className="mt-1 text-4xl font-bold text-emerald-900 sm:text-5xl">ফজরের বীর</h1>
        <p className="mt-1 text-sm text-emerald-700">৪০ দিনের ফজর চ্যালেঞ্জ</p>

        <p className="mt-8 text-slate-600">এই মর্মে প্রত্যয়ন করা যাচ্ছে যে</p>
        <p className="mt-2 inline-block border-b-2 border-dotted border-amber-500 px-8 pb-1 text-3xl font-bold text-emerald-950 sm:text-4xl">{cert.name}</p>
        <p className="mx-auto mt-5 max-w-2xl text-lg leading-relaxed text-slate-700">
          <b>{cert.mosque}</b>-এ {bnDate(start)} থেকে {bnDate(end)} পর্যন্ত টানা ৪০ দিন ফজরের নামাজ জামাতে আদায় করে “ফজরের বীর” চ্যালেঞ্জ সফলভাবে সম্পন্ন করেছে।
        </p>
        <p className="mt-4 font-bold text-amber-700">“যে ব্যক্তি ফজরের নামাজ আদায় করে, সে আল্লাহর জিম্মায় থাকে।” <span className="font-normal text-slate-500">— সহিহ মুসলিম ৬৫৭</span></p>

        <div className="mt-12 grid grid-cols-3 gap-4 text-sm text-slate-600">
          <div>
            <p className="min-h-[1.5rem] font-bold text-slate-800">{cert.imam}</p>
            <div className="mt-1 border-t border-slate-400 pt-1">ইমাম সাহেব</div>
          </div>
          <div>
            <p className="min-h-[1.5rem] font-bold text-slate-800">{cert.issuedAt ? bnDate(new Date(cert.issuedAt)) : ''}</p>
            <div className="mt-1 border-t border-slate-400 pt-1">প্রদানের তারিখ</div>
          </div>
          <div>
            <p className="min-h-[1.5rem] font-bold text-slate-800">দ্বীন এর পথে</p>
            <div className="mt-1 border-t border-slate-400 pt-1">আয়োজক</div>
          </div>
        </div>

        <p className="mt-8 text-xs text-slate-500">
          সনদ নং: <b className="tracking-wider text-slate-700">{cert.number}</b> · যাচাই করুন: deenerpothe.org/fajr/certificate/{cert.number}
        </p>
      </article>
    </main>
  );
}
