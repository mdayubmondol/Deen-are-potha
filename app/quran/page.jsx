import QuranHome from '@/components/deen/quran/QuranHome';
import { getSurahList } from '@/lib/quran-api';

export const metadata = {
  title: 'আল-কুরআন',
  description: '১১৪টি সূরা ও ৩০ পারা — আরবি পাঠ, বাংলা অনুবাদ ও তিলাওয়াত অডিওসহ।',
};

export default async function QuranPage() {
  const surahs = await getSurahList();
  return <QuranHome surahs={surahs.map(({ number, name, englishName, numberOfAyahs, revelationType }) => ({ number, name, englishName, numberOfAyahs, revelationType }))} />;
}
