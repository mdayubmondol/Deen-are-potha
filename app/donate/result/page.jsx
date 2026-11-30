import Link from 'next/link';
import { FaCheckCircle, FaTimesCircle } from 'react-icons/fa';
import Container from '@/components/ui/Container';

export const metadata = { title: 'অনুদানের ফলাফল', robots: { index: false, follow: false } };

const RESULTS = {
  paid: { ok: true, title: 'জাযাকাল্লাহু খাইরান!', text: 'আপনার অনুদান সফলভাবে গ্রহণ করা হয়েছে। আল্লাহ আপনার দান কবুল করুন এবং উত্তম প্রতিদান দিন।' },
  pending: { ok: false, title: 'পেমেন্ট প্রক্রিয়াধীন', text: 'আপনার পেমেন্ট এখনো গেটওয়েতে প্রক্রিয়াধীন। নিশ্চিত হলে স্বয়ংক্রিয়ভাবে গ্রহণ করা হবে। টাকা কেটে থাকলে ট্রানজেকশন আইডিসহ আমাদের জানান।' },
  cancelled: { ok: false, title: 'পেমেন্ট বাতিল করা হয়েছে', text: 'আপনি পেমেন্ট বাতিল করেছেন। চাইলে আবার চেষ্টা করতে পারেন।' },
  failed: { ok: false, title: 'পেমেন্ট সম্পন্ন হয়নি', text: 'পেমেন্টটি সম্পন্ন বা যাচাই করা যায়নি। টাকা কেটে থাকলে ট্রানজেকশন আইডিসহ আমাদের জানান।' },
};

export default async function DonateResultPage({ searchParams }) {
  const { status, tran } = await searchParams;
  const result = RESULTS[status] || RESULTS.failed;
  const Icon = result.ok ? FaCheckCircle : FaTimesCircle;
  return (
    <Container className="flex min-h-[60vh] max-w-xl flex-col items-center justify-center py-16 text-center">
      <Icon className={result.ok ? 'text-6xl text-brand-600' : 'text-6xl text-red-500'} aria-hidden />
      <h1 className="mt-5 text-3xl font-bold text-ink">{result.title}</h1>
      <p className="mt-3 text-lg text-muted">{result.text}</p>
      {tran && <p className="mt-3 rounded-full bg-canvas-2 px-4 py-1.5 font-mono text-sm text-body">ট্রানজেকশন: {String(tran).slice(0, 60)}</p>}
      <div className="mt-8 flex flex-wrap justify-center gap-3">
        <Link href="/" className="rounded-xl bg-brand-600 px-6 py-3 font-semibold text-white hover:bg-brand-700">হোম পেজ</Link>
        <Link href={result.ok ? '/transparency' : '/donate'} className="rounded-xl border border-line/15 px-6 py-3 font-semibold text-body hover:border-brand-500">
          {result.ok ? 'স্বচ্ছতার হিসাব' : 'আবার চেষ্টা করুন'}
        </Link>
      </div>
    </Container>
  );
}
