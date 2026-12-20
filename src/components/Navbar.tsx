import { useEffect, useLayoutEffect, useRef, useState } from 'react';
import { Menu, Phone, ShoppingBag, X } from 'lucide-react';
import { useCart } from '../lib/cart';
import { gsap, prefersReducedMotion } from '../lib/gsap';
import { setScrollLocked } from '../lib/scroll';
import { goHome, navigate } from '../lib/router';
import { brand, navItems } from '../data/site';
import Logo from './Logo';
import MagneticButton from './MagneticButton';

/** Barre de navigation sticky (se masque en descendant, revient en remontant) et menu plein écran. */
export default function Navbar() {
  const [scrolled, setScrolled] = useState(false);
  const [hidden, setHidden] = useState(false);
  const [open, setOpen] = useState(false);
  const menuRef = useRef<HTMLDivElement>(null);
  const lastY = useRef(0);
  const { count } = useCart();

  useEffect(() => {
    const onScroll = () => {
      const y = window.scrollY;
      setScrolled(y > 40);
      setHidden(y > lastY.current && y > 360);
      lastY.current = y;
    };
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && setOpen(false);
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [open]);

  useLayoutEffect(() => {
    const menu = menuRef.current;
    if (!menu) return;
    setScrollLocked(open);

    if (prefersReducedMotion()) {
      gsap.set(menu, { autoAlpha: open ? 1 : 0 });
      return;
    }

    const tl = gsap.timeline();
    if (open) {
      tl.set(menu, { autoAlpha: 1 })
        .fromTo(
          menu,
          { clipPath: 'circle(0% at 100% 0%)' },
          { clipPath: 'circle(150% at 100% 0%)', duration: 0.9, ease: 'expo.inOut' },
        )
        .fromTo(
          menu.querySelectorAll('.menu-item'),
          { yPercent: 110, opacity: 0 },
          { yPercent: 0, opacity: 1, duration: 0.8, ease: 'expo.out', stagger: 0.07 },
          '-=0.5',
        );
    } else {
      tl.to(menu, { clipPath: 'circle(0% at 100% 0%)', duration: 0.7, ease: 'expo.inOut' }).set(menu, {
        autoAlpha: 0,
      });
    }
    return () => {
      tl.kill();
    };
  }, [open]);

  const goTo = (id: string) => {
    setOpen(false);
    window.setTimeout(() => goHome(id), 350);
  };

  return (
    <>
      <header
        className={`fixed inset-x-0 top-0 z-40 transition-[transform,background-color,border-color] duration-500 ${
          hidden && !open ? '-translate-y-full' : 'translate-y-0'
        } ${scrolled ? 'border-b border-white/5 bg-ink/95 md:bg-ink/80 md:backdrop-blur-md' : 'border-b border-transparent'}`}
      >
        <div className="mx-auto flex h-20 max-w-[1600px] items-center justify-between px-6 lg:px-12">
          <a href="#accueil" aria-label="STYL HAIR, retour à l'accueil" onClick={(e) => { e.preventDefault(); goHome('accueil'); }}>
            <Logo />
          </a>

          <nav aria-label="Navigation principale" className="hidden xl:block">
            <ul className="flex items-center gap-8 whitespace-nowrap text-[0.68rem] uppercase tracking-[0.24em] text-cream/80 2xl:gap-10">
              {navItems.map((item) => (
                <li key={item.id}>
                  <a
                    href={`#${item.id}`}
                    className="nav-link transition-colors hover:text-gold"
                    onClick={(e) => {
                      e.preventDefault();
                      goHome(item.id);
                    }}
                  >
                    {item.label}
                  </a>
                </li>
              ))}
            </ul>
          </nav>

          <div className="flex items-center gap-4">
            <MagneticButton
              href="#rendez-vous"
              className="hidden whitespace-nowrap border border-gold/60 px-6 py-3 text-[0.65rem] uppercase tracking-[0.25em] text-cream transition-colors duration-500 hover:bg-gold hover:text-ink xl:inline-flex"
            >
              Prendre rendez-vous
            </MagneticButton>
            <a
              href="/panier"
              onClick={(e) => {
                e.preventDefault();
                navigate('/panier');
              }}
              aria-label={`Panier, ${count} article${count > 1 ? 's' : ''}`}
              className="relative flex h-11 w-11 items-center justify-center border border-white/15 text-cream transition-colors hover:border-gold hover:text-gold"
            >
              <ShoppingBag className="h-5 w-5" />
              {count > 0 && (
                <span className="absolute -right-2 -top-2 flex h-5 min-w-5 items-center justify-center rounded-full bg-gold px-1 text-[0.6rem] font-semibold text-ink">
                  {count}
                </span>
              )}
            </a>
            <button
              type="button"
              onClick={() => setOpen(true)}
              aria-label="Ouvrir le menu"
              aria-expanded={open}
              aria-controls="menu-plein-ecran"
              className="flex h-11 w-11 items-center justify-center border border-white/15 xl:hidden"
            >
              <Menu className="h-5 w-5" />
            </button>
          </div>
        </div>
      </header>

      <div
        id="menu-plein-ecran"
        ref={menuRef}
        role="dialog"
        aria-modal="true"
        aria-label="Menu"
        className="invisible fixed inset-0 z-50 flex flex-col bg-ink"
        style={{ clipPath: 'circle(0% at 100% 0%)' }}
      >
        <div className="flex h-20 items-center justify-between px-6">
          <Logo />
          <button
            type="button"
            onClick={() => setOpen(false)}
            aria-label="Fermer le menu"
            className="flex h-11 w-11 items-center justify-center border border-white/15"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <nav aria-label="Menu mobile" className="flex flex-1 flex-col justify-center gap-2 px-6">
          {navItems.map((item) => (
            <div key={item.id} className="overflow-hidden">
              <a
                href={`#${item.id}`}
                onClick={(e) => {
                  e.preventDefault();
                  goTo(item.id);
                }}
                className="menu-item block font-display text-5xl leading-tight text-cream transition-colors hover:text-gold"
              >
                {item.label}
              </a>
            </div>
          ))}
        </nav>

        <div className="space-y-6 border-t border-white/10 px-6 py-8 text-sm text-mist">
          <p className="menu-item">
            {brand.street}, {brand.postalCode} {brand.city}
          </p>
          <a href={brand.phoneHref} className="menu-item flex items-center gap-3 font-display text-2xl text-champagne">
            <Phone className="h-5 w-5 text-gold" /> {brand.phoneDisplay}
          </a>
        </div>
      </div>
    </>
  );
}
