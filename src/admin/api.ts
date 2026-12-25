import { createClient, type SupabaseClient } from '@supabase/supabase-js';

export type AdminVariant = { id: string; size: string; color: string; stock: number; position: number };
export type AdminImage = { id: string; url: string; position: number; storage_path: string | null };
export type AdminProduct = {
  id: string;
  name: string;
  brand: string;
  category_id: string | null;
  size: string;
  description: string;
  retailer: string;
  retailer_url: string;
  price: number;
  promo_price: number | null;
  promo_label: string;
  promo_ends_at: string | null;
  stock: number;
  published: boolean;
  position: number;
  categories: { id: string; name: string } | null;
  product_variants: AdminVariant[];
  product_images: AdminImage[];
};
export type Category = { id: string; slug: string; name: string; position: number };

let client: SupabaseClient | null = null;

/** Client Supabase (authentification et lectures). Créé à la demande : pas de crash si la configuration manque. */
export function getSupabase(): SupabaseClient {
  if (client) return client;
  const url = import.meta.env.VITE_SUPABASE_URL as string | undefined;
  const anon = import.meta.env.VITE_SUPABASE_ANON_KEY as string | undefined;
  if (!url || !anon) throw new Error('Configuration Supabase absente (VITE_SUPABASE_URL / VITE_SUPABASE_ANON_KEY).');
  client = createClient(url, anon, {
    auth: { persistSession: true, autoRefreshToken: true, storageKey: 'styl-hair-admin' },
  });
  return client;
}

async function token(): Promise<string> {
  const { data } = await getSupabase().auth.getSession();
  const t = data.session?.access_token;
  if (!t) throw new Error('Session expirée : reconnectez-vous.');
  return t;
}

/** Toutes les écritures passent par la fonction serveur /api/admin, qui vérifie le jeton. */
export async function adminCall<T = { ok: boolean }>(action: string, payload: Record<string, unknown> = {}): Promise<T> {
  const res = await fetch('/api/admin', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${await token()}` },
    body: JSON.stringify({ action, ...payload }),
  });
  const json = (await res.json().catch(() => ({}))) as { error?: string } & T;
  if (!res.ok) throw new Error(json.error ?? `Erreur ${res.status}`);
  return json;
}

/** Vérifie côté serveur que la session appartient à l'administrateur. */
export async function checkAdmin(): Promise<{ admin: boolean; email: string }> {
  const res = await fetch('/api/admin', { headers: { Authorization: `Bearer ${await token()}` } });
  if (res.status === 403) return { admin: false, email: '' };
  if (!res.ok) throw new Error('Vérification impossible. Réessayez.');
  return (await res.json()) as { admin: boolean; email: string };
}

export async function loadProducts(): Promise<AdminProduct[]> {
  const { data, error } = await getSupabase()
    .from('products')
    .select(
      '*, categories(id,name), product_variants(id,size,color,stock,position), product_images(id,url,position,storage_path)',
    )
    .order('position', { ascending: true });
  if (error) throw new Error(error.message);
  return (data ?? []) as unknown as AdminProduct[];
}

export async function loadCategories(): Promise<Category[]> {
  const { data, error } = await getSupabase().from('categories').select('*').order('position', { ascending: true });
  if (error) throw new Error(error.message);
  return (data ?? []) as Category[];
}

/**
 * Redimensionne une photo (1600 px maxi, JPEG) avant envoi : reste sous la limite de la fonction serveur.
 */
export async function prepareImage(file: File, maxSide = 1600): Promise<{ data_base64: string; content_type: string; filename: string }> {
  if (!/^image\/(jpeg|png|webp)$/.test(file.type)) throw new Error(`Format non pris en charge : ${file.name}`);
  const bitmap = await createImageBitmap(file);
  const scale = Math.min(1, maxSide / Math.max(bitmap.width, bitmap.height));
  const canvas = document.createElement('canvas');
  canvas.width = Math.round(bitmap.width * scale);
  canvas.height = Math.round(bitmap.height * scale);
  const ctx = canvas.getContext('2d');
  if (!ctx) throw new Error('Traitement de l’image impossible.');
  ctx.fillStyle = '#ffffff';
  ctx.fillRect(0, 0, canvas.width, canvas.height);
  ctx.drawImage(bitmap, 0, 0, canvas.width, canvas.height);
  bitmap.close();
  const blob = await new Promise<Blob>((resolve, reject) =>
    canvas.toBlob((b) => (b ? resolve(b) : reject(new Error('Export de l’image impossible.'))), 'image/jpeg', 0.85),
  );
  const data_base64 = await new Promise<string>((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(String(reader.result).split(',')[1] ?? '');
    reader.onerror = () => reject(new Error('Lecture de l’image impossible.'));
    reader.readAsDataURL(blob);
  });
  return { data_base64, content_type: 'image/jpeg', filename: file.name.replace(/\.[^.]+$/, '') };
}

/** Mise en forme d'un prix en euros. */
export function eur(value: number): string {
  return value.toLocaleString('fr-FR', { style: 'currency', currency: 'EUR' });
}
