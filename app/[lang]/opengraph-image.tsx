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
  const c = CONTENT[(await params).lang as Lang];
  return new ImageResponse(
    (
      <div style={{ width: '100%', height: '100%', display: 'flex', flexDirection: 'column', justifyContent: 'space-between', background: PAPER, padding: 72, color: INK }}>
        <div style={{ display: 'flex', fontSize: 40, fontWeight: 700 }}>
          Q<span style={{ color: ORANGE }}>ustody</span>
        </div>
        <div style={{ display: 'flex', flexDirection: 'column', gap: 24 }}>
          <div style={{ fontSize: 84, fontWeight: 700, lineHeight: 1, letterSpacing: -3, maxWidth: 900 }}>{c.hero.title}</div>
          <div style={{ fontSize: 30, color: INK_2 }}>ML-DSA-65 · FIPS 204 · Stellar Protocol 30</div>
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
