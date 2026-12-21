"use client";

import { useEffect, useRef, useState } from 'react';
import { CONTENT, type Lang } from '@/lib/content';
import { AgentPlug, type PlugState } from './AgentPlug';

const LOOP: { state: PlugState; ms: number }[] = [
  { state: 'idle', ms: 1800 },
  { state: 'connecting', ms: 2600 },
  { state: 'authorizing', ms: 2600 },
  { state: 'authorized', ms: 3800 },
  { state: 'revoked', ms: 2400 },
];

/**
 * The wallet's agent animation, playing its whole story on a loop: only while on screen,
 * and frozen on "connected" for anyone who asks for less motion.
 */
export function PlugDemo({ lang }: { lang: Lang }) {
  const ui = CONTENT[lang].ui;
  const [step, setStep] = useState(3);
  const box = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    let timer = 0;
    let visible = false;
    let at = 0;
    const run = () => {
      setStep(at);
      timer = window.setTimeout(() => {
        at = (at + 1) % LOOP.length;
        if (visible) run();
      }, LOOP[at].ms);
    };
    const observer = new IntersectionObserver(([entry]) => {
      const was = visible;
      visible = entry.isIntersecting;
      if (visible && !was) run();
      if (!visible) clearTimeout(timer);
    });
    observer.observe(box.current!);
    return () => {
      observer.disconnect();
      clearTimeout(timer);
    };
  }, []);

  const { state } = LOOP[step];
  return (
    <div ref={box} className="plug-demo">
      <AgentPlug labels={ui.plug} state={state} limits={ui.plugLimits} />
    </div>
  );
}
