import { products, type Product } from '../data/site';

/**
 * Lien CSV du tableau Google Sheets publié sur le web (Fichier → Partager → Publier sur le web → CSV).
 * Vide = on garde les produits de src/data/site.ts.
 */
const PRODUCTS_CSV_URL = '';
const TIMEOUT_MS = 3000;

/** Découpe un CSV simple : guillemets doubles, virgules et retours à la ligne dans les champs. */
function parseCsv(text: string): string[][] {
  const rows: string[][] = [];
  let row: string[] = [];
  let field = '';
  let quoted = false;
  for (let i = 0; i < text.length; i++) {
    const c = text[i];
    if (quoted) {
      if (c === '"' && text[i + 1] === '"') {
        field += '"';
        i++;
      } else if (c === '"') {
        quoted = false;
      } else {
        field += c;
      }
    } else if (c === '"') {
      quoted = true;
    } else if (c === ',') {
      row.push(field.trim());
      field = '';
    } else if (c === '\n' || c === '\r') {
      if (c === '\r' && text[i + 1] === '\n') i++;
      row.push(field.trim());
      if (row.some((v) => v !== '')) rows.push(row);
      row = [];
      field = '';
    } else {
      field += c;
    }
  }
  row.push(field.trim());
  if (row.some((v) => v !== '')) rows.push(row);
  return rows;
}

/** Accepte un lien Google Drive « partagé » et le transforme en lien d’image directe. */
function imageUrl(raw: string): string | undefined {
  if (!raw) return undefined;
  const drive = raw.match(/drive\.google\.com\/file\/d\/([^/]+)/);
  if (drive) return `https://drive.google.com/uc?export=view&id=${drive[1]}`;
  return raw;
}

function toProduct(headers: string[], values: string[]): Product | null {
  const get = (key: string) => values[headers.indexOf(key)] ?? '';
  const id = get('id');
  const price = Number(get('prix').replace(',', '.'));
  if (!id || !get('nom') || !Number.isFinite(price) || price < 0) return null;
  return {
    id,
    name: get('nom'),
    brand: get('marque'),
    category: get('categorie'),
    size: get('format'),
    price,
    text: get('description'),
    image: imageUrl(get('photo')),
    retailer: get('revendeur'),
    url: get('lien'),
  };
}

/**
 * Charge les produits depuis le tableau Google avant l'affichage et remplace la liste en place.
 * En cas d'échec, délai dépassé ou tableau vide, la liste de secours reste en vigueur.
 */
export async function loadCatalog(): Promise<void> {
  if (!PRODUCTS_CSV_URL) return;
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), TIMEOUT_MS);
  try {
    const res = await fetch(PRODUCTS_CSV_URL, { signal: controller.signal });
    if (!res.ok) return;
    const [headers, ...rows] = parseCsv(await res.text());
    if (!headers) return;
    const remote = rows.map((r) => toProduct(headers, r)).filter((p): p is Product => p !== null);
    if (remote.length === 0) return;
    products.splice(0, products.length, ...remote);
  } catch {
    // Pas de réseau ou tableau injoignable : on garde les produits de secours.
  } finally {
    clearTimeout(timer);
  }
}
