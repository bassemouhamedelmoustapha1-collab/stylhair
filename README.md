# STYL HAIR : site vitrine

React + TypeScript + Vite + Tailwind CSS v4 + GSAP / ScrollTrigger + Lenis + Lucide.

## Commandes

```powershell
npm install
npm run dev        # développement (http://localhost:5173)
npm run build      # vérification TypeScript + build de production dans dist/
npm run preview    # prévisualiser le build
```

## Où modifier le contenu

Tout le contenu est dans `src/data/site.ts` :

- `brand` : adresse, téléphone, lien d'avis Google, itinéraire, réseaux sociaux (liste vide = non affichés).
- `expertises` : les 6 cartes de la section Expertises. Renseigner `image` avec un chemin (ex. `/images/box-braids.jpg`).
- `galleryItems` : photos de la galerie (`image`).
- `products` : le coin produits. Remplacer les catégories génériques par la gamme réelle du salon.
- `reviews` : témoignages réels uniquement. Tant que la liste est vide, la section renvoie vers les avis Google.
- `footerLegal` : raison sociale, SIRET, responsable de publication, hébergeur (à compléter).

## Photos

Déposer les photos dans `public/images/` puis renseigner les chemins dans `src/data/site.ts`.
Sans chemin, un visuel de remplacement sobre est affiché (`src/components/MediaFrame.tsx`).
Pour la Hero, passer `src` dans `src/components/Hero.tsx`.

## SEO

- Métadonnées, Open Graph et Schema.org `HairSalon` : `index.html`.
- `public/sitemap.xml` et `public/robots.txt` : mettre à jour le domaine si besoin.
- Les photos doivent être exportées en WebP/AVIF avant mise en ligne.

## Accessibilité et mouvement

- `prefers-reduced-motion` : animations désactivées, défilement natif, curseur personnalisé masqué.
- Curseur personnalisé uniquement sur souris (`pointer: fine`).
