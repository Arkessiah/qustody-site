"use client";

import { useCallback, useState } from 'react';
import { CONTENT, type Lang } from '@/lib/content';
import { Tips } from './Tips';
import { tip } from './tip';
import { Tour } from './Tour';

/** The tour button for the header, plus the page-wide tooltip and the tour itself. */
export function SiteChrome({ lang }: { lang: Lang }) {
  const ui = CONTENT[lang].ui;
  const [touring, setTouring] = useState(false);
  const close = useCallback(() => setTouring(false), []);
  const steps = (['hero', 'how', 'proof', 'agents', 'open'] as const).map((target) => ({ target, ...ui.tourSteps[target] }));
  return (
    <>
      <button type="button" className="tour-open" onClick={() => setTouring(true)} {...tip(ui.tips.tour)}>
        <span aria-hidden="true">?</span>
        <span className="tour-label">{ui.tour.open}</span>
      </button>
      <Tips />
      {touring && (
        <Tour
          steps={steps}
          labels={{ ...ui.tour, count: (i, n) => (lang === 'es' ? `${i} de ${n}` : `${i} of ${n}`) }}
          onClose={close}
        />
      )}
    </>
  );
}
