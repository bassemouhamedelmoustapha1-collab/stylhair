import type { MouseEvent } from 'react';
import { brand, footerLegal, navItems } from '../data/site';
import { legalPages } from '../data/legal';
import { navigate } from '../lib/router';
import { scrollToId } from '../lib/scroll';
import Logo from './Logo';

const go = (id: string) => (e: MouseEvent<HTMLAnchorElement>) => {
  e.preventDefault();
  scrollToId(id);
};

/** Footer : logo, coordonnées, réseaux, navigation et mentions légales. */
export default function Footer() {
  return (
    <footer className="border-t border-white/10 px-6 pb-10 pt-20 lg:px-12">
      <div className="mx-auto grid max-w-[1600px] gap-14 md:grid-cols-2 lg:grid-cols-4">
        <div>
          <a href="#accueil" aria-label="STYL HAIR, retour en haut de page" onClick={go('accueil')}>
            <Logo />
          </a>
          <p className="mt-6 max-w-xs font-display text-lg italic text-champagne">{brand.slogan}</p>
        </div>

        <div>
          <h2 className="mb-6 text-[0.65rem] uppercase tracking-[0.3em] text-gold">Coordonnées</h2>
          <address className="space-y-4 text-sm not-italic text-mist">
            <p>
              {brand.street}
              <br />
              {brand.postalCode} {brand.city}
            </p>
            <a href={brand.phoneHref} className="nav-link inline-block text-cream">
              {brand.phoneDisplay}
            </a>
          </address>
        </div>

        <div>
          <h2 className="mb-6 text-[0.65rem] uppercase tracking-[0.3em] text-gold">Navigation</h2>
          <ul className="space-y-3 text-sm text-mist">
            {navItems.map((item) => (
              <li key={item.id}>
                <a href={`#${item.id}`} onClick={go(item.id)} className="nav-link transition-colors hover:text-cream">
                  {item.label}
                </a>
              </li>
            ))}
          </ul>
        </div>

        <div>
          <h2 className="mb-6 text-[0.65rem] uppercase tracking-[0.3em] text-gold">Suivez-nous</h2>
          {brand.socials.length > 0 ? (
            <ul className="space-y-3 text-sm text-mist">
              {brand.socials.map((s) => (
                <li key={s.href}>
                  <a href={s.href} target="_blank" rel="noopener noreferrer" className="nav-link transition-colors hover:text-cream">
                    {s.label}
                  </a>
                </li>
              ))}
            </ul>
          ) : (
            <p className="text-sm text-mist">Retrouvez-nous sur Google.</p>
          )}
          <a
            href={brand.googleReviewsUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="nav-link mt-6 inline-block text-sm text-cream"
          >
            Avis Google
          </a>
        </div>
      </div>

      <div id="mentions-legales" className="mx-auto mt-20 max-w-[1600px] border-t border-white/10 pt-10 text-xs leading-relaxed text-mist/80">
        <h2 className="mb-4 text-[0.65rem] uppercase tracking-[0.3em] text-gold">Mentions légales</h2>
        <p>
          Éditeur du site : {footerLegal.company}, {footerLegal.legalForm}. Siège social : {footerLegal.headOffice}.{' '}
          {footerLegal.registration}.
        </p>
        <p className="mt-3">
          Salon : {brand.street}, {brand.postalCode} {brand.city}, {brand.phoneDisplay}.
        </p>
        <p className="mt-3">
          Responsable de la publication : {footerLegal.director}. Hébergement : {footerLegal.host}.
        </p>
        <p className="mt-3">Les contenus de ce site (textes, visuels, mise en page) sont protégés. Toute reproduction sans autorisation est interdite.</p>
        <nav aria-label="Pages légales" className="mt-6 flex flex-wrap gap-x-8 gap-y-3 uppercase tracking-[0.2em] text-mist">
          {legalPages.map((l) => (
            <a
              key={l.id}
              href={`/${l.id}`}
              onClick={(e) => {
                e.preventDefault();
                navigate(`/${l.id}`);
              }}
              className="transition-colors hover:text-gold"
            >
              {l.title}
            </a>
          ))}
        </nav>
      </div>

      <div className="mx-auto mt-12 flex max-w-[1600px] flex-col gap-4 border-t border-white/10 pt-8 text-[0.6rem] uppercase tracking-[0.25em] text-mist md:flex-row md:justify-between">
        <p>© 2026 STYL HAIR · Montpellier</p>
        <a href="#mentions-legales" className="nav-link w-fit text-mist hover:text-cream">
          Mentions légales
        </a>
      </div>
    </footer>
  );
}
