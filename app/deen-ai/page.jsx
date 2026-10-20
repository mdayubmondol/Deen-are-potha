import { Suspense } from 'react';
import Container from '@/components/ui/Container';
import PageHero from '@/components/deen/PageHero';
import DeenChat from '@/components/deen/DeenChat';

export const metadata = { title: 'দ্বীন AI', description: 'কুরআন ও সহিহ সুন্নাহর আলোকে আপনার ইসলামিক প্রশ্নের তাৎক্ষণিক উত্তর।' };

export default function DeenAiPage() {
  return (
    <>
      <PageHero title="দ্বীন AI" subtitle="কুরআন ও সহিহ সুন্নাহর আলোকে আপনার প্রশ্নের উত্তর।" />
      <Container className="max-w-3xl py-8">
        {/* DeenChat reads ?q= (useSearchParams needs a Suspense boundary) */}
        <Suspense fallback={null}>
          <DeenChat />
        </Suspense>
        <p className="mt-4 text-sm text-subtle">
          AI ভুল করতে পারে। গুরুত্বপূর্ণ মাসআলা ও ব্যক্তিগত বিষয়ে বিশ্বস্ত আলেম বা মুফতির পরামর্শ নিন এবং রেফারেন্স যাচাই করে নিন। আপনার প্রশ্ন ও উত্তর মান উন্নয়নের জন্য আপনার অ্যাকাউন্টে সংরক্ষিত থাকে।
        </p>
      </Container>
    </>
  );
}
