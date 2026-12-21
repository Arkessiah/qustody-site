import type { MetadataRoute } from 'next';
import { SITE_URL } from '@/lib/site';

// Search engines and AI crawlers alike may read the site; only the relay endpoint is off limits.
export default function robots(): MetadataRoute.Robots {
  return {
    rules: [{ userAgent: '*', allow: '/', disallow: '/api/' }],
    sitemap: `${SITE_URL}/sitemap.xml`,
  };
}
