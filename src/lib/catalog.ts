import { products, type Product } from '../data/site';

/**
 * Catalogue : les produits publiés dans Supabase remplacent la liste de secours (src/data/site.ts).
 * Lecture publique : la politique RLS ne renvoie que les produits publiés.
 * En cas d'échec, de délai dépassé, de configuration absente ou de catalogue vide, la liste de secours reste en vigueur.
 */
const SUPABASE_URL = (import.meta.env.VITE_SUPABASE_URL as string | undefined) ?? '';
const SUPABASE_ANON_KEY = (import.meta.env.VITE_SUPABASE_ANON_KEY as string | undefined) ?? '';
const TIMEOUT_MS = 3000;

const SELECT = [
  'id',
  'name',
  'brand',
  'size',
  'description',
  'retailer',
  'retailer_url',
  'price',
  'promo_price',
  'promo_label',
  'promo_ends_at',
  'stock',
  'position',
  'categories(name)',
  'product_variants(size,color,stock,position)',
  'product_images(url,position)',
].join(',');

type Row = {
  id: string;
  name: string;
  brand: string;
  size: string;
  description: string;
  retailer: string;
  retailer_url: string;
  price: number | string;
  promo_price: number | string | null;
  promo_label: string;
  promo_ends_at: string | null;
  stock: number;
  categories: { name: string } | null;
  product_variants: { size: string; color: string; stock: number; position: number }[];
  product_images: { url: string; position: number }[];
};

function toProduct(row: Row, now: number): Product {
  const basePrice = Number(row.price);
  const promo = row.promo_price === null ? null : Number(row.promo_price);
  const endsAt = row.promo_ends_at ? Date.parse(row.promo_ends_at) : Infinity;
  const promoActive = promo !== null && Number.isFinite(promo) && promo < basePrice && now < endsAt;

  const variants = [...(row.product_variants ?? [])].sort((a, b) => a.position - b.position);
  const images = [...(row.product_images ?? [])].sort((a, b) => a.position - b.position).map((i) => i.url);
  const inStock = variants.length > 0 ? variants.some((v) => v.stock > 0) : row.stock > 0;

  return {
    id: row.id,
    name: row.name,
    brand: row.brand,
    category: row.categories?.name ?? '',
    size: row.size,
    price: promoActive ? promo : basePrice,
    regularPrice: promoActive ? basePrice : undefined,
    promoLabel: promoActive ? row.promo_label || undefined : undefined,
    text: row.description,
    retailer: row.retailer,
    url: row.retailer_url,
    image: images[0],
    images,
    inStock,
    variants: variants.map((v) => ({ size: v.size, color: v.color, stock: v.stock })),
  };
}

/**
 * Charge les produits publiés depuis Supabase avant l'affichage et remplace la liste en place.
 */
export async function loadCatalog(): Promise<void> {
  if (!SUPABASE_URL || !SUPABASE_ANON_KEY) return;
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), TIMEOUT_MS);
  try {
    const endpoint = `${SUPABASE_URL}/rest/v1/products?select=${encodeURIComponent(SELECT)}&published=eq.true&order=position.asc`;
    const res = await fetch(endpoint, {
      signal: controller.signal,
      headers: { apikey: SUPABASE_ANON_KEY, Authorization: `Bearer ${SUPABASE_ANON_KEY}`, Accept: 'application/json' },
    });
    if (!res.ok) return;
    const rows = (await res.json()) as Row[];
    if (!Array.isArray(rows)) return;
    const now = Date.now();
    const remote = rows.map((r) => toProduct(r, now)).filter((p) => Number.isFinite(p.price) && p.price >= 0 && p.name);
    if (remote.length === 0) return;
    products.splice(0, products.length, ...remote);
  } catch {
    // Base injoignable : on garde les produits de secours.
  } finally {
    clearTimeout(timer);
  }
}
