// Daily progress shared by the browser hook and the API: the checklist items and a validator.
import { PRAYERS } from './prayer';

export const CHECKLIST = [
  { key: 'quran', label: 'কুরআন তিলাওয়াত' },
  { key: 'morningAdhkar', label: 'সকালের যিকির' },
  { key: 'eveningAdhkar', label: 'সন্ধ্যার যিকির' },
  { key: 'tasbih', label: 'তাসবিহ পাঠ' },
  { key: 'hadith', label: 'একটি হাদিস পড়া' },
  { key: 'sadaqah', label: 'দান-সদকা' },
];

export const EMPTY_PROGRESS = { prayers: {}, checklist: {} };
export const DATE_RE = /^\d{4}-\d{2}-\d{2}$/;

// Keeps only known keys with `true` values: { prayers: { Fajr: true }, checklist: { quran: true } }
export function cleanProgress(value = {}) {
  const pick = (obj, keys) => Object.fromEntries(keys.filter((k) => obj?.[k] === true).map((k) => [k, true]));
  return {
    prayers: pick(value.prayers, PRAYERS.map((p) => p.key)),
    checklist: pick(value.checklist, CHECKLIST.map((c) => c.key)),
  };
}

// Union of two days (anything ticked in either stays ticked)
export function mergeProgress(a, b) {
  return cleanProgress({
    prayers: { ...a?.prayers, ...b?.prayers },
    checklist: { ...a?.checklist, ...b?.checklist },
  });
}
