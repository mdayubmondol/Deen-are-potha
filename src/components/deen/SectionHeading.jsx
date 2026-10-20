import { cn } from '@/lib/utils';
import Reveal from './Reveal';

// Eyebrow pill + title + short description, used to open every home page section
export default function SectionHeading({ eyebrow, title, description, center = false, light = false, className, children }) {
  return (
    <Reveal className={cn('mb-10 max-w-3xl', center && 'mx-auto text-center', className)}>
      {eyebrow && (
        <span
          className={cn(
            'inline-flex items-center gap-2 rounded-full px-3.5 py-1 text-sm font-semibold',
            light ? 'bg-white/10 text-amber-300 ring-1 ring-white/15' : 'bg-brand-50 text-brand-700 ring-1 ring-brand-100 dark:bg-brand-900/40 dark:text-brand-300 dark:ring-brand-800'
          )}
        >
          <span className={cn('h-1.5 w-1.5 rounded-full', light ? 'bg-amber-300' : 'bg-brand-500')} /> {eyebrow}
        </span>
      )}
      <h2 className={cn('mt-4 text-3xl font-bold leading-tight sm:text-4xl', light ? 'text-white' : 'text-ink')}>{title}</h2>
      {description && <p className={cn('mt-3 text-lg leading-relaxed', light ? 'text-white/75' : 'text-muted')}>{description}</p>}
      {children}
    </Reveal>
  );
}
