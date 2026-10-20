import Container from '@/components/ui/Container';
import PageHero from '@/components/deen/PageHero';
import DuaList from '@/components/deen/DuaList';
import { DUAS } from '@/data/duas';
import { toBn } from '@/lib/bn';

export const metadata = {
  title: 'হিসনুল মুসলিম — মাসনুন দোয়া',
  description: 'হিসনুল মুসলিম — পূর্ণাঙ্গ মাসনুন দোয়া ও যিকির সম্ভার: আরবি, বাংলা উচ্চারণ, অর্থ, ফজিলত ও রেফারেন্সসহ।',
};

export default function DuaPage() {
  return (
    <>
      <PageHero
        title="হিসনুল মুসলিম — মাসনুন দোয়া"
        subtitle={`কুরআন ও সহীহ হাদীস থেকে সংকলিত ${toBn(DUAS.length)}টি দোয়া — আরবি পাঠ, বাংলা উচ্চারণ, অর্থ, ফজিলত ও রেফারেন্সসহ।`}
      />
      <Container className="max-w-4xl py-8">
        <DuaList duas={DUAS} />
        <p className="mt-10 text-sm text-subtle">বাংলা উচ্চারণ শুধু সহায়তার জন্য; সঠিক উচ্চারণের জন্য আরবি পাঠ শিখে নেওয়া উত্তম।</p>
      </Container>
    </>
  );
}
