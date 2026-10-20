import Container from '@/components/ui/Container';
import PageHero from '@/components/deen/PageHero';
import HadithBrowser from '@/components/deen/HadithBrowser';
import { HADITH_BOOKS } from '@/server/services/hadith.service';

export const metadata = {
  title: 'হাদিস',
  description: 'সহিহ বুখারী, সহিহ মুসলিম, তিরমিযী, আবু দাউদ, নাসাঈ ও ইবনে মাজাহ — বাংলা অনুবাদসহ হাদিস।',
};

export default function HadithPage() {
  return (
    <>
      <PageHero title="হাদিস সম্ভার" subtitle="কুতুবুস সিত্তাহ — ছয়টি প্রসিদ্ধ হাদিস গ্রন্থ, আরবি মূল পাঠ ও বাংলা অনুবাদসহ।" />
      <Container className="max-w-4xl py-8">
        <HadithBrowser books={HADITH_BOOKS.map(({ id, name, total }) => ({ id, name, total }))} />
      </Container>
    </>
  );
}
