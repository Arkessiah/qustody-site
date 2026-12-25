import type { Metadata } from 'next';
import Link from 'next/link';
import { ExposureCheck } from '@/components/ExposureCheck';
import { Logo } from '@/components/Logo';
import { CONTENT, LANGS, REPO_URL, type Lang } from '@/lib/content';
import { EXPOSURE } from '@/lib/exposure-content';
import { SITE_URL } from '@/lib/site';

export async function generateMetadata({ params }: { params: Promise<{ lang: string }> }): Promise<Metadata> {
  const lang = (await params).lang as Lang;
  const { meta } = EXPOSURE[lang];
  return {
    metadataBase: new URL(SITE_URL),
    title: meta.title,
    description: meta.description,
    alternates: {
      canonical: `/${lang}/exposure`,
      languages: { en: '/en/exposure', es: '/es/exposure', 'x-default': '/en/exposure' },
    },
    // Same card as the home page: this route has no image of its own.
    openGraph: { type: 'website', url: `/${lang}/exposure`, siteName: 'Qustody', title: meta.title, description: meta.description, images: [`/${lang}/opengraph-image`] },
    twitter: { card: 'summary_large_image', title: meta.title, description: meta.description, images: [`/${lang}/opengraph-image`] },
  };
}

export default async function ExposurePage({ params }: { params: Promise<{ lang: string }> }) {
  const lang = (await params).lang as Lang;
  const t = EXPOSURE[lang];
  const c = CONTENT[lang];
  const jsonLd = {
    '@context': 'https://schema.org',
    '@type': 'WebApplication',
    name: t.meta.title,
    description: t.meta.description,
    url: `${SITE_URL}/${lang}/exposure`,
    applicationCategory: 'SecurityApplication',
    operatingSystem: 'Web',
    inLanguage: lang,
    isPartOf: { '@type': 'WebSite', name: 'Qustody', url: `${SITE_URL}/${lang}` },
    offers: { '@type': 'Offer', price: '0', priceCurrency: 'USD' },
  };

  return (
    <>
      <header className="site-header">
        <Link className="brand" href={`/${lang}`}>
          <Logo />
        </Link>
        <nav className="site-nav" aria-label={lang === 'es' ? 'Principal' : 'Main'}>
          <Link className="section-link" href={`/${lang}`}>
            {t.back}
          </Link>
          <span className="lang-switch">
            {LANGS.map((l, i) => (
              <span key={l}>
                {i > 0 && ' / '}
                <Link href={`/${l}/exposure`} hrefLang={l} aria-current={l === lang ? 'page' : undefined}>
                  {l.toUpperCase()}
                </Link>
              </span>
            ))}
          </span>
          <a className="btn compact primary open-link" href={`/app?lang=${lang}`}>
            {c.nav.open}
          </a>
        </nav>
      </header>

      <main id="main" className="band exposure-page">
        <p className="kicker">{t.kicker}</p>
        <h1 className="exposure-title">{t.title}</h1>
        <p className="lead">{t.lead}</p>
        <ExposureCheck lang={lang} />
      </main>

      <footer className="site-footer">
        <span>
          <a href={REPO_URL}>{c.footer.code}</a> · {c.footer.license}
        </span>
      </footer>

      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />
    </>
  );
}
