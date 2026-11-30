'use client';
import { useEffect } from 'react';
import { createPortal } from 'react-dom';
import { HiX } from 'react-icons/hi';
import { cn } from '@/lib/utils';

// Centered dialog with a dimmed backdrop. Closes on Escape / backdrop click.
// Rendered into <body> through a portal: when it is opened from inside the header, the header's
// backdrop-blur would otherwise trap the "fixed" overlay inside the header and cut the dialog off.
// Modals only open after a click, so `document` always exists here.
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

  return createPortal(
    <div className="fixed inset-0 z-[60] flex items-center justify-center bg-black/60 p-4" onClick={onClose}>
      <div
        role="dialog"
        aria-modal="true"
        aria-label={title}
        onClick={(e) => e.stopPropagation()}
        className={cn(
          'relative max-h-[90dvh] w-full overflow-y-auto rounded-3xl bg-gradient-to-br from-brand-50 to-white p-6 shadow-2xl dark:from-surface-2 dark:to-surface',
          // Default width unless the caller passes its own max-w-*
          !/\bmax-w-/.test(className || '') && 'max-w-md',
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
    </div>,
    document.body
  );
}
