import Link from 'next/link';
import { features } from '@/config/navigation';
import FeatureIcon from './FeatureIcon';

// Round icon buttons (home shows the first 7 + "সব ফিচার"; /features shows all)
export default function FeatureGrid({ limit }) {
  const items = limit ? [...features.slice(0, limit - 1), { label: 'সব ফিচার', href: '/features', icon: 'all' }] : features;
  return (
    <ul className="grid grid-cols-4 gap-x-3 gap-y-6 sm:grid-cols-4 md:grid-cols-8">
      {items.map((f) => (
        <li key={f.href}>
          <Link href={f.href} className="group flex flex-col items-center gap-2 text-center">
            <span className="flex h-16 w-16 items-center justify-center rounded-full bg-brand-100 text-3xl text-brand-600 transition group-hover:scale-105 group-hover:bg-brand-200 sm:h-20 sm:w-20 dark:bg-brand-900/50 dark:text-brand-300">
              <FeatureIcon name={f.icon} />
            </span>
            <span className="text-sm font-semibold text-ink sm:text-base">{f.label}</span>
          </Link>
        </li>
      ))}
    </ul>
  );
}
