// AlQuran Cloud API (server side, cached — the Quran text never changes)
import { toBanglaUccharon } from './bn-transliterate';
const BASE = 'https://api.alquran.cloud/v1';
const DAY = 24 * 60 * 60;

async function get(path) {
  const res = await fetch(`${BASE}${path}`, { next: { revalidate: 30 * DAY } });
  if (!res.ok) throw new Error(`AlQuran Cloud ${res.status}`);
  return (await res.json()).data;
}

// 114 surahs: { number, name, englishName, numberOfAyahs, revelationType }
export async function getSurahList() {
  try {
    return await get('/surah');
  } catch {
    return [];
  }
}

// Arabic + Bangla (Muhiuddin Khan) + Bangla uccharon (from the Latin transliteration) side by side
export async function getSurah(number) {
  const [arabic, bangla, latin] = await get(`/surah/${number}/editions/quran-simple,bn.bengali,en.transliteration`);
  return {
    ...arabic,
    ayahs: arabic.ayahs.map((a, i) => ({
      number: a.number, // global ayah number (1–6236), used for audio
      numberInSurah: a.numberInSurah,
      arabic: a.text.replace(/^﻿/, ''),
      bangla: bangla.ayahs[i]?.text || '',
      uccharon: toBanglaUccharon(latin?.ayahs[i]?.text),
      sajda: Boolean(a.sajda),
    })),
  };
}

// A para (juz): ayahs grouped by surah
export async function getJuz(number) {
  const [arabic, bangla, latin] = await Promise.all([get(`/juz/${number}/quran-simple`), get(`/juz/${number}/bn.bengali`), get(`/juz/${number}/en.transliteration`).catch(() => null)]);
  return arabic.ayahs.map((a, i) => ({
    number: a.number,
    numberInSurah: a.numberInSurah,
    surah: a.surah.number,
    surahName: a.surah.name,
    arabic: a.text.replace(/^﻿/, ''),
    bangla: bangla.ayahs[i]?.text || '',
    uccharon: toBanglaUccharon(latin?.ayahs[i]?.text),
    sajda: Boolean(a.sajda),
  }));
}
