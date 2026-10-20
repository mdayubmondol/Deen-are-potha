// "স্বচ্ছতার হিসাব" — donations received and money spent so far (taka). Update these numbers here.
export const TRANSPARENCY = {
  collected: 18955,
  expenses: [
    { label: 'অ্যান্ড্রয়েড অ্যাপ ও ওয়েবসাইট ডেভেলপমেন্ট', amount: 95000 },
    { label: 'ক্লাউড সার্ভার, ডাটাবেজ ও এপিআই হোস্টিং', amount: 45000 },
    { label: 'ইউআই/ইউএক্স ও ইসলামিক কন্টেন্ট ভেরিফিকেশন', amount: 38000 },
    { label: 'দাওয়াতি ক্যাম্পেইন ও আউটরিচ', amount: 32000 },
  ],
  // Mobile banking numbers for donations (all personal accounts)
  methods: [
    { label: 'বিকাশ (bKash Personal)', number: '01886588884' },
    { label: 'নগদ (Nagad Personal)', number: '01886588884' },
    { label: 'রকেট (Rocket Personal)', number: '01886588884' },
  ],
};

export const totalSpent = () => TRANSPARENCY.expenses.reduce((t, e) => t + e.amount, 0);
