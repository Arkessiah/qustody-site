import { ImageResponse } from 'next/og';
import { CONTENT, LANGS, type Lang } from '@/lib/content';

export const size = { width: 1200, height: 630 };
export const contentType = 'image/png';
export const alt = 'Qustody';

export function generateStaticParams() {
  return LANGS.map((lang) => ({ lang }));
}

// The image renderer reads neither CSS custom properties nor oklch: sRGB values of the tokens.
const PAPER = '#eef5f8'; // --paper
const INK = '#0c2352'; // --ink
const INK_2 = '#3a5076'; // --ink-2
const ORANGE = '#a93800'; // --intaglio-ink

export default async function Image({ params }: { params: Promise<{ lang: string }> }) {
  const lang = (await params).lang as Lang;
  const c = CONTENT[lang];
  // The part Qustody adds goes first: limited keys for agents (ML-DSA verification is Stellar's).
  const sub = lang === 'es' ? 'Claves limitadas para agentes de IA · ML-DSA · Stellar Protocol 30' : 'Limited keys for AI agents · ML-DSA · Stellar Protocol 30';
  return new ImageResponse(
    (
      <div style={{ width: '100%', height: '100%', display: 'flex', flexDirection: 'column', justifyContent: 'space-between', background: PAPER, padding: 72, color: INK }}>
        {/* The wordmark, with the particles parked where the animated logo starts them. */}
        <div style={{ display: 'flex', alignItems: 'center', fontSize: 48, fontWeight: 700 }}>
          <div style={{ display: 'flex', position: 'relative', color: ORANGE }}>
            Q
            <div style={{ position: 'absolute', left: -12, top: 6, width: 8, height: 8, borderRadius: 4, background: INK }} />
            <div style={{ position: 'absolute', right: -10, top: 12, width: 8, height: 8, borderRadius: 4, background: INK }} />
            <div style={{ position: 'absolute', left: 14, bottom: -8, width: 6, height: 6, borderRadius: 3, background: ORANGE }} />
          </div>
          <div style={{ width: 3, height: 40, background: INK, margin: '0 16px 0 18px' }} />
          <div style={{ letterSpacing: 10 }}>USTODY</div>
        </div>
        <div style={{ display: 'flex', flexDirection: 'column', gap: 24 }}>
          <div style={{ fontSize: 84, fontWeight: 700, lineHeight: 1, letterSpacing: -3, maxWidth: 900 }}>{c.hero.title}</div>
          <div style={{ fontSize: 30, color: INK_2 }}>{sub}</div>
        </div>
        <div style={{ display: 'flex', height: 18, width: '100%' }}>
          <div style={{ width: '2%', background: INK_2 }} />
          <div style={{ width: '98%', background: ORANGE }} />
        </div>
      </div>
    ),
    size,
  );
}
