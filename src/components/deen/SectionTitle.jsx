import Link from 'next/link';
import FeatureIcon from './FeatureIcon';

// Section heading like the app: green icon + bold title, optional "সব দেখুন" link
export default function SectionTitle({ icon, title, href, linkLabel = 'সব দেখুন', as: Tag = 'h2' }) {
  return (
    <div className="mb-4 flex items-center justify-between gap-4">
      <Tag className="flex items-center gap-3 text-xl font-bold text-ink sm:text-2xl">
        {icon && <FeatureIcon name={icon} className="text-2xl text-brand-600" />}
        {title}
      </Tag>
      {href && (
        <Link href={href} className="shrink-0 font-semibold text-brand-700 hover:underline dark:text-brand-300">
          {linkLabel}
        </Link>
      )}
    </div>
  );
}
