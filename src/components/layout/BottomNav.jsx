'use client';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { bottomNav } from '@/config/navigation';
import { cn } from '@/lib/utils';
import FeatureIcon from '@/components/deen/FeatureIcon';

// Phone-only tab bar fixed to the bottom, like the mobile app
export default function BottomNav() {
  const pathname = usePathname() || '/';
  return (
    <nav
      aria-label="Bottom"
      className="fixed inset-x-0 bottom-0 z-40 border-t border-line/10 bg-canvas/95 pb-[env(safe-area-inset-bottom)] backdrop-blur-md lg:hidden"
    >
      <ul className="mx-auto grid max-w-lg grid-cols-5">
        {bottomNav.map((item) => {
          const active = item.href === '/' ? pathname === '/' : pathname.startsWith(item.href);
          return (
            <li key={item.href}>
              <Link
                href={item.href}
                aria-current={active ? 'page' : undefined}
                className={cn('flex flex-col items-center gap-1 py-2 text-xs', active ? 'font-bold text-brand-700 dark:text-brand-300' : 'text-brand-600/70 dark:text-brand-300/60')}
              >
                <FeatureIcon name={item.icon} size={22} />
                {item.label}
              </Link>
            </li>
          );
        })}
      </ul>
    </nav>
  );
}
