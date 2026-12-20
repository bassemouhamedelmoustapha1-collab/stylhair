import { useLayoutEffect, useRef } from 'react';
import { gsap, prefersReducedMotion } from '../lib/gsap';
import { useScrollStagger } from '../hooks/useScrollStagger';
import MediaFrame from './MediaFrame';
import Reveal from './Reveal';
import SplitText from './SplitText';

const pillars = [
  { title: 'Écouter', text: 'Prendre le temps de comprendre vos envies, votre cheveu et votre quotidien.' },
  { title: 'Conseiller', text: 'Choisir ensemble la coiffure et les gestes les plus adaptés.' },
  { title: 'Finir', text: 'Soigner chaque détail, jusqu’au résultat que vous emportez.' },
];

/** Section 5 : grande photo éditoriale et présentation de l'expérience STYL HAIR. */
export default function Experience() {
  const mediaRef = useRef<HTMLDivElement>(null);
  const sectionRef = useRef<HTMLElement>(null);
  const textRef = useScrollStagger<HTMLDivElement>('.stagger-item');

  useLayoutEffect(() => {
    const section = sectionRef.current;
    if (!section || prefersReducedMotion()) return;
    const ctx = gsap.context(() => {
      gsap.fromTo(
        mediaRef.current,
        { yPercent: -10 },
        { yPercent: 10, ease: 'none', scrollTrigger: { trigger: section, start: 'top bottom', end: 'bottom top', scrub: true } },
      );
    }, section);
    return () => ctx.revert();
  }, []);

  return (
    <section id="salon" ref={sectionRef} aria-labelledby="salon-title" className="relative overflow-hidden px-6 py-32 lg:px-12 lg:py-44">
      <div className="mx-auto grid max-w-[1600px] items-center gap-16 lg:grid-cols-2 lg:gap-24">
        <Reveal className="relative h-[70vh] min-h-[460px] lg:h-[82vh]">
          <div ref={mediaRef} className="h-[120%] w-full -mt-[10%]">
            <MediaFrame src="/images/salon.png" alt="Photographie éditoriale de l'expérience STYL HAIR" label="Le salon" />
          </div>
        </Reveal>

        <div ref={textRef}>
          <p className="stagger-item mb-8 text-[0.7rem] uppercase tracking-[0.4em] text-gold">Le salon</p>
          <SplitText
            as="h2"
            id="salon-title"
            text="Une expérience à part entière."
            className="font-display text-5xl leading-[1.05] text-cream md:text-6xl"
          />
          <p className="stagger-item mt-10 max-w-lg text-base leading-relaxed text-mist">
            Au 5 rue d'Alsace, chaque visite se veut calme, attentive et soignée. Un espace pensé pour que vous vous
            sentiez à l'aise, de l'accueil jusqu'à la dernière finition.
          </p>

          <ul className="mt-14 divide-y divide-white/10 border-y border-white/10">
            {pillars.map((p) => (
              <li key={p.title} className="stagger-item grid grid-cols-[auto_1fr] gap-6 py-7">
                <span className="font-display text-2xl text-gold">{p.title}</span>
                <span className="text-sm leading-relaxed text-mist">{p.text}</span>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </section>
  );
}
