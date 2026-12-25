import Image from 'next/image';
import Link from 'next/link';
import { Logo } from '@/components/Logo';
import { PlugDemo } from '@/components/PlugDemo';
import { Rosette } from '@/components/Rosette';
import { SiteChrome } from '@/components/SiteChrome';
import { StepSpy } from '@/components/StepSpy';
import { TestnetStatus } from '@/components/TestnetStatus';
import { tip } from '@/components/tip';
import { AUTHOR_GITHUB, AVOCATE_URL, CONTENT, EXPLORER, HACKATHON_URL, LANGS, LIVE, PAID_API, PROOF, REPO_URL, VIDEO_URL, type Lang } from '@/lib/content';
import { DEMO_KEY_PREFIX } from '@/lib/demo-key';
import { EXPOSURE } from '@/lib/exposure-content';
import { SITE_URL } from '@/lib/site';

const MICROPRINT = 'QUSTODY · ML-DSA-65 · FIPS 204 · CAP-87 · '.repeat(14);

export default async function Page({ params }: { params: Promise<{ lang: string }> }) {
  const lang = (await params).lang as Lang;
  const c = CONTENT[lang];
  const maxBytes = Math.max(...c.sizes.rows.map((r) => r.bytes));

  const jsonLd = [
    {
      '@context': 'https://schema.org',
      '@type': 'SoftwareApplication',
      name: 'Qustody',
      description: c.meta.description,
      url: `${SITE_URL}/${lang}`,
      applicationCategory: 'FinanceApplication',
      operatingSystem: 'Web',
      inLanguage: lang,
      license: 'https://www.apache.org/licenses/LICENSE-2.0',
      sameAs: [REPO_URL],
      offers: { '@type': 'Offer', price: '0', priceCurrency: 'USD' },
    },
    {
      '@context': 'https://schema.org',
      '@type': 'FAQPage',
      inLanguage: lang,
      mainEntity: c.faq.items.map((f) => ({
        '@type': 'Question',
        name: f.q,
        acceptedAnswer: { '@type': 'Answer', text: f.a },
      })),
    },
  ];

  return (
    <>
      <a className="skip" href="#main">
        {lang === 'es' ? 'Saltar al contenido' : 'Skip to content'}
      </a>
      <header className="site-header">
        <Link className="brand" href={`/${lang}`}>
          <Logo />
        </Link>
        <nav className="site-nav" aria-label={lang === 'es' ? 'Principal' : 'Main'}>
          <a className="section-link" href="#how">{c.nav.how}</a>
          <a className="section-link" href="#proof">{c.nav.proof}</a>
          <a className="section-link" href="#agents">{c.agents.kicker}</a>
          <a className="section-link" href="#security">{c.nav.security}</a>
          <a className="section-link" href="#faq">{c.nav.faq}</a>
          <Link className="section-link" href={`/${lang}/exposure`}>{EXPOSURE[lang].nav}</Link>
          <span className="lang-switch">
            {LANGS.map((l, i) => (
              <span key={l}>
                {i > 0 && ' / '}
                <Link href={`/${l}`} hrefLang={l} aria-current={l === lang ? 'page' : undefined} {...(l === lang ? {} : tip(c.ui.tips.lang))}>
                  {l.toUpperCase()}
                </Link>
              </span>
            ))}
          </span>
          <SiteChrome lang={lang} />
          <a className="btn compact primary open-link" href={`/app?lang=${lang}`} data-tour="open" {...tip(c.ui.tips.open)}>
            {c.nav.open}
          </a>
        </nav>
      </header>
      <div className="microprint" aria-hidden="true">
        {MICROPRINT}
      </div>

      <main id="main">
        <div className="hero">
          <div className="hero-copy" data-tour="hero">
            <p className="kicker">{c.hero.kicker}</p>
            <h1>{c.hero.title}</h1>
            <p className="lead">{c.hero.lead}</p>
            <div className="cta">
              <a className="btn primary" href={`/app?lang=${lang}`} {...tip(c.ui.tips.open)}>
                {c.hero.cta}
              </a>
              <a className="btn" href={REPO_URL} {...tip(c.ui.tips.code)}>
                {c.hero.code}
              </a>
              {VIDEO_URL && (
                <a className="btn" href={VIDEO_URL}>
                  {c.hero.watch}
                </a>
              )}
            </div>
          </div>
          <figure className="hero-figure">
            <Rosette publicKey={DEMO_KEY_PREFIX} label={c.hero.rosette} />
            <figcaption className="figure-caption">
              <span className="caption-long">{c.hero.rosette}</span>
              <span className="caption-short">{c.hero.rosetteShort}</span>
              <br />
              <a href={`${EXPLORER}/contract/${LIVE.account}`}>
                {LIVE.account.slice(0, 8)}…{LIVE.account.slice(-8)}
              </a>
            </figcaption>
          </figure>
        </div>

        <section className="band" aria-labelledby="problem">
          <div className="essay">
            <div className="essay-body">
              <h2 id="problem">{c.problem.title}</h2>
              {c.problem.body.map((p) => (
                <p key={p.slice(0, 24)}>{p}</p>
              ))}
              <p>
                <Link href={`/${lang}/exposure`}>
                  {EXPOSURE[lang].teaser} →
                </Link>
              </p>
            </div>
            <p className="margin-note">{c.problem.aside}</p>
          </div>
        </section>

        <section className="band tinted" id="how" aria-labelledby="how-title">
          <h2 id="how-title" data-tour="how">
            {c.how.title}
          </h2>
          <p className="section-lead">{c.how.lead}</p>
          <StepSpy>
            <ol className="register">
              {c.how.steps.map((s) => (
                <li key={s.n}>
                  <span className="n">{s.n}</span>
                  <h3>{s.title}</h3>
                  <p>{s.body}</p>
                  <span className="fig">{s.figure}</span>
                </li>
              ))}
            </ol>
          </StepSpy>
        </section>

        <section className="band" id="proof" aria-labelledby="proof-title">
          <h2 id="proof-title" data-tour="proof">
            {c.proof.title}
          </h2>
          <p className="section-lead">{c.proof.lead}</p>
          <table className="ledger">
            <caption>Stellar testnet · {PROOF.factory.slice(0, 6)}… factory</caption>
            <tbody>
              {c.proof.rows.map((r) => (
                <tr key={r.label}>
                  <th scope="row">{r.label}</th>
                  <td>{r.href ? <a href={r.href}>{r.value}</a> : r.value}</td>
                </tr>
              ))}
            </tbody>
          </table>
          <p className="note">{c.proof.note}</p>
          <TestnetStatus factory={LIVE.factory} account={LIVE.account} explorer={EXPLORER} t={c.status} />

          <h3 className="kicker" style={{ marginTop: 48 }}>
            {c.sizes.title}
          </h3>
          <div className="bars">
            {c.sizes.rows.map((r) => (
              <div className="bar" key={r.label}>
                <span>{r.label}</span>
                <div className="track" aria-hidden="true">
                  <div className={r.pq ? 'fill pq' : 'fill'} style={{ width: `${Math.max((r.bytes / maxBytes) * 100, 0.8)}%` }} />
                </div>
                <span>{r.bytes.toLocaleString('en-US')} B</span>
              </div>
            ))}
          </div>
        </section>

        <section className="band agents-band" id="agents" aria-labelledby="agents-title">
          <p className="kicker">{c.agents.kicker}</p>
          <h2 id="agents-title">{c.agents.title}</h2>
          <p className="section-lead">{c.agents.lead}</p>
          <div data-tour="agents">
            <PlugDemo lang={lang} />
          </div>
          <div className="agent-points">
            {c.agents.points.map((pt, i) => (
              <div key={pt.title}>
                <span className="n">{String(i + 1).padStart(2, '0')}</span>
                <h3>{pt.title}</h3>
                <p>{pt.body}</p>
              </div>
            ))}
          </div>
          <p className="note">
            {c.agents.tryIt}{' '}
            <a href={PAID_API} {...tip(c.ui.tips.paid)}>
              {PAID_API}
            </a>
          </p>
          <p>
            <a className="btn primary" href={`/app?lang=${lang}`}>
              {c.agents.cta}
            </a>
          </p>
        </section>

        <section className="band tinted" id="who" aria-labelledby="who-title">
          <h2 id="who-title">{c.who.title}</h2>
          <div className="audiences">
            {c.who.items.map((w) => (
              <div key={w.title}>
                <h3>{w.title}</h3>
                <p>{w.body}</p>
              </div>
            ))}
          </div>
        </section>

        <section className="band firm" id="security" aria-labelledby="security-title">
          <h2 id="security-title">{c.security.title}</h2>
          <div className="split">
            <div className="holds">
              <h3>{c.security.holdsTitle}</h3>
              <ul>
                {c.security.holds.map((h) => (
                  <li key={h}>{h}</li>
                ))}
              </ul>
            </div>
            <div className="limits">
              <h3>{c.security.limitsTitle}</h3>
              <ul>
                {c.security.limits.map((l) => (
                  <li key={l}>{l}</li>
                ))}
              </ul>
            </div>
          </div>
        </section>

        <section className="band" id="faq" aria-labelledby="faq-title">
          <h2 id="faq-title">{c.faq.title}</h2>
          <div className="faq">
            {c.faq.items.map((f) => (
              <details key={f.q}>
                <summary>{f.q}</summary>
                <p>{f.a}</p>
              </details>
            ))}
          </div>
        </section>

        <div className="closing">
          <p>{c.hero.title}</p>
          <a className="btn" href={`/app?lang=${lang}`}>
            {c.hero.cta}
          </a>
        </div>

        <section className="band credits" aria-labelledby="credits-title">
          <a className="credits-banner" href={HACKATHON_URL}>
            <Image src="/full-orbit-open.jpg" alt={c.credits.imageAlt} width={1200} height={600} sizes="(max-width: 860px) 100vw, 560px" />
          </a>
          <div className="credits-text">
            <p className="kicker">{c.credits.kicker}</p>
            <h2 id="credits-title">
              <a href={HACKATHON_URL}>{c.credits.hackathon}</a>
            </h2>
            <p className="credits-idea">
              {c.credits.idea} (<a href={AUTHOR_GITHUB}>Arkessiah</a>)
            </p>
            <p className="note">
              {c.credits.roleBefore}
              <a href={AVOCATE_URL}>Avocate</a>
              {c.credits.roleAfter}
            </p>
          </div>
        </section>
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
