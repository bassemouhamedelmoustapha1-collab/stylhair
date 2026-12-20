import { useLayoutEffect, useRef } from 'react';
import { ArrowUpRight } from 'lucide-react';
import { expertises } from '../data/site';
import { gsap, prefersReducedMotion } from '../lib/gsap';
import { navigate, prestationPath } from '../lib/router';
import MediaFrame from './MediaFrame';
import SplitText from './SplitText';

/**
 * Section 3 : cartes d'expertises.
 * Sur ordinateur, les cartes défilent horizontalement pendant que la section reste épinglée.
 * Sur mobile et tablette, elles s'empilent.
 */
export default function Expertises() {
  const sectionRef = useRef<HTMLElement>(null);
  const trackRef = useRef<HTMLDivElement>(null);

  useLayoutEffect(() => {
    const section = sectionRef.current;
    const track = trackRef.current;
    if (!section || !track || prefersReducedMotion()) return;

    const mm = gsap.matchMedia();
    mm.add('(min-width: 1024px)', () => {
      const distance = () => Math.max(0, track.scrollWidth - window.innerWidth);
      const tween = gsap.to(track, {
        x: () => -distance(),
        ease: 'none',
        scrollTrigger: {
          trigger: section,
          start: 'top top',
          end: () => `+=${distance()}`,
          pin: true,
          scrub: 0.8,
          invalidateOnRefresh: true,
          anticipatePin: 1,
        },
      });
      return () => {
        tween.kill();
      };
    });

    return () => mm.revert();
  }, []);

  return (
    <section
      id="expertises"
      ref={sectionRef}
      aria-labelledby="expertises-title"
      className="relative overflow-hidden border-t border-white/5 py-24 lg:flex lg:h-screen lg:flex-col lg:justify-center lg:py-0"
    >
      <div className="mx-auto w-full max-w-[1600px] px-6 lg:px-12">
        <div className="mb-14 flex flex-col gap-6 md:flex-row md:items-end md:justify-between">
          <div>
            <p className="mb-6 text-[0.7rem] uppercase tracking-[0.4em] text-gold">Savoir-faire</p>
            <SplitText
              as="h2"
              id="expertises-title"
              text="Nos expertises"
              className="font-display text-5xl text-cream md:text-7xl"
            />
          </div>
          <p className="max-w-sm text-sm leading-relaxed text-mist">
            Tresses, box braids, lissages et perruques : chaque coiffure est réalisée avec la même exigence de finition.
          </p>
        </div>
      </div>

      <div
        ref={trackRef}
        className="flex flex-col gap-8 px-6 will-change-transform lg:w-max lg:flex-row lg:px-12"
      >
        {expertises.map((item) => (
          <article
            key={item.id}
            className="group relative flex w-full flex-col border border-white/10 bg-ink-soft transition-[transform,box-shadow,border-color] duration-700 ease-[cubic-bezier(0.16,1,0.3,1)] hover:-translate-y-3 hover:border-gold/40 hover:shadow-[0_40px_90px_-30px_rgba(198,164,108,0.35)] lg:h-[72vh] lg:w-[30rem] lg:shrink-0"
          >
            <div className="relative h-72 overflow-hidden lg:h-[52%]" data-cursor="Voir">
              <div className="h-full w-full transition-transform duration-[1.4s] ease-[cubic-bezier(0.16,1,0.3,1)] group-hover:scale-110">
                <MediaFrame src={item.image} alt={`${item.title} au salon STYL HAIR`} label={item.number} />
              </div>
            </div>
            <div className="flex flex-1 flex-col justify-between p-8">
              <div>
                <p className="mb-3 font-display text-4xl text-terracotta">{item.number}</p>
                <h3 className="font-display text-3xl text-cream">{item.title}</h3>
                <p className="mt-4 text-sm leading-relaxed text-mist">{item.text}</p>
              </div>
              <a
                href={prestationPath(item.id)}
                onClick={(e) => {
                  e.preventDefault();
                  navigate(prestationPath(item.id));
                }}
                className="mt-8 inline-flex items-center gap-2 text-[0.65rem] uppercase tracking-[0.28em] text-champagne transition-colors hover:text-gold"
              >
                Découvrir la prestation
                <ArrowUpRight className="h-4 w-4 transition-transform duration-500 group-hover:translate-x-1 group-hover:-translate-y-1" />
              </a>
            </div>
          </article>
        ))}
      </div>
    </section>
  );
}
