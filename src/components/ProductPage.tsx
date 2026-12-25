import { useEffect, useState } from 'react';
import { ArrowLeft, ArrowRight, Check, Phone, ShoppingBag, Sparkles } from 'lucide-react';
import { brand, productDetails, productPricesDate, products, type Product } from '../data/site';
import { useCart } from '../lib/cart';
import { HOME_TITLE, goHome, navigate, productPath } from '../lib/router';
import MediaFrame from './MediaFrame';

/** Page détaillée d'un produit : description, mode d'emploi, achat direct et produits associés. */
export default function ProductPage({ product }: { product: Product }) {
  const { add } = useCart();
  const [added, setAdded] = useState(false);

  useEffect(() => {
    document.title = `${product.name} | STYL HAIR`;
    window.scrollTo(0, 0);
    setAdded(false);
    return () => {
      document.title = HOME_TITLE;
    };
  }, [product]);

  const price = product.price.toLocaleString('fr-FR', { style: 'currency', currency: 'EUR' });
  const details = productDetails[product.id];
  const related = products.filter((p) => p.id !== product.id).slice(0, 3);

  const addToCart = () => {
    add(product.id);
    setAdded(true);
  };

  const specs: { label: string; value: string }[] = [
    { label: 'Marque', value: product.brand },
    { label: 'Format', value: product.size },
    { label: 'Catégorie', value: product.category },
    { label: 'Revendeur de référence', value: product.retailer },
  ];

  return (
    <article aria-labelledby="product-title" className="relative overflow-hidden bg-ink px-6 pb-32 pt-28 lg:px-12 lg:pt-36">
      {/* Halo décoratif derrière la fiche */}
      <div aria-hidden="true" className="pointer-events-none absolute -right-40 top-0 h-[70vh] w-[70vh] rounded-full bg-[radial-gradient(circle,rgba(198,164,108,0.18)_0%,transparent_70%)]" />

      <div className="relative mx-auto max-w-[1400px]">
        <nav aria-label="Fil d’Ariane" className="flex flex-wrap items-center gap-3 text-[0.65rem] uppercase tracking-[0.25em] text-mist">
          <a
            href="/#produits"
            onClick={(e) => {
              e.preventDefault();
              goHome('produits');
            }}
            className="inline-flex items-center gap-3 transition-colors hover:text-gold"
          >
            <ArrowLeft className="h-4 w-4" />
            Tous les produits
          </a>
          <span className="text-white/20">/</span>
          <span className="text-champagne">{product.brand}</span>
        </nav>

        <div className="mt-12 grid gap-14 lg:grid-cols-[1.05fr_1fr] lg:gap-20">
          {/* Visuel */}
          <div className="lg:sticky lg:top-32 lg:self-start">
            <div className="relative aspect-[4/5] overflow-hidden rounded-sm border border-white/10 bg-[#1a1714] shadow-[0_40px_80px_-30px_rgba(0,0,0,0.7)]">
              <MediaFrame src={product.image} alt={`${product.name} : produit capillaire STYL HAIR`} label={product.category} />
              <span className="absolute left-5 top-5 bg-ink/80 px-3 py-2 text-[0.6rem] uppercase tracking-[0.3em] text-champagne">
                {product.category}
              </span>
            </div>
          </div>

          {/* Informations */}
          <div className="flex flex-col">
            <p className="text-[0.65rem] uppercase tracking-[0.3em] text-rose">{product.brand}</p>
            <h1 id="product-title" className="mt-4 font-display text-4xl leading-[1.05] text-cream md:text-6xl">
              {product.name}
            </h1>
            <p className="mt-4 text-[0.7rem] uppercase tracking-[0.25em] text-mist">{product.size}</p>

            <div className="mt-8 flex items-end gap-4 border-y border-white/10 py-6">
              <p className="font-display text-5xl text-champagne">{price}</p>
              <p className="pb-1 text-xs text-mist">TTC · prix public relevé</p>
            </div>

            <p className="mt-8 text-lg leading-relaxed text-cream/90">{details?.description ?? product.text}</p>

            <div className="mt-10 flex flex-col gap-4 sm:flex-row">
              <button
                type="button"
                onClick={addToCart}
                disabled={product.inStock === false}
                className="inline-flex items-center justify-center gap-3 border border-gold px-8 py-5 text-[0.7rem] uppercase tracking-[0.3em] text-cream transition-colors hover:bg-gold hover:text-ink disabled:cursor-not-allowed disabled:opacity-40 disabled:hover:bg-transparent disabled:hover:text-cream"
              >
                {added ? <Check className="h-4 w-4" /> : <ShoppingBag className="h-4 w-4" />}
                {added ? 'Ajouté au panier' : 'Ajouter au panier'}
              </button>
              <button
                type="button"
                onClick={() => {
                  add(product.id);
                  navigate('/panier');
                }}
                className="inline-flex items-center justify-center gap-3 bg-gold px-8 py-5 text-[0.7rem] uppercase tracking-[0.3em] text-ink transition-colors hover:bg-cream"
              >
                Acheter maintenant
                <ArrowRight className="h-4 w-4" />
              </button>
            </div>

            {details && (
              <section aria-labelledby="usage-title" className="mt-12">
                <h2 id="usage-title" className="flex items-center gap-3 text-[0.7rem] uppercase tracking-[0.3em] text-champagne">
                  <Sparkles className="h-4 w-4" />
                  Mode d’emploi
                </h2>
                <ol className="mt-5 space-y-3">
                  {details.usage.map((step, i) => (
                    <li key={step} className="flex gap-4 text-base leading-relaxed text-mist">
                      <span className="font-display text-xl text-gold">{i + 1}</span>
                      <span>{step}</span>
                    </li>
                  ))}
                </ol>
              </section>
            )}

            <dl className="mt-12 grid grid-cols-2 gap-px overflow-hidden border border-white/10 bg-white/10">
              {specs.map((s) => (
                <div key={s.label} className="bg-ink p-5">
                  <dt className="text-[0.6rem] uppercase tracking-[0.25em] text-mist">{s.label}</dt>
                  <dd className="mt-2 text-sm text-cream">{s.value}</dd>
                </div>
              ))}
            </dl>

            <div className="mt-10 flex flex-col gap-4 border-t border-white/10 pt-10 text-sm text-mist sm:flex-row sm:items-center sm:justify-between">
              <a href={brand.phoneHref} className="inline-flex items-center gap-3 font-display text-2xl text-champagne">
                <Phone className="h-5 w-5 text-gold" />
                {brand.phoneDisplay}
              </a>
              <p className="max-w-sm text-xs leading-relaxed text-mist/70">
                Prix public relevé le {productPricesDate} chez {product.retailer}, susceptible de changer.
              </p>
            </div>
          </div>
        </div>

        {related.length > 0 && (
          <section aria-labelledby="related-title" className="mt-32 border-t border-white/10 pt-20">
            <h2 id="related-title" className="font-display text-4xl text-cream md:text-5xl">
              Vous aimerez aussi
            </h2>
            <div className="mt-12 grid gap-6 md:grid-cols-3">
              {related.map((p) => (
                <a
                  key={p.id}
                  href={productPath(p.id)}
                  onClick={(e) => {
                    e.preventDefault();
                    navigate(productPath(p.id));
                  }}
                  className="group flex flex-col border border-white/10 bg-[#141210] p-5 transition-colors hover:border-gold/50"
                >
                  <div className="relative aspect-square overflow-hidden bg-[#1a1714]">
                    <MediaFrame src={p.image} alt={`${p.name} : produit capillaire STYL HAIR`} label={p.category} />
                  </div>
                  <p className="mt-5 text-[0.6rem] uppercase tracking-[0.25em] text-rose">{p.brand}</p>
                  <p className="mt-2 font-display text-xl leading-snug text-cream">{p.name}</p>
                  <p className="mt-auto pt-4 text-sm text-champagne">
                    {p.price.toLocaleString('fr-FR', { style: 'currency', currency: 'EUR' })}
                  </p>
                </a>
              ))}
            </div>
          </section>
        )}
      </div>
    </article>
  );
}
