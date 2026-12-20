import { useEffect, useRef, useState } from 'react';
import { gsap, prefersReducedMotion } from '../lib/gsap';

type LoaderProps = { onComplete: () => void };

const WORD = 'STYL HAIR';

/** Loader animé avec le logo. Se retire vers le haut une fois le logo affiché. */
export default function Loader({ onComplete }: LoaderProps) {
  const root = useRef<HTMLDivElement>(null);
  const [done, setDone] = useState(false);

  useEffect(() => {
    const el = root.current;
    if (!el) return;

    const finish = () => {
      setDone(true);
      onComplete();
    };

    if (prefersReducedMotion()) {
      finish();
      return;
    }

    const tl = gsap.timeline({ onComplete: finish });
    tl.fromTo(
      '.loader-char',
      { yPercent: 110, opacity: 0 },
      { yPercent: 0, opacity: 1, duration: 0.9, ease: 'expo.out', stagger: 0.06 },
    )
      .fromTo('.loader-bar', { scaleX: 0 }, { scaleX: 1, duration: 1.4, ease: 'power2.inOut' }, 0.2)
      .fromTo('.loader-meta', { opacity: 0 }, { opacity: 1, duration: 0.8 }, 0.4)
      .to('.loader-content', { opacity: 0, duration: 0.5, ease: 'power2.in' }, '+=0.25')
      .to(el, { yPercent: -100, duration: 1.1, ease: 'expo.inOut' });

    return () => {
      tl.kill();
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  if (done) return null;

  return (
    <div
      ref={root}
      role="status"
      aria-label="Chargement de STYL HAIR"
      className="fixed inset-0 z-[100] flex items-center justify-center bg-ink"
    >
      <div className="loader-content flex flex-col items-center gap-8">
        <div className="flex overflow-hidden font-display text-4xl tracking-[0.2em] text-cream md:text-6xl" aria-hidden="true">
          {Array.from(WORD).map((char, i) => (
            <span key={i} className="loader-char inline-block" style={{ whiteSpace: 'pre' }}>
              {char}
            </span>
          ))}
        </div>
        <div className="h-px w-56 origin-left overflow-hidden bg-white/10 md:w-80">
          <div className="loader-bar h-full w-full origin-left bg-gold" />
        </div>
        <p className="loader-meta text-[0.6rem] uppercase tracking-[0.5em] text-champagne/80">Montpellier</p>
      </div>
    </div>
  );
}
