'use client';
import { useEffect, useState } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { HiMenu, HiX } from 'react-icons/hi';
import { mainNav } from '@/config/navigation';
import { cn } from '@/lib/utils';
import Container from '@/components/ui/Container';
import Logo from './Logo';
import ThemeToggle from './ThemeToggle';
import DonateButton from '@/components/deen/DonateButton';
import AccountMenu from './AccountMenu';

function isActive(pathname, href) {
  return href === '/' ? pathname === '/' : pathname.startsWith(href);
}

// Sticky site header. Desktop (lg+): inline links + theme + donate. Smaller: full-screen menu
// (the main sections are also in the bottom tab bar on phones).
export default function Navbar() {
  const pathname = usePathname() || '/';
  // The menu remembers the page it was opened on, so navigating closes it
  const [openOn, setOpenOn] = useState(null);
  const open = openOn === pathname;
  const setOpen = (value) => setOpenOn(value ? pathname : null);

  // Lock page scroll while the menu is open
  useEffect(() => {
    document.body.style.overflow = open ? 'hidden' : '';
    return () => {
      document.body.style.overflow = '';
    };
  }, [open]);

  return (
    <header className="sticky top-0 z-40 border-b border-line/10 bg-canvas/90 backdrop-blur-md">
      <Container className="flex h-16 max-w-7xl items-center justify-between gap-4">
        <Logo />

        <nav className="hidden items-center gap-0.5 lg:flex" aria-label="Main">
          {mainNav.map((link) => (
            <Link
              key={link.href}
              href={link.href}
              aria-current={isActive(pathname, link.href) ? 'page' : undefined}
              className={cn(
                'rounded-full px-3 py-2 text-[15px] font-semibold transition-colors',
                isActive(pathname, link.href) ? 'bg-brand-50 text-brand-700 dark:bg-brand-500/15 dark:text-brand-300' : 'text-body hover:text-brand-700'
              )}
            >
              {link.label}
            </Link>
          ))}
        </nav>

        <div className="flex items-center gap-2">
          <ThemeToggle className="hidden sm:flex" />
          <DonateButton className="hidden xl:inline-flex" />
          <AccountMenu className="hidden sm:flex" />
          <button
            type="button"
            className="flex h-10 w-10 items-center justify-center rounded-lg text-body hover:bg-line/5 lg:hidden"
            onClick={() => setOpen(!open)}
            aria-label={open ? 'মেনু বন্ধ করুন' : 'মেনু খুলুন'}
            aria-expanded={open}
            aria-controls="mobile-menu"
          >
            {open ? <HiX size={24} /> : <HiMenu size={24} />}
          </button>
        </div>
      </Container>

      {open && (
        <div id="mobile-menu" className="fixed inset-x-0 top-16 z-40 h-[calc(100dvh-4rem)] overflow-y-auto bg-canvas lg:hidden">
          <Container className="flex flex-col gap-1 py-4">
            <nav className="flex flex-col" aria-label="Mobile">
              {mainNav.map((link) => (
                <Link
                  key={link.href}
                  href={link.href}
                  aria-current={isActive(pathname, link.href) ? 'page' : undefined}
                  className={cn(
                    'rounded-lg px-4 py-3.5 text-base font-medium transition-colors',
                    isActive(pathname, link.href) ? 'bg-brand-500/10 text-brand-600 dark:text-brand-400' : 'text-body hover:bg-line/5'
                  )}
                >
                  {link.label}
                </Link>
              ))}
            </nav>
            <AccountMenu variant="row" className="mt-3 sm:hidden" />
            <ThemeToggle variant="row" className="mt-3" />
            <DonateButton className="mt-3 w-full" />
          </Container>
        </div>
      )}
    </header>
  );
}
