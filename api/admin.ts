// Fonction serverless (Vercel) : toutes les écritures du back-office /admin.
// 1. Vérifie le jeton Supabase Auth de l'appelant (Authorization: Bearer <jeton>).
// 2. Vérifie qu'il appartient à un administrateur (fonction SQL is_admin()).
// 3. Exécute l'écriture avec le jeton de l'administrateur : les politiques RLS restent en vigueur.
// Variables d'environnement : SUPABASE_URL et SUPABASE_ANON_KEY (ou VITE_SUPABASE_URL / VITE_SUPABASE_ANON_KEY).
// Aucune clé secrète n'est nécessaire : la clé publishable suffit, la sécurité repose sur RLS.
import { createClient, type SupabaseClient } from '@supabase/supabase-js';

type Req = {
  method?: string;
  headers: Record<string, string | string[] | undefined>;
  query?: Record<string, string | string[] | undefined>;
  body?: unknown;
};
type Res = {
  status: (code: number) => Res;
  json: (body: unknown) => void;
  setHeader: (name: string, value: string) => void;
};

const BUCKET = 'product-images';
const MAX_IMAGE_BYTES = 3 * 1024 * 1024;
const ALLOWED_TYPES = new Set(['image/jpeg', 'image/png', 'image/webp']);

function env(name: string): string {
  return process.env[name] ?? process.env[`VITE_${name}`] ?? '';
}

function bearer(req: Req): string {
  const raw = req.headers.authorization;
  const value = Array.isArray(raw) ? raw[0] : raw;
  const m = /^Bearer\s+(.+)$/i.exec(value ?? '');
  return m ? m[1] : '';
}

function fail(res: Res, status: number, message: string) {
  res.status(status).json({ error: message });
}

function str(v: unknown, max = 500): string {
  return typeof v === 'string' ? v.trim().slice(0, max) : '';
}

function num(v: unknown): number | null {
  if (v === null || v === undefined || v === '') return null;
  const n = Number(v);
  return Number.isFinite(n) ? n : null;
}

function safeName(name: string): string {
  return name
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/[^a-zA-Z0-9._-]+/g, '-')
    .slice(0, 80);
}

type Body = Record<string, unknown> & { action?: string };

export default async function handler(req: Req, res: Res) {
  res.setHeader('Cache-Control', 'no-store');

  const url = env('SUPABASE_URL');
  const anon = env('SUPABASE_ANON_KEY');
  if (!url || !anon) return fail(res, 500, 'Configuration Supabase manquante.');

  const token = bearer(req);
  if (!token) return fail(res, 401, 'Connexion requise.');

  // Client lié au jeton de l'appelant : RLS s'applique à chaque requête.
  const db: SupabaseClient = createClient(url, anon, {
    global: { headers: { Authorization: `Bearer ${token}` } },
    auth: { persistSession: false, autoRefreshToken: false },
  });

  const { data: userData, error: userError } = await db.auth.getUser(token);
  if (userError || !userData.user) return fail(res, 401, 'Session invalide ou expirée.');

  const { data: isAdmin, error: adminError } = await db.rpc('is_admin');
  if (adminError || isAdmin !== true) return fail(res, 403, 'Accès réservé à l’administrateur.');

  if (req.method === 'GET') {
    return res.status(200).json({ admin: true, email: userData.user.email ?? '' });
  }
  if (req.method !== 'POST') return fail(res, 405, 'Méthode non autorisée.');

  const body = (req.body ?? {}) as Body;
  const action = str(body.action, 40);

  try {
    switch (action) {
      case 'product.save': {
        const id = str(body.id, 80).toLowerCase().replace(/[^a-z0-9-]+/g, '-');
        const name = str(body.name, 200);
        const price = num(body.price);
        const promo = num(body.promo_price);
        if (!id || !name) return fail(res, 400, 'Identifiant et nom requis.');
        if (price === null || price < 0) return fail(res, 400, 'Prix invalide.');
        if (promo !== null && (promo < 0 || promo >= price)) {
          return fail(res, 400, 'Le prix promo doit être inférieur au prix public.');
        }
        const row = {
          id,
          name,
          brand: str(body.brand, 120),
          category_id: str(body.category_id, 40) || null,
          size: str(body.size, 60),
          description: str(body.description, 2000),
          retailer: str(body.retailer, 120),
          retailer_url: str(body.retailer_url, 500),
          price,
          promo_price: promo,
          promo_label: str(body.promo_label, 80),
          promo_ends_at: str(body.promo_ends_at, 40) || null,
          stock: Math.max(0, Math.trunc(num(body.stock) ?? 0)),
          published: body.published === true,
          position: Math.trunc(num(body.position) ?? 0),
        };
        const { error } = await db.from('products').upsert(row, { onConflict: 'id' });
        if (error) return fail(res, 400, error.message);
        return res.status(200).json({ ok: true, id });
      }

      case 'product.delete': {
        const id = str(body.id, 80);
        if (!id) return fail(res, 400, 'Identifiant requis.');
        const { data: imgs } = await db.from('product_images').select('storage_path').eq('product_id', id);
        const paths = (imgs ?? []).map((i) => i.storage_path).filter((p): p is string => !!p);
        if (paths.length) await db.storage.from(BUCKET).remove(paths);
        const { error } = await db.from('products').delete().eq('id', id);
        if (error) return fail(res, 400, error.message);
        return res.status(200).json({ ok: true });
      }

      case 'product.publish': {
        const id = str(body.id, 80);
        const { error } = await db.from('products').update({ published: body.published === true }).eq('id', id);
        if (error) return fail(res, 400, error.message);
        return res.status(200).json({ ok: true });
      }

      case 'category.save': {
        const name = str(body.name, 120);
        const slug = (str(body.slug, 80) || name).toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
        if (!name || !slug) return fail(res, 400, 'Nom de catégorie requis.');
        const row = { slug, name, position: Math.trunc(num(body.position) ?? 0) };
        const id = str(body.id, 40);
        const { data, error } = id
          ? await db.from('categories').update(row).eq('id', id).select('id').single()
          : await db.from('categories').insert(row).select('id').single();
        if (error) return fail(res, 400, error.message);
        return res.status(200).json({ ok: true, id: data.id });
      }

      case 'category.delete': {
        const { error } = await db.from('categories').delete().eq('id', str(body.id, 40));
        if (error) return fail(res, 400, error.message);
        return res.status(200).json({ ok: true });
      }

      case 'variant.save': {
        const product_id = str(body.product_id, 80);
        const row = {
          product_id,
          size: str(body.size, 40),
          color: str(body.color, 40),
          stock: Math.max(0, Math.trunc(num(body.stock) ?? 0)),
          position: Math.trunc(num(body.position) ?? 0),
        };
        if (!product_id) return fail(res, 400, 'Produit requis.');
        const id = str(body.id, 40);
        const { error } = id
          ? await db.from('product_variants').update(row).eq('id', id)
          : await db.from('product_variants').insert(row);
        if (error) return fail(res, 400, error.message);
        return res.status(200).json({ ok: true });
      }

      case 'variant.delete': {
        const { error } = await db.from('product_variants').delete().eq('id', str(body.id, 40));
        if (error) return fail(res, 400, error.message);
        return res.status(200).json({ ok: true });
      }

      case 'image.upload': {
        const product_id = str(body.product_id, 80);
        const contentType = str(body.content_type, 40);
        const data = str(body.data_base64, 6_000_000);
        if (!product_id || !ALLOWED_TYPES.has(contentType) || !data) {
          return fail(res, 400, 'Image invalide (JPEG, PNG ou WebP).');
        }
        const bytes = Buffer.from(data, 'base64');
        if (bytes.length === 0 || bytes.length > MAX_IMAGE_BYTES) {
          return fail(res, 400, 'Image trop lourde (3 Mo maximum).');
        }
        const ext = contentType === 'image/png' ? 'png' : contentType === 'image/webp' ? 'webp' : 'jpg';
        const path = `${product_id}/${Date.now()}-${safeName(str(body.filename, 120) || 'photo')}.${ext}`;
        const { error: upErr } = await db.storage.from(BUCKET).upload(path, bytes, { contentType, upsert: false });
        if (upErr) return fail(res, 400, upErr.message);
        const publicUrl = `${url}/storage/v1/object/public/${BUCKET}/${path}`;
        const { data: row, error } = await db
          .from('product_images')
          .insert({ product_id, url: publicUrl, storage_path: path, alt: str(body.alt, 200), position: Math.trunc(num(body.position) ?? 0) })
          .select('id, url')
          .single();
        if (error) {
          await db.storage.from(BUCKET).remove([path]);
          return fail(res, 400, error.message);
        }
        return res.status(200).json({ ok: true, id: row.id, url: row.url });
      }

      case 'image.delete': {
        const id = str(body.id, 40);
        const { data: img } = await db.from('product_images').select('storage_path').eq('id', id).maybeSingle();
        if (img?.storage_path) await db.storage.from(BUCKET).remove([img.storage_path]);
        const { error } = await db.from('product_images').delete().eq('id', id);
        if (error) return fail(res, 400, error.message);
        return res.status(200).json({ ok: true });
      }

      default:
        return fail(res, 400, 'Action inconnue.');
    }
  } catch {
    return fail(res, 500, 'Erreur serveur.');
  }
}
