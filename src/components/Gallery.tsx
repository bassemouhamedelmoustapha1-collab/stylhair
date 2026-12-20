import { useEffect, useLayoutEffect, useRef, useState } from 'react';
import { ChevronLeft, ChevronRight, X } from 'lucide-react';
import { galleryItems } from '../data/site';
import { gsap, prefersReducedMotion } from '../lib/gsap';
import { setScrollLocked } from '../lib/scroll';
import MediaFrame from './MediaFrame';
import Reveal from './Reveal';
import SplitText from './SplitText';

/** Section 4 : galerie en grille asymétrique, zoom au survol et lightbox au clic. */
export default function Gallery() {
  const [active, setActive] = useState<number | null>(null);

  return (
    <section id="galerie" aria-labelledby="galerie-title" className="px-6 py-32 lg:px-12 lg:py-40">
      <div className="mx-auto max-w-[1600px]">
        <div className="mb-16 flex flex-col gap-6 md:flex-row md:items-end md:justify-between">
          <div>
            <p className="mb-6 text-[0.7rem] uppercase tracking-[0.4em] text-gold">Galerie</p>
            <SplitText as="h2" id="galerie-title" text="Le travail du salon" className="font-display text-5xl text-cream md:text-7xl" />
          </div>
          <p className="max-w-xs text-sm leading-relaxed text-mist">Cliquez sur une photo pour l'agrandir.</p>
        </div>

        <div className="grid auto-rows-[200px] grid-cols-2 gap-3 md:auto-rows-[240px] md:grid-cols-6 md:gap-5">
          {galleryItems.map((item, i) => (
            <Reveal key={item.title} className={`${item.span} h-full`}>
              <button
                type="button"
                onClick={() => setActive(i)}
                data-cursor="Agrandir"
                aria-label={`Agrandir : ${item.title}`}
                className="group relative block h-full w-full overflow-hidden text-left"
              >
                <div className="h-full w-full transition-transform duration-[1.4s] ease-[cubic-bezier(0.16,1,0.3,1)] group-hover:scale-110">
                  <MediaFrame src={item.image} alt={item.alt} />
                </div>
                <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-ink/90 to-transparent p-5 transition-transform duration-700 ease-[cubic-bezier(0.16,1,0.3,1)] group-hover:-translate-y-1">
                  <span className="font-display text-xl italic text-cream">{item.title}</span>
                </div>
              </button>
            </Reveal>
          ))}
        </div>
      </div>

      {active !== null && (
        <Lightbox index={active} onClose={() => setActive(null)} onChange={setActive} />
      )}
    </section>
  );
}

type LightboxProps = {
  index: number;
  onClose: () => void;
  onChange: (index: number) => void;
};

function Lightbox({ index, onClose, onChange }: LightboxProps) {
  const root = useRef<HTMLDivElement>(null);
  const total = galleryItems.length;
  const item = galleryItems[index];

  const prev = () => onChange((index - 1 + total) % total);
  const next = () => onChange((index + 1) % total);

  useLayoutEffect(() => {
    setScrollLocked(true);
    if (!prefersReducedMotion() && root.current) {
      gsap.fromTo(root.current, { opacity: 0 }, { opacity: 1, duration: 0.5, ease: 'power2.out' });
      gsap.fromTo(
        root.current.querySelector('.lightbox-frame'),
        { scale: 0.94, opacity: 0 },
        { scale: 1, opacity: 1, duration: 0.8, ease: 'expo.out' },
      );
    }
    return () => setScrollLocked(false);
  }, []);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
      if (e.key === 'ArrowLeft') onChange((index - 1 + total) % total);
      if (e.key === 'ArrowRight') onChange((index + 1) % total);
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [index, total, onClose, onChange]);

  return (
    <div
      ref={root}
      role="dialog"
      aria-modal="true"
      aria-label={`Photo : ${item.title}`}
      className="fixed inset-0 z-[70] flex items-center justify-center bg-ink/95 p-6 backdrop-blur-sm"
      onClick={onClose}
    >
      <button
        type="button"
        onClick={(e) => {
          e.stopPropagation();
          onClose();
        }}
        aria-label="Fermer"
        className="absolute right-6 top-6 flex h-12 w-12 items-center justify-center border border-white/15 text-cream transition-colors hover:border-gold hover:text-gold"
      >
        <X className="h-5 w-5" />
      </button>
      <button
        type="button"
        onClick={(e) => {
          e.stopPropagation();
          prev();
        }}
        aria-label="Photo précédente"
        className="absolute left-4 top-1/2 flex h-12 w-12 -translate-y-1/2 items-center justify-center border border-white/15 text-cream transition-colors hover:border-gold hover:text-gold md:left-8"
      >
        <ChevronLeft className="h-5 w-5" />
      </button>
      <button
        type="button"
        onClick={(e) => {
          e.stopPropagation();
          next();
        }}
        aria-label="Photo suivante"
        className="absolute right-4 top-1/2 flex h-12 w-12 -translate-y-1/2 items-center justify-center border border-white/15 text-cream transition-colors hover:border-gold hover:text-gold md:right-8"
      >
        <ChevronRight className="h-5 w-5" />
      </button>

      <figure className="lightbox-frame flex max-h-full w-full max-w-4xl flex-col items-center gap-5" onClick={(e) => e.stopPropagation()}>
        <div className="aspect-[4/5] max-h-[72vh] w-auto overflow-hidden">
          <MediaFrame src={item.image} alt={item.alt} loading="eager" />
        </div>
        <figcaption className="font-display text-2xl italic text-champagne">{item.title}</figcaption>
      </figure>
    </div>
  );
}
