// Set NEXT_PUBLIC_SITE_URL in Vercel once the domain is final; canonical URLs, the sitemap
// and Open Graph tags are built from it.
export const SITE_URL = (process.env.NEXT_PUBLIC_SITE_URL ?? 'https://qustody-site.vercel.app').replace(/\/$/, '');
