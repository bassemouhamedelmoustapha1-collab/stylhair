import { createElement, useLayoutEffect, useRef, type ElementType } from 'react';
import { gsap, prefersReducedMotion } from '../lib/gsap';

type SplitTextProps = {
  text: string;
  as?: ElementType;
  id?: string;
  className?: string;
  /** false : attend (ex. fin du loader). Absent : révèle au défilement. */
  play?: boolean;
  delay?: number;
};

/**
 * Titre dont chaque lettre monte à l'apparition.
 * Les lettres sont masquées par lignes ; le texte reste lisible pour les lecteurs d'écran.
 */
export default function SplitText({ text, as = 'h2', id, className = '', play, delay = 0 }: SplitTextProps) {
  const ref = useRef<HTMLElement>(null);
  const scrollMode = play === undefined;

  useLayoutEffect(() => {
    const el = ref.current;
    if (!el || prefersReducedMotion()) return;
    if (play === false) return;

    const chars = el.querySelectorAll<HTMLElement>('.split-char');
    const ctx = gsap.context(() => {
      gsap.fromTo(
        chars,
        { yPercent: 110, opacity: 0 },
        {
          yPercent: 0,
          opacity: 1,
          duration: 1.1,
          ease: 'expo.out',
          stagger: 0.028,
          delay,
          scrollTrigger: scrollMode ? { trigger: el, start: 'top 88%', once: true } : undefined,
        },
      );
    }, el);

    return () => ctx.revert();
  }, [play, delay, scrollMode, text]);

  const words = text.split(' ');

  return createElement(
    as,
    { ref, id, className, 'aria-label': text },
    words.map((word, wi) => (
      <span key={wi} className="inline-block whitespace-nowrap" aria-hidden="true">
        {Array.from(word).map((char, ci) => (
          <span key={ci} className="inline-block overflow-hidden align-top pb-[0.08em]">
            <span className="split-char inline-block">{char}</span>
          </span>
        ))}
        {wi < words.length - 1 && ' '}
      </span>
    )),
  );
}
