import { useEffect, useState } from 'react';
import { ArrowLeft, Check, Phone, ShoppingBag } from 'lucide-react';
import { brand, productPricesDate, type Product } from '../data/site';
import { useCart } from '../lib/cart';
import { HOME_TITLE, goHome, navigate } from '../lib/router';
import MediaFrame from './MediaFrame';

/** Page détaillée d'un produit, avec ajout au panier et achat direct. */
export default function ProductPage({ product }: { product: Product }) {
  const { add } = useCart();
  const [added, setAdded] = useState(false);

  useEffect(() => {
    document.title = `${product.name} | STYL HAIR`;
    return () => {
      document.title = HOME_TITLE;
    };
  }, [product]);

  const price = product.price.toLocaleString('fr-FR', { style: 'currency', currency: 'EUR' });

  const addToCart = () => {
    add(product.id);
    setAdded(true);
  };

  return (
    <section aria-labelledby="product-title" className="bg-ink px-6 pb-32 pt-32 lg:px-12 lg:pt-40">
      <div className="mx-auto max-w-[1600px]">
        <a
          href="/#produits"
          onClick={(e) => {
            e.preventDefault();
            goHome('produits');
          }}
          className="inline-flex items-center gap-3 text-[0.65rem] uppercase tracking-[0.25em] text-mist transition-colors hover:text-gold"
        >
          <ArrowLeft className="h-4 w-4" />
          Retour aux produits
        </a>

        <div className="mt-12 grid gap-12 lg:grid-cols-2 lg:gap-20">
          <div className="relative aspect-[4/5] overflow-hidden border border-white/10">
            <div className="h-full w-full">
              <MediaFrame src={product.image} alt={`${product.name} : produit capillaire STYL HAIR`} label={product.category} />
            </div>
          </div>

          <div className="flex flex-col">
            <p className="text-[0.65rem] uppercase tracking-[0.3em] text-rose">{product.category}</p>
            <p className="mt-4 text-[0.65rem] uppercase tracking-[0.25em] text-mist">
              {product.brand} · {product.size}
            </p>
            <h1 id="product-title" className="mt-4 font-display text-4xl leading-tight text-cream md:text-6xl">
              {product.name}
            </h1>
            <p className="mt-8 font-display text-4xl text-champagne">{price}</p>
            <p className="mt-6 max-w-xl text-base leading-relaxed text-mist">{product.text}</p>

            <div className="mt-10 flex flex-col gap-4 border-t border-white/10 pt-10 sm:flex-row">
              <button
                type="button"
                onClick={addToCart}
                className="inline-flex items-center justify-center gap-3 border border-gold px-8 py-5 text-[0.7rem] uppercase tracking-[0.3em] text-cream transition-colors hover:bg-gold hover:text-ink"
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
              </button>
            </div>

            <a href={brand.phoneHref} className="mt-8 inline-flex items-center gap-3 font-display text-2xl text-champagne">
              <Phone className="h-5 w-5 text-gold" />
              {brand.phoneDisplay}
            </a>

            <p className="mt-10 text-xs leading-relaxed text-mist/70">
              Prix public relevé le {productPricesDate} chez {product.retailer}, susceptible de changer.
            </p>
          </div>
        </div>
      </div>
    </section>
  );
}
