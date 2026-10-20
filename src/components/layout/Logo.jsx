import Link from 'next/link';
import Image from 'next/image';
import { siteConfig } from '@/config/site';

// "দীন এর পথে" logo (public/logo.svg = horizontal logo, public/logo-mark.svg = stacked)
export default function Logo({ className = '', height = 40 }) {
  return (
    <Link href="/" className={`flex shrink-0 items-center ${className}`} aria-label={siteConfig.name}>
      <Image src="/logo.svg" alt={siteConfig.name} width={Math.round((height * 204) / 47)} height={height} priority />
    </Link>
  );
}
