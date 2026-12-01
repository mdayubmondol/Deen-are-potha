import { siteConfig } from '@/config/site';
import { mainNav, legalNav, features } from '@/config/navigation';
import { listPublishedBlogs } from '@/server/services/blog.service';

export const revalidate = 3600; // picks up new blog posts hourly

export default async function sitemap() {
  const hrefs = [...new Set([...mainNav, ...features, ...legalNav, { href: '/zakat/guide' }, { href: '/zakat/calculator' }, { href: '/fajr' }].map((r) => r.href))];
  const pages = hrefs.map((href) => ({
    url: `${siteConfig.url}${href === '/' ? '' : href}`,
    lastModified: new Date(),
    changeFrequency: href.startsWith('/legal') ? 'yearly' : 'weekly',
    priority: href === '/' ? 1 : href.startsWith('/legal') ? 0.3 : 0.7,
  }));
  const surahs = Array.from({ length: 114 }, (_, i) => ({ url: `${siteConfig.url}/quran/${i + 1}`, changeFrequency: 'yearly', priority: 0.6 }));
  const { items } = await listPublishedBlogs({ limit: 500 });
  const posts = items.map((p) => ({ url: `${siteConfig.url}/blog/${p.slug}`, lastModified: new Date(p.updatedAt), priority: 0.6 }));
  return [...pages, ...surahs, ...posts];
}
