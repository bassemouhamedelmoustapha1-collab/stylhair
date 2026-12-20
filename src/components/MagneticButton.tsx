import { useEffect, useRef, type ReactNode } from 'react';
import { gsap, prefersReducedMotion, hasFinePointer } from '../lib/gsap';

type MagneticButtonProps = {
  children: ReactNode;
  href?: string;
  onClick?: () => void;
  className?: string;
  strength?: number;
  ariaLabel?: string;
};

/** Bouton qui suit légèrement le curseur (effet magnétique). Lien si `href`, sinon bouton. */
export default function MagneticButton({
  children,
  href,
  onClick,
  className = '',
  strength = 0.35,
  ariaLabel,
}: MagneticButtonProps) {
  const ref = useRef<HTMLElement | null>(null);
  const setRef = (node: HTMLElement | null) => {
    ref.current = node;
  };

  useEffect(() => {
    const el = ref.current;
    if (!el || prefersReducedMotion() || !hasFinePointer()) return;

    const xTo = gsap.quickTo(el, 'x', { duration: 0.6, ease: 'elastic.out(1, 0.4)' });
    const yTo = gsap.quickTo(el, 'y', { duration: 0.6, ease: 'elastic.out(1, 0.4)' });

    const onMove = (e: MouseEvent) => {
      const r = el.getBoundingClientRect();
      xTo((e.clientX - (r.left + r.width / 2)) * strength);
      yTo((e.clientY - (r.top + r.height / 2)) * strength);
    };
    const onLeave = () => {
      xTo(0);
      yTo(0);
    };

    el.addEventListener('mousemove', onMove);
    el.addEventListener('mouseleave', onLeave);
    return () => {
      el.removeEventListener('mousemove', onMove);
      el.removeEventListener('mouseleave', onLeave);
    };
  }, [strength]);

  if (href) {
    const external = /^https?:/.test(href);
    return (
      <a
        ref={setRef}
        href={href}
        className={`items-center justify-center gap-3 ${className}`}
        aria-label={ariaLabel}
        {...(external ? { target: '_blank', rel: 'noopener noreferrer' } : {})}
      >
        {children}
      </a>
    );
  }

  return (
    <button
      ref={setRef}
      type="button"
      onClick={onClick}
      aria-label={ariaLabel}
      className={`items-center justify-center gap-3 ${className}`}
    >
      {children}
    </button>
  );
}
