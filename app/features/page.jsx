import Container from '@/components/ui/Container';
import PageHero from '@/components/deen/PageHero';
import FeatureGrid from '@/components/deen/FeatureGrid';

export const metadata = { title: 'সব ফিচার', description: 'দীন এর পথে-র সকল ফিচার এক জায়গায়।' };

export default function FeaturesPage() {
  return (
    <>
      <PageHero title="সব ফিচার" subtitle="নামাজ, কুরআন, হাদিস, দোয়া, যাকাত — আপনার প্রয়োজনীয় সবকিছু এক জায়গায়।" />
      <Container className="max-w-5xl py-10">
        <FeatureGrid />
      </Container>
    </>
  );
}
