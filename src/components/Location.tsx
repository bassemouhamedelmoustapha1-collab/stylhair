import { brand } from '../data/site';
import { useScrollStagger } from '../hooks/useScrollStagger';
import SplitText from './SplitText';

/** Section 8 : localisation du salon sur Google Maps (carte sobre, teintée à la charte). */
export default function Location() {
  const ref = useScrollStagger<HTMLDivElement>('.stagger-item');

  return (
    <section id="localisation" aria-labelledby="localisation-title" className="px-6 py-24 lg:px-12 lg:py-32">
      <div ref={ref} className="mx-auto max-w-[1600px]">
        <div className="mb-12 flex flex-col gap-6 md:flex-row md:items-end md:justify-between">
          <div>
            <p className="stagger-item mb-6 text-[0.7rem] uppercase tracking-[0.4em] text-gold">Localisation</p>
            <SplitText as="h2" id="localisation-title" text="Venir au salon" className="font-display text-5xl text-cream md:text-7xl" />
          </div>
          <p className="stagger-item max-w-xs text-sm leading-relaxed text-mist">
            {brand.street}, {brand.postalCode} {brand.city}
          </p>
        </div>

        <div className="stagger-item relative h-[420px] w-full overflow-hidden border border-white/10 md:h-[540px]">
          <iframe
            title={`Plan d'accès : ${brand.mapsQuery}`}
            src={`https://www.google.com/maps?q=${encodeURIComponent(brand.mapsQuery)}&output=embed`}
            className="h-full w-full border-0 [filter:grayscale(1)_invert(0.92)_contrast(0.9)_sepia(0.15)]"
            loading="lazy"
            referrerPolicy="no-referrer-when-downgrade"
            allowFullScreen
          />
        </div>
      </div>
    </section>
  );
}
