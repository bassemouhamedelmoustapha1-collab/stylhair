/**
 * Contenu du site STYL HAIR.
 * Toutes les informations commerciales (prestations, tarifs, avis, réseaux)
 * doivent provenir du salon. Les champs vides restent vides : rien n'est inventé.
 */

export const brand = {
  name: 'STYL HAIR',
  slogan: 'Votre beauté, notre signature',
  url: 'https://www.stylhair34.fr/',
  street: "5 rue d'Alsace",
  postalCode: '34070',
  city: 'Montpellier',
  country: 'FR',
  phoneDisplay: '07 63 72 34 34',
  phoneHref: 'tel:+33763723434',
  mapsQuery: "STYL HAIR, 5 rue d'Alsace, 34070 Montpellier",
  /** Lien vers la fiche Google du salon. Remplacer par l'URL exacte de la fiche si besoin. */
  googleReviewsUrl:
    'https://www.google.com/maps/search/?api=1&query=STYL+HAIR+5+rue+d%27Alsace+34070+Montpellier',
  googleDirectionsUrl:
    'https://www.google.com/maps/dir/?api=1&destination=STYL+HAIR+5+rue+d%27Alsace+34070+Montpellier',
  /** Réseaux sociaux : ajouter { label, href } ; les liens vides ne sont pas affichés. */
  socials: [{ label: 'Facebook', href: 'https://www.facebook.com/styl.hair.33' }] as { label: string; href: string }[],
};

/** Activités du salon, telles que communiquées. */
export const activities = [
  'Coiffure afro',
  'Tresses africaines',
  'Box braids',
  'Tresses sénégalaises',
  'Tresses collées',
  'Lissages',
  'Perruques',
  'Produits capillaires',
];

export const navItems = [
  { label: 'Accueil', id: 'accueil' },
  { label: 'Expertises', id: 'expertises' },
  { label: 'Galerie', id: 'galerie' },
  { label: 'Le salon', id: 'salon' },
  { label: 'Produits', id: 'produits' },
  { label: 'Contact', id: 'contact' },
];

export type Expertise = {
  id: string;
  number: string;
  title: string;
  text: string;
  /** Chemin d'une photo (ex. "/images/box-braids.jpg"). Vide = visuel de remplacement. */
  image?: string;
};

export const expertises: Expertise[] = [
  {
    id: 'tresses-africaines',
    number: '01',
    title: 'Tresses africaines',
    text: 'Des tresses réalisées à la main, pensées pour sublimer votre style et respecter votre cheveu.',
    image: '/images/tresses-africaines.png',
  },
  {
    id: 'box-braids',
    number: '02',
    title: 'Box braids',
    text: 'Des box braids élégantes, du choix de la longueur au dessin de la coiffure, selon vos envies.',
    image: '/images/box-braids.jpg',
  },
  {
    id: 'tresses-senegalaises',
    number: '03',
    title: 'Tresses sénégalaises',
    text: 'Un savoir-faire précis et soigné, du tracé de la raie jusqu’à la finition.',
    image: '/images/tresses-senegalaises.jpg',
  },
  {
    id: 'tresses-collees',
    number: '04',
    title: 'Tresses collées',
    text: 'Des tresses collées au rendu net et structuré, pour une coiffure soignée du début à la fin.',
    image: '/images/tresses-collees.jpg',
  },
  {
    id: 'lissages',
    number: '05',
    title: 'Lissages',
    text: 'Un lissage réalisé avec attention, pour une chevelure souple, maîtrisée et facile à coiffer.',
    image: '/images/lissage.jpg',
  },
  {
    id: 'perruques',
    number: '06',
    title: 'Perruques',
    text: 'Des perruques posées avec soin, pour un résultat naturel et une coiffure sans compromis.',
    image: '/images/perruques.jpg',
  },
];

export type GalleryItem = {
  title: string;
  alt: string;
  /** Classes de composition asymétrique (mobile puis md+). */
  span: string;
  image?: string;
};

export const galleryItems: GalleryItem[] = [
  { title: 'Tresses africaines', alt: 'Coiffure en tresses africaines', image: '/images/tresses-africaines.png', span: 'col-span-2 row-span-2 md:col-span-3 md:row-span-2' },
  { title: 'Box braids', alt: 'Coiffure en box braids', image: '/images/box-braids.jpg', span: 'col-span-1 md:col-span-2 md:row-span-1' },
  { title: 'Tresses sénégalaises', alt: 'Coiffure en tresses sénégalaises', image: '/images/tresses-senegalaises.jpg', span: 'col-span-1 md:col-span-1 md:row-span-2' },
  { title: 'Tresses collées', alt: 'Coiffure en tresses collées', image: '/images/tresses-collees.jpg', span: 'col-span-1 md:col-span-2 md:row-span-1' },
  { title: 'Lissage', alt: 'Chevelure lissée', image: '/images/lissage.jpg', span: 'col-span-1 md:col-span-3 md:row-span-1' },
  { title: 'Perruque', alt: 'Coiffure en perruque', image: '/images/perruques.jpg', span: 'col-span-2 md:col-span-3 md:row-span-1' },
];

export type Product = {
  id: string;
  category: string;
  brand: string;
  name: string;
  size: string;
  /** Prix public relevé chez le revendeur, en euros TTC. */
  price: number;
  text: string;
  retailer: string;
  url: string;
  image?: string;
  /** Champs renseignés depuis la base Supabase (absents avec le catalogue de secours). */
  /** Prix public quand une promotion est active : `price` contient alors le prix promo. */
  regularPrice?: number;
  promoLabel?: string;
  /** Faux si toutes les variantes (ou le stock produit) sont à zéro. */
  inStock?: boolean;
  images?: string[];
  variants?: { size: string; color: string; stock: number }[];
};

/** Date du relevé des prix. */
export const productPricesDate = '19 décembre 2026';

/**
 * Coin produits : six références réelles, avec prix public relevé chez un revendeur français
 * (voir `productPricesDate`). Les prix évoluent : à mettre à jour régulièrement.
 */
export const products: Product[] = [
  { id: 'cantu-repair-cream', category: 'Soin sans rinçage', brand: 'Cantu', name: 'Shea Butter Leave-In Conditioning Repair Cream', size: '453 g', price: 8.5, text: 'Crème au beurre de karité et aux huiles naturelles, pour hydrater les cheveux texturés au quotidien.', retailer: 'Cloud10 Beauty', url: 'https://www.cloud10beauty.com/fr-fr/products/cantu-leave-in-conditioning-repair-cream', image: '/images/produit-cantu.jpg' },
  { id: 'mielle-pomegranate', category: 'Après-shampooing', brand: 'Mielle Organics', name: 'Pomegranate & Honey Leave-In Conditioner', size: '355 ml', price: 16.09, text: 'Après-shampooing sans rinçage à l’huile de babassu et au miel, pour les cheveux crépus et frisés.', retailer: 'Lookfantastic', url: 'https://www.lookfantastic.fr/p/13506521/', image: '/images/produit-mielle.jpg' },
  { id: 'creme-of-nature-argan', category: 'Soin renforçant', brand: 'Creme of Nature', name: 'Argan Oil Strength & Shine Leave-In Conditioner', size: '250 ml', price: 5.38, text: 'Soin sans rinçage à l’huile d’argan, pour renforcer les cheveux et leur donner de la brillance.', retailer: 'Ethnibeautymarket', url: 'https://en.ethnibeautymarket.com/products/creme-of-nature-soin-capillaire-sans-rincage-force-brillance-argan-250ml', image: '/images/produit-creme-of-nature.jpg' },
  { id: 'sheamoisture-gel', category: 'Gel coiffant', brand: 'SheaMoisture', name: 'Jamaican Black Castor Oil Gel Coiffant Tenue Forte', size: '431 ml', price: 15.35, text: 'Gel coiffant à l’huile de ricin noir de Jamaïque, pour définir les boucles et les cheveux crépus.', retailer: 'Lookfantastic', url: 'https://www.lookfantastic.fr/p/15654312/', image: '/images/produit-sheamoisture-gel.jpg' },
  { id: 'carols-daughter-milk', category: 'Lait coiffant', brand: 'Carol’s Daughter', name: 'Hair Milk Styling Pudding', size: '236 ml', price: 14.99, text: 'Lait capillaire nourrissant et revitalisant, pour définir les boucles et hydrater les longueurs.', retailer: 'Ethnibeautymarket', url: 'https://en.ethnibeautymarket.com/products/carols-daughter-lait-capillaire-nourrissant-et-revitalisant-carols-daughter-styling-pouding-236-ml', image: '/images/produit-carols-daughter.jpg' },
  { id: 'sheamoisture-coconut', category: 'Crème sans rinçage', brand: 'SheaMoisture', name: 'Coconut & Hibiscus Crème sans rinçage', size: '340 g', price: 14.8, text: 'Crème sans rinçage à la noix de coco et à l’hibiscus, pour les cheveux bouclés et frisés.', retailer: 'Notino', url: 'https://www.notino.fr/shea-moisture/coconut-hibiscus-creme-sans-rincage-pour-cheveux-boucles/', image: '/images/produit-sheamoisture-coconut.jpg' },
];

/** Descriptions détaillées affichées sur la fiche produit (ids de `products`). */
export const productDetails: Record<string, { description: string; usage: string[] }> = {
  'cantu-repair-cream': {
    description:
      'Une crème sans rinçage au beurre de karité et aux huiles naturelles. Elle nourrit les cheveux texturés et aide à garder les longueurs souples et hydratées, jour après jour.',
    usage: ['Appliquer sur cheveux humides ou secs.', 'Insister sur les longueurs et les pointes.', 'Coiffer ensuite comme d’habitude.'],
  },
  'mielle-pomegranate': {
    description:
      'Un après-shampooing sans rinçage à l’huile de babassu et au miel, pensé pour les cheveux crépus et frisés. Il apporte de la douceur et aide à démêler, pour des cheveux plus faciles à coiffer.',
    usage: ['Appliquer sur cheveux humides après le shampooing.', 'Démêler doucement avec les doigts ou un peigne à dents larges.', 'Laisser sécher ou coiffer.'],
  },
  'creme-of-nature-argan': {
    description:
      'Un soin sans rinçage à l’huile d’argan qui renforce la fibre capillaire et donne de la brillance. Léger, il convient aux cheveux qui ont besoin de douceur sans être alourdis.',
    usage: ['Appliquer sur cheveux humides ou secs.', 'Répartir sur toute la longueur.', 'Coiffer ensuite.'],
  },
  'sheamoisture-gel': {
    description:
      'Un gel coiffant à l’huile de ricin noir de Jamaïque, pour définir les boucles et les cheveux crépus. Sa tenue forte aide à garder la forme toute la journée.',
    usage: ['Appliquer sur cheveux humides, par petites quantités.', 'Définir les boucles en les étirant doucement.', 'Laisser sécher sans toucher.'],
  },
  'carols-daughter-milk': {
    description:
      'Un lait capillaire nourrissant et revitalisant, pour définir les boucles et hydrater les longueurs. Sa texture souple laisse les cheveux doux, avec une belle définition.',
    usage: ['Appliquer sur cheveux humides.', 'Mouiller les mèches puis répartir du lait sur les boucles.', 'Laisser sécher ou diffuser.'],
  },
  'sheamoisture-coconut': {
    description:
      'Une crème sans rinçage à la noix de coco et à l’hibiscus, pour les cheveux bouclés et frisés. Elle hydrate et adoucit, pour des boucles plus souples et mieux définies.',
    usage: ['Appliquer sur cheveux humides.', 'Travailler par mèches, de la racine aux pointes.', 'Laisser sécher ou coiffer.'],
  },
};

/** Horaires d'ouverture. Vide tant qu'ils ne sont pas renseignés : la section est alors masquée. */
export const openingHours: { days: string; hours: string }[] = [];

/** Questions fréquentes. Ajouter uniquement des réponses validées par le salon. */
export const faqItems: { question: string; answer: string }[] = [
  { question: 'Comment prendre rendez-vous ?', answer: `Par téléphone au ${brand.phoneDisplay}.` },
  { question: 'Où se trouve le salon ?', answer: `${brand.street}, ${brand.postalCode} ${brand.city}.` },
];

/** Adresse qui reçoit les messages du formulaire de contact. Vide = formulaire masqué. */
export const contactEmail = '';

/** Numéro WhatsApp au format international, sans + ni espaces (ex. 33763723434). Vide = bouton masqué. */
export const whatsappNumber = '33763723434';

/** Conteneur Google Tag Manager (ex. GTM-XXXXXXX). Chargé seulement après acceptation des cookies. Vide = aucun suivi. */
export const gtmId = 'GTM-TCBQXBSQ';

/** Tarif affiché par prestation (texte libre, ex. « À partir de 60 € »). Vide = « Tarif sur demande ». */
export const prestationPrices: Record<string, string> = {};

export type Review = { author: string; text: string; date?: string };

/**
 * Témoignages clients. Ne jamais inventer d'avis : ajouter ici uniquement
 * des avis réels, avec l'accord des clientes. Tant que la liste est vide,
 * la section renvoie vers les avis Google.
 */
export const reviews: Review[] = [];

/**
 * Mentions légales, d'après le registre du commerce (RCS Montpellier, données publiques à jour au 20/12/2026).
 * Vérifier avant mise en ligne. L'hébergeur sera renseigné au moment de la publication.
 */
export const footerLegal = {
  company: "STYL'HAIR 34",
  legalForm: 'Société unipersonnelle à responsabilité limitée (EURL), capital de 1 000 €',
  registration: 'SIREN 811 799 162 · RCS Montpellier · TVA intracommunautaire FR68811799162',
  headOffice: '16 rue de la Méditerranée, 34070 Montpellier',
  director: 'Salimata Portelli, gérante',
  host: '[Hébergeur à compléter au moment de la mise en ligne]',
};
