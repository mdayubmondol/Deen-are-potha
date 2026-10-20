import { cn } from '@/lib/utils';

// Green banner at the top of every inner page (same look across the site).
// `eyebrow` = small pill above the title; `children` = extra content inside the banner.
export default function PageHero({ title, subtitle, eyebrow, children, className }) {
  return (
    <section className={cn('relative overflow-hidden bg-gradient-to-br from-brand-600 to-brand-800 text-white', className)}>
      <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_85%_0%,rgba(190,255,170,0.25),transparent_50%)]" />
      <div className="container relative max-w-6xl py-10 md:py-14">
        {eyebrow && <span className="mb-3 inline-flex rounded-full bg-white/15 px-3 py-1 text-xs font-semibold text-white">{eyebrow}</span>}
        <h1 className="text-3xl font-bold text-white md:text-4xl">{title}</h1>
        {subtitle && <p className="mt-2 max-w-3xl text-white/85 md:text-lg">{subtitle}</p>}
        {children}
      </div>
    </section>
  );
}
