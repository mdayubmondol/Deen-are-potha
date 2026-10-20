'use client';
import { useEffect } from 'react';
import { HiX } from 'react-icons/hi';
import { cn } from '@/lib/utils';

// Centered dialog with a dimmed backdrop. Closes on Escape / backdrop click.
export default function Modal({ title, onClose, children, className }) {
  useEffect(() => {
    const onKey = (e) => e.key === 'Escape' && onClose();
    document.addEventListener('keydown', onKey);
    const prev = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    return () => {
      document.removeEventListener('keydown', onKey);
      document.body.style.overflow = prev;
    };
  }, [onClose]);

  return (
    <div className="fixed inset-0 z-[60] flex items-center justify-center bg-black/60 p-4" onClick={onClose}>
      <div
        role="dialog"
        aria-modal="true"
        aria-label={title}
        onClick={(e) => e.stopPropagation()}
        className={cn(
          'relative max-h-[90dvh] w-full max-w-md overflow-y-auto rounded-3xl bg-gradient-to-br from-brand-50 to-white p-6 shadow-2xl dark:from-surface-2 dark:to-surface',
          className
        )}
      >
        <button
          type="button"
          onClick={onClose}
          aria-label="বন্ধ করুন"
          className="absolute right-4 top-4 flex h-9 w-9 items-center justify-center rounded-full text-muted hover:bg-line/10"
        >
          <HiX size={22} />
        </button>
        {children}
      </div>
    </div>
  );
}
