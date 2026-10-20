import Link from 'next/link';
import Container from '@/components/ui/Container';
import PageHero from '@/components/deen/PageHero';
import PaymentMethods from '@/components/deen/PaymentMethods';
import { getPublicDonationInfo } from '@/server/services/donation.service';
import { toBn } from '@/lib/bn';

export const metadata = {
  title: 'স্বচ্ছতার হিসাব ও সহযোগিতা',
  description: 'দীন এর পথে — সংগৃহীত অনুদান, খাতভিত্তিক ব্যয় ও সহযোগিতা পাঠানোর মাধ্যম।',
};

const taka = (n) => `${n < 0 ? '-' : ''}৳${toBn(Math.abs(n).toLocaleString('en-IN'))}`;

export default async function TransparencyPage() {
  const { methods, online, transparency } = await getPublicDonationInfo();
  const { collected, spent, deficit, expenses, onlineCount } = transparency;
  const max = Math.max(1, ...expenses.map((e) => e.amount));

  return (
    <>
      <PageHero
        title="স্বচ্ছতার হিসাব ও সহযোগিতা"
        subtitle="“যারা আল্লাহর রাস্তায় নিজেদের সম্পদ ব্যয় করে, তাদের উপমা একটি শস্যবীজের মতো, যা থেকে সাতটি শীষ জন্মায় এবং প্রতিটি শীষে থাকে শতটি দানা।” (সূরা আল-বাকারা: ২৬১)"
      />
      <Container className="max-w-6xl space-y-8 py-8">
        <div className="grid gap-4 md:grid-cols-3">
          <div className="rounded-3xl border border-line/10 bg-surface p-6 shadow-sm">
            <p className="text-sm text-muted">মোট সংগৃহীত অনুদান</p>
            <p className="mt-1 text-3xl font-bold text-brand-700 dark:text-brand-300">{taka(collected)}</p>
            {onlineCount > 0 && <p className="mt-1 text-xs text-subtle">এর মধ্যে অনলাইনে {toBn(onlineCount)}টি অনুদান</p>}
          </div>
          <div className="rounded-3xl border border-line/10 bg-surface p-6 shadow-sm">
            <p className="text-sm text-muted">এ পর্যন্ত মোট ব্যয়</p>
            <p className="mt-1 text-3xl font-bold text-ink">{taka(spent)}</p>
          </div>
          <div className={`rounded-3xl border p-6 shadow-sm ${deficit < 0 ? 'border-red-200 bg-red-50 dark:border-red-500/20 dark:bg-red-500/10' : 'border-brand-200 bg-brand-50 dark:border-brand-800 dark:bg-brand-900/20'}`}>
            <p className={`text-sm ${deficit < 0 ? 'text-red-700 dark:text-red-300' : 'text-brand-700 dark:text-brand-300'}`}>{deficit < 0 ? 'বর্তমান তহবিল ঘাটতি' : 'বর্তমান তহবিল উদ্বৃত্ত'}</p>
            <p className={`mt-1 text-3xl font-bold ${deficit < 0 ? 'text-red-600 dark:text-red-400' : 'text-brand-700 dark:text-brand-300'}`}>{taka(deficit)}</p>
          </div>
        </div>

        <div className="grid gap-6 lg:grid-cols-2">
          <section className="rounded-3xl border border-line/10 bg-surface p-6 shadow-sm sm:p-8">
            <h2 className="text-2xl font-bold text-ink">খাতভিত্তিক ব্যয়ের বিবরণ (মোট {taka(spent)})</h2>
            <ul className="mt-6 space-y-5">
              {expenses.map((e) => (
                <li key={e.label}>
                  <div className="flex justify-between gap-4">
                    <span className="font-semibold text-ink">{e.label}</span>
                    <span className="shrink-0 font-semibold text-body">{taka(e.amount)}</span>
                  </div>
                  <div className="mt-2 h-2.5 overflow-hidden rounded-full bg-canvas-2">
                    <div className="h-full rounded-full bg-brand-700" style={{ width: `${(e.amount / max) * 90}%` }} />
                  </div>
                </li>
              ))}
            </ul>
          </section>

          <section id="donate" className="scroll-mt-24 rounded-3xl border border-line/10 bg-surface p-6 shadow-sm sm:p-8">
            <h2 className="text-2xl font-bold text-ink">সহযোগিতা পাঠানোর মাধ্যম</h2>
            <p className="mb-6 mt-3 text-muted">আমাদের বিজ্ঞাপনমুক্ত দ্বীনি কার্যক্রম সচল রাখতে এবং ঘাটতি পূরণে আপনার সামর্থ্য অনুযায়ী সদকায়ে জারিয়ায় অংশ নিন:</p>
            {online.enabled && (
              <Link href="/donate" className="mb-4 flex items-center justify-center rounded-2xl bg-amber-400 py-3.5 font-bold text-brand-900 transition hover:bg-amber-300">
                অনলাইনে অনুদান দিন (কার্ড / মোবাইল ব্যাংকিং) →
              </Link>
            )}
            <PaymentMethods methods={methods} />
            <p className="mt-4 text-xs text-subtle">অনুদান পাঠানোর পর ট্রানজেকশন আইডিসহ যোগাযোগ পেজে জানালে হিসাবে যুক্ত করা হবে।</p>
          </section>
        </div>
      </Container>
    </>
  );
}
