import { useEffect, useState } from 'react';
import { ArrowLeft, Minus, Plus, Trash2 } from 'lucide-react';
import { useCart } from '../lib/cart';
import { HOME_TITLE, navigate, productPath } from '../lib/router';
import { brand } from '../data/site';

const eur = (n: number) => n.toLocaleString('fr-FR', { style: 'currency', currency: 'EUR' });

/** Page panier, avec passage à la caisse sécurisée Stripe. */
export default function CartPage() {
  const { lines, total, setQty, remove, count } = useCart();
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    document.title = `Panier | STYL HAIR`;
    return () => {
      document.title = HOME_TITLE;
    };
  }, []);

  const checkout = async () => {
    setLoading(true);
    setError(null);
    try {
      const res = await fetch('/api/create-checkout-session', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ items: lines.map((l) => ({ id: l.product.id, qty: l.qty })) }),
      });
      const data = (await res.json().catch(() => ({}))) as { url?: string; error?: string };
      if (!res.ok || !data.url) {
        throw new Error(data.error ?? 'Impossible de lancer le paiement.');
      }
      window.location.href = data.url;
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Impossible de lancer le paiement.');
      setLoading(false);
    }
  };

  return (
    <section aria-labelledby="cart-title" className="bg-ink px-6 pb-32 pt-32 lg:px-12 lg:pt-40">
      <div className="mx-auto max-w-4xl">
        <a
          href="/"
          onClick={(e) => {
            e.preventDefault();
            navigate('/');
          }}
          className="inline-flex items-center gap-3 text-[0.65rem] uppercase tracking-[0.25em] text-mist transition-colors hover:text-gold"
        >
          <ArrowLeft className="h-4 w-4" />
          Continuer mes achats
        </a>
        <h1 id="cart-title" className="mt-12 font-display text-4xl text-cream md:text-5xl">
          Votre panier
        </h1>

        {count === 0 ? (
          <p className="mt-10 text-mist">Votre panier est vide.</p>
        ) : (
          <>
            <ul className="mt-10 divide-y divide-white/10 border-y border-white/10">
              {lines.map(({ product, qty }) => (
                <li key={product.id} className="flex flex-col gap-6 py-8 md:flex-row md:items-center">
                  <a
                    href={productPath(product.id)}
                    onClick={(e) => {
                      e.preventDefault();
                      navigate(productPath(product.id));
                    }}
                    className="font-display text-2xl text-cream hover:text-gold md:flex-1"
                  >
                    {product.name}
                    <span className="mt-2 block font-sans text-xs uppercase tracking-[0.2em] text-mist">
                      {product.brand} · {product.size}
                    </span>
                  </a>

                  <div className="flex items-center gap-4">
                    <button
                      type="button"
                      aria-label={`Retirer une unité de ${product.name}`}
                      onClick={() => setQty(product.id, qty - 1)}
                      className="flex h-10 w-10 items-center justify-center border border-white/15 text-cream hover:border-gold"
                    >
                      <Minus className="h-4 w-4" />
                    </button>
                    <span className="w-8 text-center text-cream" aria-live="polite">
                      {qty}
                    </span>
                    <button
                      type="button"
                      aria-label={`Ajouter une unité de ${product.name}`}
                      onClick={() => setQty(product.id, qty + 1)}
                      className="flex h-10 w-10 items-center justify-center border border-white/15 text-cream hover:border-gold"
                    >
                      <Plus className="h-4 w-4" />
                    </button>
                  </div>

                  <p className="w-28 text-right font-display text-xl text-champagne">{eur(product.price * qty)}</p>

                  <button
                    type="button"
                    aria-label={`Supprimer ${product.name} du panier`}
                    onClick={() => remove(product.id)}
                    className="flex h-10 w-10 items-center justify-center text-mist hover:text-gold"
                  >
                    <Trash2 className="h-4 w-4" />
                  </button>
                </li>
              ))}
            </ul>

            <div className="mt-10 flex flex-col items-start justify-between gap-6 md:flex-row md:items-center">
              <div>
                <p className="text-xs uppercase tracking-[0.25em] text-mist">Total TTC</p>
                <p className="mt-2 font-display text-4xl text-champagne">{eur(total)}</p>
                <p className="mt-2 text-xs text-mist/80">Frais de livraison calculés à l'étape suivante.</p>
              </div>
              <button
                type="button"
                onClick={checkout}
                disabled={loading}
                className="bg-gold px-10 py-5 text-[0.7rem] uppercase tracking-[0.3em] text-ink transition-colors hover:bg-cream disabled:cursor-wait disabled:opacity-60"
              >
                {loading ? 'Redirection…' : 'Passer la commande'}
              </button>
            </div>
            {error && (
              <p role="alert" className="mt-6 text-sm text-terracotta">
                {error} Vous pouvez aussi appeler le salon au {brand.phoneDisplay}.
              </p>
            )}
          </>
        )}
      </div>
    </section>
  );
}
