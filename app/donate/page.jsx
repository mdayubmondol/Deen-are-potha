import Link from 'next/link';
import Container from '@/components/ui/Container';
import PageHero from '@/components/deen/PageHero';
import DonateForm from '@/components/deen/DonateForm';
import PaymentMethods from '@/components/deen/PaymentMethods';
import { getPublicDonationInfo } from '@/server/services/donation.service';

export const metadata = { title: 'অনুদান দিন', description: 'দীন এর পথে-র বিজ্ঞাপনমুক্ত দাওয়াতি কার্যক্রমে অনলাইনে বা মোবাইল ব্যাংকিংয়ে অনুদান দিন।' };

export default async function DonatePage() {
  const info = await getPublicDonationInfo();
  return (
    <>
      <PageHero title="অনুদান দিন" subtitle="“দান-সাদাকাহ করলে কখনো সম্পদ কমে না।” (সহীহ মুসলিম: ২৫৮৮) — আপনার সহযোগিতায় সেবাটি থাকবে সম্পূর্ণ বিজ্ঞাপনমুক্ত।" />
      <Container className="grid max-w-6xl gap-6 py-10 lg:grid-cols-2">
        {info.online.enabled && (
          <section className="rounded-3xl border border-line/5 bg-surface p-6 shadow-sm sm:p-8">
            <h2 className="text-2xl font-bold text-ink">অনলাইনে অনুদান</h2>
            <p className="mb-5 mt-1 text-muted">কার্ড, মোবাইল ব্যাংকিং বা ইন্টারনেট ব্যাংকিংয়ে সরাসরি পেমেন্ট করুন।</p>
            <DonateForm presets={info.online.presets} minAmount={info.online.minAmount} />
          </section>
        )}
        <section className={info.online.enabled ? '' : 'lg:col-span-2'}>
          <div className="rounded-3xl border border-line/5 bg-surface p-6 shadow-sm sm:p-8">
            <h2 className="text-2xl font-bold text-ink">সরাসরি পাঠান</h2>
            <p className="mb-5 mt-1 text-muted">নিচের যেকোনো মাধ্যমে সেন্ড মানি করুন। পাঠানোর পর ট্রানজেকশন আইডিসহ <Link href="/contact" className="font-semibold text-brand-700 hover:underline dark:text-brand-300">আমাদের জানান</Link>।</p>
            <PaymentMethods methods={info.methods} />
          </div>
          <p className="mt-4 text-sm text-subtle">
            এই অনুদান যাকাতের খাত নয়। আয়-ব্যয়ের হিসাব দেখুন <Link href="/transparency" className="font-semibold text-brand-700 hover:underline dark:text-brand-300">স্বচ্ছতার হিসাব</Link> পাতায়।
          </p>
        </section>
      </Container>
    </>
  );
}
