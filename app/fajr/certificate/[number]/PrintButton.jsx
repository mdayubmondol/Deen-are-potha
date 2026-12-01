'use client';

export default function PrintButton() {
  return (
    <button type="button" onClick={() => window.print()} className="rounded-full bg-emerald-800 px-5 py-2 text-sm font-bold text-white hover:bg-emerald-700">
      প্রিন্ট / PDF সংরক্ষণ
    </button>
  );
}
