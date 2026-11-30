import Link from 'next/link';
import { FaArrowRight } from 'react-icons/fa';
import HomeHero from '@/components/deen/HomeHero';
import AppSocialSection from '@/components/deen/AppSocialSection';
import QuickDonateBar from '@/components/deen/QuickDonateBar';
import RegularDonationPopup from '@/components/deen/RegularDonationPopup';
import Reveal from '@/components/deen/Reveal';
import SectionHeading from '@/components/deen/SectionHeading';
import { BlogCard } from '@/components/deen/ContentCards';
import { DeenAiSection, DonationSection, FeaturesSection, InspirationSection, ProgressZakatSection, SoulSection } from '@/components/deen/HomeSections';
import { DUAS } from '@/data/duas';
import { DAILY_HADITHS } from '@/data/hadiths';
import { ALLAH_NAMES } from '@/data/allah-names';
import { QUIZ } from '@/data/quiz';
import { pickForToday } from '@/lib/today';
import { listPublishedBlogs } from '@/server/services/blog.service';
import { getPublicDonationInfo } from '@/server/services/donation.service';

export default async function HomePage() {
  const [blogs, donation] = await Promise.all([listPublishedBlogs({ limit: 3 }), getPublicDonationInfo()]);

  return (
    <div className="overflow-x-clip bg-canvas">
      <HomeHero />
      {/* Quick donation bar, pulled up over the bottom edge of the hero */}
      <QuickDonateBar className="-mt-6 sm:-mt-10" />
      <FeaturesSection />
      <RegularDonationPopup />
      <InspirationSection hadith={pickForToday(DAILY_HADITHS)} dua={pickForToday(DUAS)} name={pickForToday(ALLAH_NAMES)} />
      <DeenAiSection />
      <SoulSection quizTotal={QUIZ.length} />
      <ProgressZakatSection />

      {blogs.items.length > 0 && (
        <section className="pt-16 md:pt-24">
          <div className="container max-w-6xl">
            <SectionHeading center title="ব্লগসমূহ" />
            <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
              {blogs.items.map((post, i) => (
                <Reveal key={post._id} delay={i * 100} className="h-full">
                  <BlogCard post={post} />
                </Reveal>
              ))}
            </div>
            <div className="mt-10 text-center">
              <Link href="/blog" className="inline-flex items-center gap-2 rounded-full border border-brand-600 px-6 py-2.5 font-semibold text-brand-700 transition hover:bg-brand-600 hover:text-white dark:text-brand-300">
                সব লেখা দেখুন <FaArrowRight aria-hidden />
              </Link>
            </div>
          </div>
        </section>
      )}

      <AppSocialSection />

      <DonationSection info={donation} />
    </div>
  );
}
