// Funds (তহবিল) a donor can choose. The id is saved on each Donation; edit labels freely,
// but keep ids stable so old donations still match.
export const DONATION_FUNDS = [
  { id: 'general', label: 'সাধারণ তহবিল' },
  { id: 'sadaqah-jariyah', label: 'সদকায়ে জারিয়া (দাওয়াহ ও দ্বীনি সেবা)' },
  { id: 'quran-hadith', label: 'কুরআন-হাদীস সেবা' },
  { id: 'app-server', label: 'অ্যাপ, ওয়েবসাইট ও সার্ভার' },
];

export const DEFAULT_FUND = DONATION_FUNDS[0].id;
export const findFund = (id) => DONATION_FUNDS.find((f) => f.id === id);
