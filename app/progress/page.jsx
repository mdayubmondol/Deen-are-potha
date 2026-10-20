import Container from '@/components/ui/Container';
import PageHero from '@/components/deen/PageHero';
import DailyGoalCard from '@/components/deen/DailyGoalCard';
import ProgressTracker from '@/components/deen/ProgressTracker';

export const metadata = { title: 'দৈনিক অগ্রগতি', description: 'আজকের নামাজ ও নেক আমলের চেকলিস্ট।' };

export default function ProgressPage() {
  return (
    <>
      <PageHero title="দৈনিক অগ্রগতি" subtitle="প্রতিদিনের নামাজ ও আমল টিক দিন। তথ্য শুধু আপনার এই ব্রাউজারে সংরক্ষিত থাকে।" />
      <Container className="max-w-4xl space-y-10 py-8">
        <DailyGoalCard />
        <ProgressTracker />
      </Container>
    </>
  );
}
