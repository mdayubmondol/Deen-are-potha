import Container from '@/components/ui/Container';
import PageHero from '@/components/deen/PageHero';
import TasbihCounter from '@/components/deen/TasbihCounter';

export const metadata = { title: 'তাসবিহ', description: 'ডিজিটাল তাসবিহ — সুবহানাল্লাহ, আলহামদুলিল্লাহ, আল্লাহু আকবার গণনা করুন।' };

export default function TasbihPage() {
  return (
    <>
      <PageHero title="তাসবিহ" subtitle="প্রতি নামাজের পর ৩৩ বার সুবহানাল্লাহ, ৩৩ বার আলহামদুলিল্লাহ ও ৩৪ বার আল্লাহু আকবার পড়া সুন্নত (সহিহ মুসলিম: ৫৯৬)।" />
      <Container className="max-w-6xl py-8">
        <TasbihCounter />
      </Container>
    </>
  );
}
