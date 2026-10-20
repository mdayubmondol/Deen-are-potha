import Link from 'next/link';
import Container from '@/components/ui/Container';
import PageHero from '@/components/deen/PageHero';
import { ZAKAT_GUIDE } from '@/data/zakat';

export const metadata = {
  title: 'যাকাত গাইড',
  description: 'বাংলাদেশের প্রেক্ষাপটে যাকাতের পূর্ণ নির্দেশিকা — নিসাব (ভরি হিসাবে), কোন সম্পদে যাকাত, কাকে দেবেন, ফিতরা ও উশর।',
};

export default function ZakatGuidePage() {
  return (
    <>
      <PageHero title="যাকাত গাইড" subtitle="নিসাব, হিসাব, প্রাপক, ফিতরা ও উশর — বাংলাদেশের প্রেক্ষাপটে সহজ ভাষায়।" />
      <Container className="grid max-w-6xl gap-10 py-10 lg:grid-cols-[240px_1fr]">
        <nav aria-label="সূচিপত্র" className="lg:sticky lg:top-24 lg:self-start">
          <p className="mb-2 font-bold text-ink">সূচিপত্র</p>
          <ol className="space-y-1 text-sm">
            {ZAKAT_GUIDE.map((s) => (
              <li key={s.id}>
                <a href={`#${s.id}`} className="block rounded-lg px-3 py-1.5 text-muted hover:bg-brand-500/10 hover:text-brand-700">{s.title}</a>
              </li>
            ))}
          </ol>
        </nav>
        <article className="max-w-3xl space-y-10">
          {ZAKAT_GUIDE.map((s) => (
            <section key={s.id} id={s.id} className="scroll-mt-24">
              <h2 className="text-2xl font-bold text-brand-800 dark:text-brand-300">{s.title}</h2>
              <div className="mt-3 space-y-3 text-lg leading-relaxed text-body">
                {s.body?.map((p, i) => <p key={i}>{p}</p>)}
                {s.list && (
                  <ul className="list-disc space-y-1.5 pl-6">
                    {s.list.map((item) => <li key={item}>{item}</li>)}
                  </ul>
                )}
                {s.after?.map((p, i) => <p key={`a${i}`}>{p}</p>)}
              </div>
            </section>
          ))}
          <div className="card-green p-6 text-center">
            <p className="text-xl font-bold text-white">আপনার যাকাত কত হবে?</p>
            <Link href="/zakat/calculator" className="mt-4 inline-block rounded-full bg-white px-6 py-2.5 font-semibold text-brand-800 hover:bg-brand-50">যাকাত ক্যালকুলেটর</Link>
          </div>
          <p className="text-sm text-subtle">এই নির্দেশিকা হানাফি মাযহাব অনুযায়ী সাধারণ ধারণা দেয়। ব্যক্তিগত বা জটিল বিষয়ে বিশ্বস্ত আলেম বা মুফতির পরামর্শ নিন।</p>
        </article>
      </Container>
    </>
  );
}
