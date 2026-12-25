import type { MetadataRoute } from 'next';
import { LANGS } from '@/lib/content';
import { SITE_URL } from '@/lib/site';

export default function sitemap(): MetadataRoute.Sitemap {
  const languages = Object.fromEntries(LANGS.map((l) => [l, `${SITE_URL}/${l}`]));
  const exposure = Object.fromEntries(LANGS.map((l) => [l, `${SITE_URL}/${l}/exposure`]));
  return [
    ...LANGS.map((lang) => ({
      url: `${SITE_URL}/${lang}`,
      changeFrequency: 'weekly' as const,
      priority: lang === 'en' ? 1 : 0.9,
      alternates: { languages },
    })),
    ...LANGS.map((lang) => ({
      url: `${SITE_URL}/${lang}/exposure`,
      changeFrequency: 'monthly' as const,
      priority: 0.8,
      alternates: { languages: exposure },
    })),
  ];
}
