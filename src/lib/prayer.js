// Prayer times from the Aladhan API (method=1: University of Islamic Sciences, Karachi)
const ALADHAN = 'https://api.aladhan.com/v1';

export const PRAYERS = [
  { key: 'Fajr', label: 'ফজর' },
  { key: 'Dhuhr', label: 'যোহর' },
  { key: 'Asr', label: 'আসর' },
  { key: 'Maghrib', label: 'মাগরিব' },
  { key: 'Isha', label: 'ইশা' },
];

const byCoords = (location) => location.source !== 'city' && location.lat != null && location.lng != null;

// City presets use timingsByCity; GPS / searched places use their coordinates
export function timingsUrl(location, date = new Date()) {
  if (byCoords(location)) {
    const timestamp = Math.floor(date.getTime() / 1000);
    return `${ALADHAN}/timings/${timestamp}?latitude=${location.lat}&longitude=${location.lng}&method=1`;
  }
  const dd = `${String(date.getDate()).padStart(2, '0')}-${String(date.getMonth() + 1).padStart(2, '0')}-${date.getFullYear()}`;
  return `${ALADHAN}/timingsByCity/${dd}?city=${encodeURIComponent(location.city)}&country=${encodeURIComponent(location.country)}&method=1`;
}

export function calendarUrl(location, year, month) {
  if (byCoords(location)) {
    return `${ALADHAN}/calendar/${year}/${month}?latitude=${location.lat}&longitude=${location.lng}&method=1`;
  }
  return `${ALADHAN}/calendarByCity/${year}/${month}?city=${encodeURIComponent(location.city)}&country=${encodeURIComponent(location.country)}&method=1`;
}

const toMinutes = (hhmm) => {
  const [h, m] = hhmm.slice(0, 5).split(':').map(Number);
  return h * 60 + m;
};

// The prayer whose time it is now, the next one, and minutes until the next
export function currentAndNext(timings, now = new Date()) {
  const minutes = now.getHours() * 60 + now.getMinutes();
  const list = PRAYERS.map((p) => ({ ...p, time: timings[p.key], minutes: toMinutes(timings[p.key]) }));
  let index = -1;
  list.forEach((p, i) => {
    if (minutes >= p.minutes) index = i;
  });
  // Before Fajr it is still last night's Isha
  const current = index === -1 ? list[4] : list[index];
  const next = list[(index + 1) % list.length];
  let remaining = next.minutes - minutes;
  if (remaining <= 0) remaining += 24 * 60;
  return { current, next, remaining };
}

// ---------- waqt windows (Hanafi, as commonly used in Bangladesh) ----------
const DAY = 24 * 60;
const at = (timings, key) => toMinutes(timings[key]);

// Each fard waqt with its start and end (minutes from midnight; Isha ends at the next Fajr)
export function waqtWindows(timings) {
  return [
    { key: 'Fajr', label: 'ফজর', start: at(timings, 'Fajr'), end: at(timings, 'Sunrise'), rakat: '২ সুন্নাত • ২ ফরজ' },
    { key: 'Dhuhr', label: 'যোহর', start: at(timings, 'Dhuhr'), end: at(timings, 'Asr'), rakat: '৪ সুন্নাত • ৪ ফরজ • ২ সুন্নাত • ২ নফল' },
    { key: 'Asr', label: 'আসর', start: at(timings, 'Asr'), end: at(timings, 'Maghrib'), rakat: '৪ সুন্নাত (গাইরে মুয়াক্কাদা) • ৪ ফরজ' },
    { key: 'Maghrib', label: 'মাগরিব', start: at(timings, 'Maghrib'), end: at(timings, 'Isha'), rakat: '৩ ফরজ • ২ সুন্নাত • ২ নফল' },
    { key: 'Isha', label: 'ইশা', start: at(timings, 'Isha'), end: at(timings, 'Fajr') + DAY, rakat: '৪ ফরজ • ২ সুন্নাত • ৩ বিতর' },
  ];
}

// Times when no salah should be started, and the best times for nafl prayers
export function specialTimes(timings) {
  const sunrise = at(timings, 'Sunrise');
  const dhuhr = at(timings, 'Dhuhr');
  const maghrib = at(timings, 'Maghrib');
  return {
    forbidden: [
      { label: 'সূর্যোদয়ের সময় (১৫ মিনিট)', start: sunrise, end: sunrise + 15 },
      { label: 'দ্বিপ্রহর বা জাওয়াল', start: dhuhr - 10, end: dhuhr },
      { label: 'সূর্যাস্তের পূর্ব মুহূর্ত', start: maghrib - 15, end: maghrib },
    ],
    nafl: [
      { label: 'ইশরাক ও চাশত (সালাতুদ দুহা)', start: sunrise + 15, end: dhuhr - 15 },
      { label: 'সালাতুল আউয়াবীন (মাগরিবের পর)', start: maghrib + 15, end: at(timings, 'Isha') },
      { label: 'তাহাজ্জুদ (রাতের শেষ তৃতীয়াংশ)', start: at(timings, 'Lastthird'), end: at(timings, 'Fajr') - 5 },
    ],
  };
}

// Where we are right now: the running waqt (or a gap like ishraq), its progress and the next fard prayer.
// `seconds` precision for the live countdown.
export function waqtStatus(timings, now = new Date()) {
  const windows = waqtWindows(timings);
  let minute = now.getHours() * 60 + now.getMinutes() + now.getSeconds() / 60;
  // After midnight but before Fajr we are still inside last night's Isha
  if (minute < windows[0].start) minute += DAY;
  const current = windows.find((w) => minute >= w.start && minute < w.end);
  let gap = null;
  if (!current) {
    // Between sunrise and Dhuhr there is no fard salah
    gap = { key: 'Duha', label: 'ইশরাক ও চাশতের সময়', start: windows[0].end, end: windows[1].start };
  }
  const span = current || gap;
  const progress = Math.min(1, Math.max(0, (minute - span.start) / (span.end - span.start)));
  const nextIndex = current ? (windows.indexOf(current) + 1) % windows.length : 1;
  const next = windows[nextIndex];
  let untilNext = next.start - (minute % DAY);
  if (untilNext <= 0) untilNext += DAY;
  return { current, gap, span, progress, next, secondsToNext: Math.round(untilNext * 60), windows };
}
