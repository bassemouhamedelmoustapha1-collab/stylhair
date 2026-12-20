import { useEffect, useLayoutEffect, useRef } from 'react';
import { ArrowUpRight } from 'lucide-react';
import { gsap, prefersReducedMotion } from '../lib/gsap';
import { brand } from '../data/site';
import MediaFrame from './MediaFrame';
import MagneticButton from './MagneticButton';
import SplitText from './SplitText';

type HeroProps = { ready: boolean };

/** Accueil plein écran : grande photo en parallaxe, titre monumental, réservation. */
export default function Hero({ ready }: HeroProps) {
  const sectionRef = useRef<HTMLElement>(null);
  const mediaRef = useRef<HTMLDivElement>(null);
  const contentRef = useRef<HTMLDivElement>(null);

  // Parallaxe de la photo et léger recul du texte pendant le défilement
  useLayoutEffect(() => {
    const section = sectionRef.current;
    if (!section || prefersReducedMotion()) return;

    const ctx = gsap.context(() => {
      gsap.to(mediaRef.current, {
        yPercent: 22,
        ease: 'none',
        scrollTrigger: { trigger: section, start: 'top top', end: 'bottom top', scrub: true },
      });
      gsap.to(contentRef.current, {
        yPercent: -18,
        opacity: 0.2,
        ease: 'none',
        scrollTrigger: { trigger: section, start: 'top top', end: 'bottom top', scrub: true },
      });
    }, section);

    return () => ctx.revert();
  }, []);

  // Entrée d'accueil, une fois le loader retiré
  useEffect(() => {
    const section = sectionRef.current;
    if (!ready || !section || prefersReducedMotion()) return;

    const tl = gsap.timeline({ defaults: { ease: 'expo.out' } });
    tl.fromTo(mediaRef.current, { scale: 1.2, opacity: 0 }, { scale: 1, opacity: 1, duration: 2.4, ease: 'power3.out' }, 0)
      .fromTo(section.querySelectorAll('.hero-reveal'), { y: 40, opacity: 0 }, { y: 0, opacity: 1, duration: 1.2, stagger: 0.12 }, 0.7);

    return () => {
      tl.kill();
    };
  }, [ready]);

  return (
    <section
      id="accueil"
      ref={sectionRef}
      aria-labelledby="hero-title"
      className="grain relative flex h-[100svh] min-h-[640px] items-end overflow-hidden bg-ink"
    >
      <div ref={mediaRef} className="absolute inset-0 will-change-transform">
        <MediaFrame
          src="/images/hero.png"
          loading="eager"
          alt="Coiffure afro signature de STYL HAIR à Montpellier"
          label="Tresses · Box braids · Lissages"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-ink via-ink/50 to-ink/20" />
        <div className="absolute inset-0 bg-gradient-to-r from-ink/70 via-transparent to-transparent" />
        <div className="absolute -right-24 top-1/4 h-[60vh] w-[60vh] rounded-full bg-[radial-gradient(circle,rgba(201,112,79,0.3)_0%,transparent_70%)]" />
        <div className="absolute -left-20 bottom-0 h-[50vh] w-[50vh] rounded-full bg-[radial-gradient(circle,rgba(232,180,174,0.22)_0%,transparent_70%)]" />
      </div>

      <span
        aria-hidden="true"
        className="hero-reveal pointer-events-none absolute right-[-4vw] top-1/2 -translate-y-1/2 select-none font-display text-[40vw] leading-none text-transparent [-webkit-text-stroke:1px_rgba(216,195,165,0.12)] lg:text-[32vw]"
      >
        SH
      </span>

      <div ref={contentRef} className="relative z-10 w-full px-6 pb-16 pt-32 lg:px-12 lg:pb-20">
        <p className="hero-reveal mb-6 text-[0.7rem] uppercase tracking-[0.4em] text-gold">Coiffure afro · Montpellier</p>

        <SplitText
          as="h1"
          id="hero-title"
          text="STYL HAIR"
          play={ready}
          className="font-display text-[clamp(4rem,21vw,20rem)] leading-[0.82] tracking-[-0.01em] text-cream"
        />

        <div className="mt-10 flex flex-col gap-8 lg:flex-row lg:items-end lg:justify-between">
          <p className="hero-reveal font-display text-2xl italic text-champagne md:text-3xl">{brand.slogan}</p>

          <MagneticButton
            href="#rendez-vous"
            className="hero-reveal group inline-flex items-center justify-center gap-3 border border-gold bg-gold/0 px-8 py-5 text-[0.7rem] uppercase tracking-[0.3em] text-cream transition-colors duration-500 hover:bg-gold hover:text-ink"
          >
            Prendre rendez-vous
            <ArrowUpRight className="h-4 w-4 transition-transform duration-500 group-hover:rotate-45" />
          </MagneticButton>
        </div>
      </div>

      <a
        href="#univers"
        aria-label="Découvrir le salon"
        className="hero-reveal absolute right-6 top-1/2 z-10 hidden -translate-y-1/2 flex-col items-center gap-3 text-[0.55rem] uppercase tracking-[0.35em] text-mist [writing-mode:vertical-rl] md:flex lg:right-12"
      >
        <span className="relative block h-16 w-px overflow-hidden bg-white/15">
          <span className="scroll-line absolute inset-0 bg-gold" />
        </span>
        Défiler
      </a>
    </section>
  );
}
