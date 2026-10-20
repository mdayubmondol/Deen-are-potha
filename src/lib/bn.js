// Bangla number/date helpers (Gregorian, Bangla "বঙ্গাব্দ" and Hijri)
const BN_DIGITS = '০১২৩৪৫৬৭৮৯';

export function toBn(value) {
  return String(value ?? '').replace(/\d/g, (d) => BN_DIGITS[d]);
}

const GREGORIAN_MONTHS = ['জানুয়ারি', 'ফেব্রুয়ারি', 'মার্চ', 'এপ্রিল', 'মে', 'জুন', 'জুলাই', 'আগস্ট', 'সেপ্টেম্বর', 'অক্টোবর', 'নভেম্বর', 'ডিসেম্বর'];
const WEEKDAYS = ['রবিবার', 'সোমবার', 'মঙ্গলবার', 'বুধবার', 'বৃহস্পতিবার', 'শুক্রবার', 'শনিবার'];
const BANGLA_MONTHS = ['বৈশাখ', 'জ্যৈষ্ঠ', 'আষাঢ়', 'শ্রাবণ', 'ভাদ্র', 'আশ্বিন', 'কার্তিক', 'অগ্রহায়ণ', 'পৌষ', 'মাঘ', 'ফাল্গুন', 'চৈত্র'];
export const HIJRI_MONTHS = ['মুহাররম', 'সফর', 'রবিউল আউয়াল', 'রবিউস সানি', 'জমাদিউল আউয়াল', 'জমাদিউস সানি', 'রজব', 'শাবান', 'রমজান', 'শাওয়াল', 'জিলকদ', 'জিলহজ'];

// "মঙ্গলবার, ১৩ অক্টোবর, ২০২৬"
export function formatGregorianBn(date = new Date()) {
  return `${WEEKDAYS[date.getDay()]}, ${toBn(date.getDate())} ${GREGORIAN_MONTHS[date.getMonth()]}, ${toBn(date.getFullYear())}`;
}

const isLeap = (y) => (y % 4 === 0 && y % 100 !== 0) || y % 400 === 0;

// Revised Bangladesh calendar (2019): 1 Boishakh = 14 April; first six months have 31 days,
// Falgun 29 (30 in a Gregorian leap year), the rest 30. Returns "২৮ আশ্বিন ১৪৩৩ বঙ্গাব্দ".
export function formatBanglaDate(date = new Date()) {
  const y = date.getFullYear();
  const today = Date.UTC(y, date.getMonth(), date.getDate());
  const startYear = today < Date.UTC(y, 3, 14) ? y - 1 : y;
  let day = Math.round((today - Date.UTC(startYear, 3, 14)) / 86400000);
  const lengths = [31, 31, 31, 31, 31, 31, 30, 30, 30, 30, isLeap(startYear + 1) ? 30 : 29, 30];
  let month = 0;
  while (day >= lengths[month]) {
    day -= lengths[month];
    month += 1;
  }
  return `${toBn(day + 1)} ${BANGLA_MONTHS[month]} ${toBn(startYear - 593)} বঙ্গাব্দ`;
}

// Aladhan `date.hijri` → "৮ জমাদিউল আউয়াল, ১৪৪৮ হিজরি"
export function formatHijriBn(hijri) {
  if (!hijri) return '';
  return `${toBn(Number(hijri.day))} ${HIJRI_MONTHS[hijri.month.number - 1]}, ${toBn(hijri.year)} হিজরি`;
}

// "17:29" (or "17:29 (+06)") → "05:29 PM"
export function to12h(hhmm) {
  if (!hhmm) return '--:--';
  const [h, m] = hhmm.slice(0, 5).split(':').map(Number);
  return `${String(h % 12 || 12).padStart(2, '0')}:${String(m).padStart(2, '0')} ${h >= 12 ? 'PM' : 'AM'}`;
}

// Day of the year — used to rotate "today's" dua / name / hadith
export function dayOfYear(date = new Date()) {
  return Math.floor((Date.UTC(date.getFullYear(), date.getMonth(), date.getDate()) - Date.UTC(date.getFullYear(), 0, 0)) / 86400000);
}

// Local date key "2026-10-19" for per-day storage
export function dateKey(date = new Date()) {
  return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}-${String(date.getDate()).padStart(2, '0')}`;
}

// "২ ঘণ্টা ১৫ মিনিট"
export function formatDuration(minutes) {
  const h = Math.floor(minutes / 60);
  const m = minutes % 60;
  return h ? `${toBn(h)} ঘণ্টা ${toBn(m)} মিনিট` : `${toBn(m)} মিনিট`;
}

// Minutes from midnight → "ভোর ৪:৪২" (with the part of the day) or "৪:৪২"
export function bnClock(minutes, withPeriod = true) {
  const m = ((Math.round(minutes) % 1440) + 1440) % 1440;
  const h = Math.floor(m / 60);
  const time = `${toBn(h % 12 || 12)}:${toBn(String(m % 60).padStart(2, '0'))}`;
  if (!withPeriod) return time;
  const period = h < 4 ? 'রাত' : h < 6 ? 'ভোর' : h < 12 ? 'সকাল' : h < 15 ? 'দুপুর' : h < 17 || (h === 17 && m % 60 < 30) ? 'বিকাল' : h < 19 ? 'সন্ধ্যা' : 'রাত';
  return `${period} ${time}`;
}

// Seconds → "৪ ঘণ্টা ৩৪ মি. ৩৫ সে."
export function formatCountdown(seconds) {
  const h = Math.floor(seconds / 3600);
  const m = Math.floor((seconds % 3600) / 60);
  const s = seconds % 60;
  return `${h ? `${toBn(h)} ঘণ্টা ` : ''}${toBn(m)} মি. ${toBn(s)} সে.`;
}
