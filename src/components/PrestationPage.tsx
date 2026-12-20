import { useEffect } from 'react';
import { ArrowLeft, ArrowUpRight, Phone } from 'lucide-react';
import { brand, expertises, prestationPrices, type Expertise } from '../data/site';
import { HOME_TITLE, goHome } from '../lib/router';
import MediaFrame from './MediaFrame';

/** Page détaillée d'une prestation : description, photo, tarif et prise de rendez-vous. */
export default function PrestationPage({ id }: { id: string }) {
  const item: Expertise | undefined = expertises.find((e) => e.id === id);

  useEffect(() => {
    if (!item) return;
    document.title = `${item.title} à Montpellier | STYL HAIR`;
    return () => {
      document.title = HOME_TITLE;
    };
  }, [item]);

  if (!item) {
    return (
      <section className="flex min-h-screen flex-col items-center justify-center gap-6 bg-ink px-6 text-center">
        <h1 className="font-display text-4xl text-cream">Prestation introuvable</h1>
        <a href="/#expertises" className="text-[0.7rem] uppercase tracking-[0.3em] text-gold">
          Retour aux prestations
        </a>
      </section>
    );
  }

  const price = prestationPrices[item.id] ?? 'Tarif sur demande';

  return (
    <section aria-labelledby="prestation-title" className="bg-ink px-6 pb-32 pt-32 lg:px-12 lg:pt-40">
      <div className="mx-auto max-w-[1600px]">
        <a
          href="/#expertises"
          onClick={(e) => {
            e.preventDefault();
            goHome('expertises');
          }}
          className="inline-flex items-center gap-3 text-[0.65rem] uppercase tracking-[0.25em] text-mist transition-colors hover:text-gold"
        >
          <ArrowLeft className="h-4 w-4" />
          Retour aux prestations
        </a>

        <div className="mt-12 grid gap-12 lg:grid-cols-2 lg:gap-20">
          <div className="relative aspect-[4/5] overflow-hidden border border-white/10">
            <div className="h-full w-full">
              <MediaFrame src={item.image} alt={`${item.title} au salon STYL HAIR`} label={item.number} />
            </div>
          </div>

          <div className="flex flex-col">
            <p className="font-display text-4xl text-terracotta">{item.number}</p>
            <h1 id="prestation-title" className="mt-4 font-display text-4xl leading-tight text-cream md:text-6xl">
              {item.title}
            </h1>
            <p className="mt-8 max-w-xl text-base leading-relaxed text-mist">{item.text}</p>
            <p className="mt-8 font-display text-3xl text-champagne">{price}</p>

            <div className="mt-10 border-t border-white/10 pt-10">
              <a
                href="#rendez-vous"
                onClick={(e) => {
                  e.preventDefault();
                  goHome('rendez-vous');
                }}
                className="inline-flex items-center justify-center gap-3 bg-gold px-10 py-5 text-[0.7rem] uppercase tracking-[0.3em] text-ink transition-colors hover:bg-cream"
              >
                Prendre rendez-vous
                <ArrowUpRight className="h-4 w-4" />
              </a>
              <a
                href={brand.phoneHref}
                className="mt-6 inline-flex items-center gap-3 font-display text-2xl text-champagne"
              >
                <Phone className="h-5 w-5 text-gold" />
                {brand.phoneDisplay}
              </a>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
