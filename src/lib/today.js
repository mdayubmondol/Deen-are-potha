// "Today" in Bangladesh time, so server-rendered daily content (dua, name, hadith of the day)
// is the same for every visitor and changes at midnight in Dhaka.
import { dayOfYear } from './bn';

export function dhakaToday() {
  const [y, m, d] = new Intl.DateTimeFormat('en-CA', { timeZone: 'Asia/Dhaka' }).format(new Date()).split('-').map(Number);
  return new Date(y, m - 1, d, 12);
}

export const dhakaDayOfYear = () => dayOfYear(dhakaToday());

// Rotating pick from a list
export const pickForToday = (list, offset = 0) => list[(dhakaDayOfYear() + offset) % list.length];
