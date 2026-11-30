import Link from 'next/link';
import { FaLock } from 'react-icons/fa';
import Container from '@/components/ui/Container';
import PageHero from '@/components/deen/PageHero';
import DonateForm from '@/components/deen/DonateForm';
import { getPublicDonationInfo } from '@/server/services/donation.service';

export const metadata = { title: 'অনুদান দিন', description: 'দীন এর পথে-র বিজ্ঞাপনমুক্ত দাওয়াতি কার্যক্রমে অনলাইনে অনুদান দিন — বিকাশ, নগদ, রকেট, কার্ড বা ইন্টারনেট ব্যাংকিংয়ে।' };

// Online donations only (PayStation, set up in Dashboard → Donations)
export default async function DonatePage() {
  const info = await getPublicDonationInfo();
  return (
    <>
      <PageHero title="অনুদান দিন" subtitle="“দান-সাদাকাহ করলে কখনো সম্পদ কমে না।” (সহীহ মুসলিম: ২৫৮৮) — আপনার সহযোগিতায় সেবাটি থাকবে সম্পূর্ণ বিজ্ঞাপনমুক্ত।" />
      <Container className="max-w-2xl py-10">
        <section className="rounded-3xl border border-line/5 bg-surface p-6 shadow-sm sm:p-8">
          <h2 className="text-2xl font-bold text-ink">অনলাইনে অনুদান</h2>
          {info.online.enabled ? (
            <>
              <p className="mb-5 mt-1 text-muted">বিকাশ, নগদ, রকেট, কার্ড বা ইন্টারনেট ব্যাংকিংয়ে নিরাপদে পেমেন্ট করুন।</p>
              <DonateForm presets={info.online.presets} minAmount={info.online.minAmount} gateway={info.online.gateway} />
            </>
          ) : (
            <div className="mt-4 flex items-start gap-3 rounded-2xl bg-amber-50 p-4 text-amber-900 dark:bg-amber-500/10 dark:text-amber-100">
              <FaLock className="mt-1 shrink-0" aria-hidden />
              <p>অনলাইন অনুদান ব্যবস্থা শীঘ্রই চালু হচ্ছে, ইনশাআল্লাহ। কিছুক্ষণ পর আবার চেষ্টা করুন।</p>
            </div>
          )}
        </section>
        <p className="mt-4 text-center text-sm text-subtle">
          এই অনুদান যাকাতের খাত নয়। আয়-ব্যয়ের হিসাব দেখুন <Link href="/transparency" className="font-semibold text-brand-700 hover:underline dark:text-brand-300">স্বচ্ছতার হিসাব</Link> পাতায়।
        </p>
      </Container>
    </>
  );
}
