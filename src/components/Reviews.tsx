import { ArrowUpRight, Star } from 'lucide-react';
import { brand, reviews } from '../data/site';
import { useScrollStagger } from '../hooks/useScrollStagger';
import SplitText from './SplitText';

/**
 * Avis clients : affiche uniquement les témoignages réels saisis dans `data/site.ts`.
 * Le lien vers les avis Google est toujours présent.
 */
export default function Reviews() {
  const ref = useScrollStagger<HTMLDivElement>('.stagger-item');

  return (
    <section id="avis" aria-labelledby="avis-title" className="px-6 py-32 lg:px-12 lg:py-40">
      <div ref={ref} className="mx-auto max-w-[1600px]">
        <p className="stagger-item mb-6 text-[0.7rem] uppercase tracking-[0.4em] text-gold">Avis clients</p>
        <SplitText as="h2" id="avis-title" text="Elles en parlent" className="font-display text-5xl text-cream md:text-7xl" />

        {reviews.length > 0 && (
          <ul className="mt-16 grid gap-6 md:grid-cols-2 lg:grid-cols-3">
            {reviews.map((r, i) => (
              <li key={i} className="stagger-item border border-white/10 bg-ink-soft p-8">
                <div className="mb-5 flex gap-1 text-gold" aria-label="Avis">
                  {Array.from({ length: 5 }).map((_, s) => (
                    <Star key={s} className="h-4 w-4 fill-current" />
                  ))}
                </div>
                <blockquote className="font-display text-xl italic leading-relaxed text-cream">« {r.text} »</blockquote>
                <p className="mt-6 text-[0.65rem] uppercase tracking-[0.25em] text-mist">
                  {r.author}
                  {r.date ? ` · ${r.date}` : ''}
                </p>
              </li>
            ))}
          </ul>
        )}

        <div className="stagger-item mt-16 flex flex-col gap-8 border border-gold/30 p-10 md:flex-row md:items-center md:justify-between lg:p-14">
          <p className="max-w-xl font-display text-2xl leading-snug text-champagne md:text-3xl">
            Retrouvez l'ensemble des avis de nos clientes sur Google.
          </p>
          <a
            href={brand.googleReviewsUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="group inline-flex shrink-0 items-center gap-3 border border-gold px-8 py-5 text-[0.7rem] uppercase tracking-[0.3em] text-cream transition-colors duration-500 hover:bg-gold hover:text-ink"
          >
            Voir les avis Google
            <ArrowUpRight className="h-4 w-4 transition-transform duration-500 group-hover:rotate-45" />
          </a>
        </div>
      </div>
    </section>
  );
}
