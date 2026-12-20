import { useEffect, useRef } from 'react';
import { gsap } from '../lib/gsap';

/** Curseur personnalisé : point + anneau suiveur, libellé au survol des éléments marqués `data-cursor`. */
export default function CustomCursor() {
  const dot = useRef<HTMLDivElement>(null);
  const ring = useRef<HTMLDivElement>(null);
  const label = useRef<HTMLSpanElement>(null);

  useEffect(() => {
    const d = dot.current;
    const r = ring.current;
    const l = label.current;
    if (!d || !r || !l) return;

    document.documentElement.classList.add('has-cursor');
    gsap.set([d, r], { xPercent: -50, yPercent: -50, x: -100, y: -100 });

    const dotX = gsap.quickTo(d, 'x', { duration: 0.12, ease: 'power3.out' });
    const dotY = gsap.quickTo(d, 'y', { duration: 0.12, ease: 'power3.out' });
    const ringX = gsap.quickTo(r, 'x', { duration: 0.55, ease: 'power3.out' });
    const ringY = gsap.quickTo(r, 'y', { duration: 0.55, ease: 'power3.out' });

    const onMove = (e: MouseEvent) => {
      dotX(e.clientX);
      dotY(e.clientY);
      ringX(e.clientX);
      ringY(e.clientY);
    };

    const onOver = (e: MouseEvent) => {
      const target = e.target as HTMLElement | null;
      const hoverEl = target?.closest<HTMLElement>('[data-cursor]');
      if (hoverEl) {
        l.textContent = hoverEl.dataset.cursor ?? '';
        gsap.to(r, { scale: 2.6, duration: 0.4, ease: 'expo.out' });
        gsap.to(l, { opacity: 1, duration: 0.3 });
      } else if (target?.closest('a, button')) {
        gsap.to(r, { scale: 1.6, duration: 0.4, ease: 'expo.out' });
      }
    };

    const onOut = (e: MouseEvent) => {
      const target = e.target as HTMLElement | null;
      if (target?.closest('a, button')) {
        gsap.to(r, { scale: 1, duration: 0.4, ease: 'expo.out' });
        gsap.to(l, { opacity: 0, duration: 0.2 });
      }
    };

    window.addEventListener('mousemove', onMove);
    document.addEventListener('mouseover', onOver);
    document.addEventListener('mouseout', onOut);
    return () => {
      document.documentElement.classList.remove('has-cursor');
      window.removeEventListener('mousemove', onMove);
      document.removeEventListener('mouseover', onOver);
      document.removeEventListener('mouseout', onOut);
    };
  }, []);

  return (
    <>
      <div
        ref={ring}
        aria-hidden="true"
        className="pointer-events-none fixed left-0 top-0 z-[90] flex h-11 w-11 items-center justify-center rounded-full border border-gold/70 mix-blend-difference"
      >
        <span ref={label} className="text-[0.5rem] uppercase tracking-[0.25em] text-cream opacity-0" />
      </div>
      <div
        ref={dot}
        aria-hidden="true"
        className="pointer-events-none fixed left-0 top-0 z-[91] h-2 w-2 rounded-full bg-champagne"
      />
    </>
  );
}
