import { CalendarDays, MapPin, Navigation, Phone } from 'lucide-react';
import { brand } from '../data/site';
import { useScrollStagger } from '../hooks/useScrollStagger';
import SplitText from './SplitText';

/** Section 7 : rendez-vous. Pas de réservation en ligne : le téléphone sert de moyen de réservation. */
export default function Booking() {
  const ref = useScrollStagger<HTMLDivElement>('.stagger-item');

  return (
    <div id="rendez-vous" className="relative overflow-hidden bg-rose px-6 py-24 text-ink lg:px-12 lg:py-32">
      <div ref={ref} className="mx-auto grid max-w-[1600px] gap-16 lg:grid-cols-12 lg:items-end">
        <div className="lg:col-span-7">
          <p className="stagger-item mb-6 text-[0.7rem] uppercase tracking-[0.4em] text-ink/70">Rendez-vous</p>
          <SplitText
            as="h2"
            text="Prenez rendez-vous"
            className="font-display text-[clamp(3.5rem,10vw,9.5rem)] leading-[0.9] text-ink"
          />
          <p className="stagger-item mt-8 max-w-md text-base leading-relaxed text-ink/80">
            Pour réserver votre coiffure, appelez directement le salon. Notre équipe vous répond et fixe avec vous le
            créneau qui vous convient.
          </p>
        </div>

        <div className="stagger-item space-y-10 lg:col-span-5">
          <a
            href={brand.phoneHref}
            aria-label={`Appeler STYL HAIR au ${brand.phoneDisplay}`}
            className="group flex items-center gap-4 font-display text-5xl leading-none text-ink md:text-6xl"
          >
            <Phone className="h-10 w-10 shrink-0 transition-transform duration-500 group-hover:rotate-12" />
            <span className="underline decoration-ink/30 underline-offset-[10px] transition-colors group-hover:decoration-ink">
              {brand.phoneDisplay}
            </span>
          </a>

          <div className="flex flex-wrap gap-4">
            <a
              href={brand.phoneHref}
              className="inline-flex items-center justify-center gap-3 whitespace-nowrap bg-ink px-7 py-5 text-[0.65rem] uppercase tracking-[0.25em] text-cream transition-colors duration-500 hover:bg-ink/85"
            >
              <CalendarDays className="h-4 w-4" />
              Réserver par téléphone
            </a>
            <a
              href={brand.googleDirectionsUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center justify-center gap-3 whitespace-nowrap border border-ink/40 px-7 py-5 text-[0.65rem] uppercase tracking-[0.25em] text-ink transition-colors duration-500 hover:border-ink hover:bg-ink/5"
            >
              <Navigation className="h-4 w-4" />
              Itinéraire
            </a>
          </div>

          <address className="flex items-start gap-3 not-italic text-ink/85">
            <MapPin className="mt-1 h-5 w-5 shrink-0" />
            <span>
              {brand.street}
              <br />
              {brand.postalCode} {brand.city}
            </span>
          </address>
        </div>
      </div>
    </div>
  );
}
