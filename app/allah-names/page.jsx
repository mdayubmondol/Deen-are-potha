import Container from '@/components/ui/Container';
import PageHero from '@/components/deen/PageHero';
import { ALLAH_NAMES } from '@/data/allah-names';
import { toBn } from '@/lib/bn';

export const metadata = {
  title: "আল্লাহ'র ৯৯ নাম",
  description: 'আসমাউল হুসনা — আল্লাহ তাআলার ৯৯টি সুন্দর নাম, আরবি, বাংলা উচ্চারণ ও অর্থসহ।',
};

export default function AllahNamesPage() {
  return (
    <>
      <PageHero title="আল্লাহ'র ৯৯ নাম" subtitle="“আল্লাহর রয়েছে সুন্দর নামসমূহ; অতএব তোমরা সেসব নামে তাঁকে ডাকো।” — সূরা আ‘রাফ, আয়াত ১৮০" />
      <Container className="max-w-6xl py-8">
        <ul className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {ALLAH_NAMES.map((n) => (
            <li key={n.number} className="relative rounded-3xl bg-gradient-to-br from-brand-50 to-brand-100 p-5 text-center dark:from-brand-900/40 dark:to-brand-800/30">
              <span className="absolute left-4 top-4 flex h-8 w-8 items-center justify-center rounded-full bg-brand-600 text-sm font-bold text-white">{toBn(n.number)}</span>
              <p className="arabic text-3xl text-brand-700 dark:text-brand-300">{n.arabic}</p>
              <p className="mt-1 text-xl font-bold text-ink">{n.name}</p>
              <p className="mt-1 text-muted">{n.meaning}</p>
            </li>
          ))}
        </ul>
      </Container>
    </>
  );
}
