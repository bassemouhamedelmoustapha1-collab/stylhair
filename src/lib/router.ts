import { useEffect, useState } from 'react';
import { scrollToId } from './scroll';

export const HOME_TITLE = 'STYL HAIR | Coiffeur afro et tresses à Montpellier';

/** Chemin courant (ex. "/" ou "/produits/cantu-repair-cream"), mis à jour à chaque navigation. */
export function usePathname(): string {
  const [path, setPath] = useState(window.location.pathname);
  useEffect(() => {
    const onChange = () => setPath(window.location.pathname);
    window.addEventListener('popstate', onChange);
    return () => window.removeEventListener('popstate', onChange);
  }, []);
  return path;
}

/** Change de page sans rechargement. */
export function navigate(to: string) {
  if (window.location.pathname === to) return;
  window.history.pushState({}, '', to);
  window.dispatchEvent(new PopStateEvent('popstate'));
}

export function productPath(id: string): string {
  return `/produits/${id}`;
}

export function prestationPath(id: string): string {
  return `/prestations/${id}`;
}

/** Renvoie l'identifiant de la prestation si le chemin est une page prestation, sinon null. */
export function matchPrestationPath(path: string): string | null {
  const m = /^\/prestations\/([^/]+)\/?$/.exec(path);
  return m ? decodeURIComponent(m[1]) : null;
}

/** Renvoie l'identifiant du produit si le chemin est une page produit, sinon null. */
export function matchProductPath(path: string): string | null {
  const m = /^\/produits\/([^/]+)\/?$/.exec(path);
  return m ? decodeURIComponent(m[1]) : null;
}

/** Va à une section de l'accueil. Depuis une page produit, revient d'abord à l'accueil. */
export function goHome(sectionId = 'accueil') {
  if (window.location.pathname === '/') {
    scrollToId(sectionId);
    return;
  }
  navigate('/');
  window.setTimeout(() => scrollToId(sectionId), 500);
}
