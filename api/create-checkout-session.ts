// Fonction serverless (Vercel) : crée une session Stripe Checkout à partir du panier.
// Les prix sont recalculés ici, à partir du catalogue, et jamais repris du navigateur.
// Variable d'environnement requise : STRIPE_SECRET_KEY (clé secrète, sk_test_... ou sk_live_...).
// Variable optionnelle : SITE_URL (ex. https://www.exemple.fr), utilisée pour les retours après paiement.
import { products } from '../src/data/site.js';

type Req = {
  method?: string;
  headers: Record<string, string | string[] | undefined>;
  body?: unknown;
};
type Res = {
  status: (code: number) => Res;
  json: (body: unknown) => void;
  setHeader: (name: string, value: string) => void;
};

const MAX_LINES = 20;
const MAX_QTY = 10;

export default async function handler(req: Req, res: Res) {
  if (req.method !== 'POST') {
    res.setHeader('Allow', 'POST');
    return res.status(405).json({ error: 'Méthode non autorisée.' });
  }

  const secret = process.env.STRIPE_SECRET_KEY;
  if (!secret) {
    return res.status(500).json({ error: 'Paiement non configuré.' });
  }

  const body = (req.body ?? {}) as { items?: unknown };
  if (!Array.isArray(body.items) || body.items.length === 0 || body.items.length > MAX_LINES) {
    return res.status(400).json({ error: 'Panier invalide.' });
  }

  // Contrôle des lignes et regroupement par produit.
  const quantities = new Map<string, number>();
  for (const line of body.items) {
    const { id, qty } = (line ?? {}) as { id?: unknown; qty?: unknown };
    if (typeof id !== 'string' || typeof qty !== 'number' || !Number.isInteger(qty) || qty < 1 || qty > MAX_QTY) {
      return res.status(400).json({ error: 'Quantité invalide.' });
    }
    quantities.set(id, (quantities.get(id) ?? 0) + qty);
  }

  const lines: { product: (typeof products)[number]; qty: number }[] = [];
  for (const [id, qty] of quantities) {
    const product = products.find((p) => p.id === id);
    if (!product) {
      return res.status(400).json({ error: 'Produit inconnu dans le panier.' });
    }
    lines.push({ product, qty: Math.min(qty, MAX_QTY) });
  }

  const origin =
    process.env.SITE_URL ?? `https://${String(req.headers.host ?? 'localhost')}`;

  const form = new URLSearchParams();
  form.append('mode', 'payment');
  form.append('locale', 'fr');
  form.append('success_url', `${origin}/commande-confirmee?session_id={CHECKOUT_SESSION_ID}`);
  form.append('cancel_url', `${origin}/panier`);
  form.append('shipping_address_collection[allowed_countries][0]', 'FR');
  form.append('billing_address_collection', 'auto');

  lines.forEach((line, i) => {
    const prefix = `line_items[${i}]`;
    form.append(`${prefix}[quantity]`, String(line.qty));
    form.append(`${prefix}[price_data][currency]`, 'eur');
    form.append(`${prefix}[price_data][unit_amount]`, String(Math.round(line.product.price * 100)));
    form.append(`${prefix}[price_data][product_data][name]`, `${line.product.brand} · ${line.product.name}`);
    form.append(`${prefix}[price_data][product_data][description]`, line.product.size);
  });

  const stripeRes = await fetch('https://api.stripe.com/v1/checkout/sessions', {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${secret}`,
      'Content-Type': 'application/x-www-form-urlencoded',
    },
    body: form.toString(),
  });

  const data = (await stripeRes.json().catch(() => ({}))) as { url?: string; error?: { message?: string } };
  if (!stripeRes.ok || !data.url) {
    return res.status(502).json({ error: 'Impossible de créer le paiement. Réessayez ou appelez le salon.' });
  }

  return res.status(200).json({ url: data.url });
}
