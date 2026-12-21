import type { MetadataRoute } from 'next';
import { LANGS } from '@/lib/content';
import { SITE_URL } from '@/lib/site';

export default function sitemap(): MetadataRoute.Sitemap {
  const languages = Object.fromEntries(LANGS.map((l) => [l, `${SITE_URL}/${l}`]));
  return LANGS.map((lang) => ({
    url: `${SITE_URL}/${lang}`,
    changeFrequency: 'weekly',
    priority: lang === 'en' ? 1 : 0.9,
    alternates: { languages },
  }));
}
