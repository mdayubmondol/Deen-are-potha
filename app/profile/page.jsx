import Container from '@/components/ui/Container';
import PageHero from '@/components/deen/PageHero';
import ProfileView from '@/components/deen/ProfileView';

export const metadata = { title: 'আমার প্রোফাইল', robots: { index: false, follow: false } };

export default function ProfilePage() {
  return (
    <>
      <PageHero title="আমার প্রোফাইল" subtitle="আপনার নাম, মোবাইল নম্বর, ছবি ও পাসওয়ার্ড পরিচালনা করুন।" />
      <Container className="py-8">
        <ProfileView />
      </Container>
    </>
  );
}
