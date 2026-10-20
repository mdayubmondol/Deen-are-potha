import { toBn } from '@/lib/bn';

// Number inside an eight-point star, like the app
export default function AyahNumber({ value, bangla = false, size = 44 }) {
  return (
    <span className="relative inline-flex shrink-0 items-center justify-center text-brand-700 dark:text-brand-300" style={{ width: size, height: size }}>
      <svg viewBox="0 0 48 48" className="absolute inset-0 h-full w-full" aria-hidden>
        <g fill="none" stroke="currentColor" strokeWidth="1.6">
          <rect x="10" y="10" width="28" height="28" rx="3" />
          <rect x="10" y="10" width="28" height="28" rx="3" transform="rotate(45 24 24)" />
        </g>
      </svg>
      <span className="relative text-sm font-semibold">{bangla ? toBn(value) : value}</span>
    </span>
  );
}
