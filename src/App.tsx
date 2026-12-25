import { Suspense, lazy, useEffect, useState } from 'react';
import { ScrollTrigger, prefersReducedMotion } from './lib/gsap';
import { scrollToTop, startSmoothScroll, stopSmoothScroll } from './lib/scroll';
import { matchPrestationPath, matchProductPath, usePathname } from './lib/router';
import { legalPages } from './data/legal';
import { products } from './data/site';
import Loader from './components/Loader';
import CustomCursor from './components/CustomCursor';
import Navbar from './components/Navbar';
import Hero from './components/Hero';
import Universe from './components/Universe';
import Expertises from './components/Expertises';
import Gallery from './components/Gallery';
import Experience from './components/Experience';
import Products from './components/Products';
import ProductPage from './components/ProductPage';
import PrestationPage from './components/PrestationPage';
import LegalPage from './components/LegalPage';
import Reviews from './components/Reviews';
import Booking from './components/Booking';
import Location from './components/Location';
import Footer from './components/Footer';
import { ContactExtras, CookieBanner, FaqSection, FloatingWhatsApp } from './components/Extras';
import CartPage from './components/CartPage';
import OrderStatus from './components/OrderStatus';
import { CartProvider } from './lib/cart';

// Back-office : chargé seulement sur /admin, il n'alourdit pas la vitrine.
const AdminPage = lazy(() => import('./admin/AdminPage'));

export default function App() {
  return (
    <CartProvider>
      <Shop />
    </CartProvider>
  );
}

function Shop() {
  const [ready, setReady] = useState(false);
  const path = usePathname();
  const isHome = path === '/';
  const productId = matchProductPath(path);
  const product = productId ? products.find((p) => p.id === productId) : undefined;
  const prestationId = matchPrestationPath(path);
  const legal = legalPages.find((l) => path === `/${l.id}`);

  useEffect(() => {
    startSmoothScroll();
    const refresh = () => ScrollTrigger.refresh();
    window.addEventListener('load', refresh);
    const t = window.setTimeout(refresh, 800);
    return () => {
      window.removeEventListener('load', refresh);
      window.clearTimeout(t);
      stopSmoothScroll();
    };
  }, []);

  // Les pages secondaires ne jouent pas l'intro : elles s'affichent directement.
  useEffect(() => {
    if (!isHome) setReady(true);
  }, [isHome]);

  // Après un changement de page, on remonte en haut et on recalcule les animations de scroll.
  useEffect(() => {
    scrollToTop();
    const t = window.setTimeout(() => ScrollTrigger.refresh(), 600);
    return () => window.clearTimeout(t);
  }, [path]);

  if (path === '/admin' || path.startsWith('/admin/')) {
    return (
      <Suspense fallback={<main className="min-h-screen bg-ink" />}>
        <AdminPage />
      </Suspense>
    );
  }

  const shopRoute = path === '/panier' || path === '/commande-confirmee';
  const notFound = !isHome && !product && prestationId === null && !legal && productId === null && !shopRoute;

  return (
    <>
      {!ready && <Loader onComplete={() => setReady(true)} />}
      {!prefersReducedMotion() && <CustomCursor />}
      <Navbar />
      {isHome ? (
        <main>
          <Hero ready={ready} />
          <Universe />
          <Expertises />
          <Gallery />
          <Experience />
          <Products />
          <Reviews />
          <section id="contact" aria-label="Contact et rendez-vous">
            <Booking />
            <Location />
            <ContactExtras />
          </section>
          <FaqSection />
        </main>
      ) : (
        <main>
          {product && <ProductPage product={product} />}
          {prestationId !== null && <PrestationPage id={prestationId} />}
          {legal && <LegalPage page={legal} />}
          {path === '/panier' && <CartPage />}
          {path === '/commande-confirmee' && <OrderStatus status="confirmed" />}
          {notFound && (
            <section className="flex min-h-screen flex-col items-center justify-center gap-6 bg-ink px-6 text-center">
              <h1 className="font-display text-4xl text-cream">Page introuvable</h1>
              <a href="/" className="text-[0.7rem] uppercase tracking-[0.3em] text-gold">
                Retour à l'accueil
              </a>
            </section>
          )}
        </main>
      )}
      <Footer />
      <FloatingWhatsApp />
      <CookieBanner />
    </>
  );
}
