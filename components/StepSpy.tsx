"use client";

import { useEffect, useRef, type ReactNode } from 'react';

/**
 * Marks the steps of a list as the reader passes them: `data-seen` on every step already
 * reached, `data-active` on the one in the middle of the screen. The list is plain server
 * HTML; without JavaScript it simply stays unmarked.
 */
export function StepSpy({ children }: { children: ReactNode }) {
  const root = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const items = Array.from(root.current!.querySelectorAll<HTMLElement>('li'));
    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (!entry.isIntersecting) continue;
          const index = items.indexOf(entry.target as HTMLElement);
          items.forEach((el, i) => {
            el.dataset.seen = String(i <= index);
            el.dataset.active = String(i === index);
          });
        }
      },
      // A thin band across the middle of the viewport decides which step is current.
      { rootMargin: '-45% 0px -45% 0px' },
    );
    items.forEach((el) => observer.observe(el));
    return () => observer.disconnect();
  }, []);

  return (
    <div ref={root} className="step-spy">
      {children}
    </div>
  );
}
