import Link from 'next/link';
import Container from '@/components/ui/Container';
import PageHero from '@/components/deen/PageHero';
import ZakatCalculator from '@/components/deen/ZakatCalculator';

export const metadata = {
  title: 'যাকাত ক্যালকুলেটর',
  description: 'বাংলাদেশি টাকায় যাকাত হিসাব করুন — স্বর্ণ-রুপার ভরি দর, নগদ, সঞ্চয়পত্র, ব্যবসা ও দেনা দিয়ে।',
};

export default function ZakatCalculatorPage() {
  return (
    <>
      <PageHero title="যাকাত ক্যালকুলেটর" subtitle="এক হিজরি বছর ধরে আপনার মালিকানায় থাকা সম্পদের হিসাব দিন — যাকাতের পরিমাণ টাকায় দেখুন।">
        <Link href="/zakat/guide" className="mt-5 inline-block rounded-full bg-white/15 px-5 py-2 font-semibold text-white hover:bg-white/25">যাকাতের নিয়ম জানুন →</Link>
      </PageHero>
      <Container className="max-w-6xl py-8">
        <ZakatCalculator />
      </Container>
    </>
  );
}
