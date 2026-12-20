import { activities, brand } from '../data/site';
import { useScrollStagger } from '../hooks/useScrollStagger';
import MediaFrame from './MediaFrame';
import Reveal from './Reveal';
import SplitText from './SplitText';

/** Section 2 : identité et savoir-faire du salon. */
export default function Universe() {
  const textRef = useScrollStagger<HTMLDivElement>('.stagger-item');

  return (
    <section id="univers" aria-labelledby="univers-title" className="relative px-6 py-32 lg:px-12 lg:py-48">
      <div className="mx-auto grid max-w-[1600px] gap-16 lg:grid-cols-12 lg:gap-12">
        <div ref={textRef} className="lg:col-span-5 lg:pt-16">
          <p className="stagger-item mb-8 text-[0.7rem] uppercase tracking-[0.4em] text-gold">Notre univers</p>
          <SplitText
            as="h2"
            id="univers-title"
            text="Bien plus qu'une coiffure, une signature."
            className="font-display text-5xl leading-[1.02] text-cream md:text-6xl lg:text-7xl"
          />
          <div className="stagger-item mt-10 max-w-md space-y-6 text-base leading-relaxed text-mist">
            <p>
              STYL HAIR est un salon de coiffure afro installé au 5 rue d'Alsace, au cœur de Montpellier. Chaque
              rendez-vous commence par l'écoute : comprendre votre cheveu, vos envies et votre quotidien.
            </p>
            <p>
              Du tressage à la coiffure sur mesure, notre savoir-faire est pensé pour une coiffure qui vous ressemble
              et que vous aimez porter.
            </p>
          </div>
          <ul className="stagger-item mt-10 flex flex-wrap gap-3" aria-label="Activités du salon">
            {activities.map((a) => (
              <li
                key={a}
                className="border border-rose/30 bg-rose/10 px-4 py-2 text-[0.65rem] uppercase tracking-[0.2em] text-rose transition-colors hover:bg-rose hover:text-ink"
              >
                {a}
              </li>
            ))}
          </ul>
        </div>

        <div className="relative lg:col-span-6 lg:col-start-7">
          <Reveal className="aspect-[4/5] w-full">
            <div className="h-full w-full">
              <MediaFrame
                alt="Photographie éditoriale d'une coiffure afro au salon STYL HAIR"
                label="Savoir-faire"
                src="/images/univers.png"
              />
            </div>
          </Reveal>
          <p className="absolute -bottom-6 left-6 bg-ink px-5 py-3 font-display text-lg italic text-champagne md:left-auto md:right-8">
            {brand.slogan}
          </p>
        </div>
      </div>
    </section>
  );
}
