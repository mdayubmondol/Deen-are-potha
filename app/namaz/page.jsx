import Link from 'next/link';
import Container from '@/components/ui/Container';
import PageHero from '@/components/deen/PageHero';
import NamazOverview, { NamazHeroInfo } from '@/components/deen/NamazOverview';
import MonthlyTimetable from '@/components/deen/MonthlyTimetable';
import SectionTitle from '@/components/deen/SectionTitle';

export const metadata = {
  title: 'নামাজের সময়সূচী',
  description: 'আপনার লোকেশন অনুযায়ী ৫ ওয়াক্ত নামাজের শুরু-শেষ সময়, রাকাত, নিষিদ্ধ সময়, নফল নামাজের ওয়াক্ত ও মাসিক সময়সূচী।',
};

export default function NamazPage() {
  return (
    <>
      <PageHero title="নামাজের সময়সূচী" subtitle="পূর্ণাঙ্গ নামাজের ওয়াক্ত, রাকাত, নিষিদ্ধ সময় ও আবহাওয়া — আপনার লোকেশন অনুযায়ী লাইভ।">
        <NamazHeroInfo />
      </PageHero>
      <Container className="max-w-6xl space-y-12 py-8">
        <NamazOverview />
        <section>
          <SectionTitle icon="namaz" title="মাসিক সময়সূচী" />
          <MonthlyTimetable />
          <p className="mt-3 text-sm text-subtle">
            হিসাব পদ্ধতি: ইউনিভার্সিটি অব ইসলামিক সায়েন্সেস, করাচি (বাংলাদেশে প্রচলিত)। নিজ এলাকার মসজিদের জামাতের সময়ের সাথে মিলিয়ে নিন।{' '}
            <Link href="/progress" className="font-semibold text-brand-700 hover:underline dark:text-brand-300">আজকের নামাজ চেকলিস্ট →</Link>
          </p>
        </section>
      </Container>
    </>
  );
}
