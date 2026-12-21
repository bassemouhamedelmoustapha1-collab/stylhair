import { products, type Product } from '../data/site';

/**
 * Identifiant du projet Sanity (back-office). Vide = on garde les produits de src/data/site.ts.
 * Le jeu de données public doit être lisible sans authentification.
 */
const SANITY_PROJECT_ID = '9olyfite';
const SANITY_DATASET = 'production';
const SANITY_API_VERSION = '2021-06-07';
const TIMEOUT_MS = 3000;

const QUERY =
  '*[_type == "product"] | order(order asc, name asc){ "id": slug.current, category, brand, name, size, price, text, retailer, url, "image": image.asset->url }';

type Remote = Partial<Record<keyof Product, unknown>>;

function isProduct(p: Remote): p is Product {
  return (
    typeof p.id === 'string' &&
    typeof p.name === 'string' &&
    typeof p.brand === 'string' &&
    typeof p.price === 'number' &&
    p.price >= 0
  );
}

function toProduct(p: Remote): Product {
  return {
    id: p.id as string,
    name: p.name as string,
    brand: p.brand as string,
    price: p.price as number,
    category: typeof p.category === 'string' ? p.category : '',
    size: typeof p.size === 'string' ? p.size : '',
    text: typeof p.text === 'string' ? p.text : '',
    retailer: typeof p.retailer === 'string' ? p.retailer : '',
    url: typeof p.url === 'string' ? p.url : '',
    image: typeof p.image === 'string' ? p.image : undefined,
  };
}

/**
 * Charge les produits depuis Sanity avant l'affichage et remplace la liste en place.
 * En cas d'échec, délai dépassé ou catalogue vide, la liste de secours reste en vigueur.
 */
export async function loadCatalog(): Promise<void> {
  const url = `https://${SANITY_PROJECT_ID}.apicdn.sanity.io/v${SANITY_API_VERSION}/data/query/${SANITY_DATASET}?query=${encodeURIComponent(QUERY)}`;
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), TIMEOUT_MS);
  try {
    const res = await fetch(url, { signal: controller.signal });
    if (!res.ok) return;
    const data = (await res.json()) as { result?: Remote[] };
    const remote = (data.result ?? []).filter(isProduct).map(toProduct);
    if (remote.length === 0) return;
    products.splice(0, products.length, ...remote);
  } catch {
    // Pas de réseau ou Sanity injoignable : on garde les produits de secours.
  } finally {
    clearTimeout(timer);
  }
}
