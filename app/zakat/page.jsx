import Container from '@/components/ui/Container';
import PageHero from '@/components/deen/PageHero';
import { ZakatCards } from '@/components/deen/ContentCards';
import { NISAB_GOLD_BHORI, NISAB_SILVER_BHORI } from '@/data/zakat';
import { toBn } from '@/lib/bn';

export const metadata = {
  title: 'যাকাত',
  description: 'যাকাত গাইড, টাকায় যাকাত ক্যালকুলেটর এবং ফিতরা ও উশরের নিয়ম — বাংলাদেশের জন্য।',
};

const FACTS = [
  ['২.৫%', 'যাকাতের হার'],
  [`${toBn(NISAB_GOLD_BHORI)} ভরি`, 'স্বর্ণের নিসাব'],
  [`${toBn(NISAB_SILVER_BHORI)} ভরি`, 'রুপার নিসাব'],
  ['১ বছর', 'হিজরি বছর পূর্ণ হতে হবে'],
];

export default function ZakatPage() {
  return (
    <>
      <PageHero title="যাকাত" subtitle="“তোমরা নামাজ কায়েম করো এবং যাকাত আদায় করো।” — সূরা বাকারা, আয়াত ৪৩" />
      <Container className="max-w-6xl space-y-10 py-10">
        <ul className="grid grid-cols-2 gap-4 md:grid-cols-4">
          {FACTS.map(([value, label]) => (
            <li key={label} className="card-soft p-5 text-center">
              <p className="text-2xl font-bold text-brand-700 dark:text-brand-300">{value}</p>
              <p className="mt-1 text-sm text-muted">{label}</p>
            </li>
          ))}
        </ul>
        <section className="rounded-[2rem] bg-gradient-to-br from-leaf/80 to-brand-500 px-4 py-8 sm:px-8">
          <h2 className="mb-6 text-center text-2xl font-bold text-brand-900 sm:text-3xl">আপনার যাকাত বদলে দিতে পারে অনেক জীবন</h2>
          <ZakatCards />
        </section>
      </Container>
    </>
  );
}
