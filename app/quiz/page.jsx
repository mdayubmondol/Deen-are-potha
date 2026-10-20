import Container from '@/components/ui/Container';
import PageHero from '@/components/deen/PageHero';
import QuizGame from '@/components/deen/QuizGame';

export const metadata = { title: 'ইসলামিক কুইজ', description: 'কুরআন, হাদীস, সীরাত ও সাহাবীদের জীবনী থেকে ১০টি র‍্যান্ডম প্রশ্নে নিজের ইসলামিক জ্ঞান যাচাই করুন।' };

export default function QuizPage() {
  return (
    <>
      <PageHero title="ইসলামিক কুইজ" subtitle="কুরআন, হাদীস, সীরাত ও সাহাবীদের জীবনী থেকে প্রশ্ন — উত্তর দিন, সার্টিফিকেট নিন, বন্ধুদের চ্যালেঞ্জ জানান।" />
      <Container className="py-8">
        <QuizGame />
      </Container>
    </>
  );
}
