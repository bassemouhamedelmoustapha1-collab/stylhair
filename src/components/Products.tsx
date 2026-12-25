import { ArrowUpRight, ShoppingBag } from 'lucide-react';
import { useCart } from '../lib/cart';
import { productPricesDate, products } from '../data/site';
import { useScrollStagger } from '../hooks/useScrollStagger';
import MediaFrame from './MediaFrame';
import SplitText from './SplitText';
import { navigate, productPath } from '../lib/router';

/** Coin produits : une sélection de produits capillaires, à renseigner en salon. */
export default function Products() {
  const gridRef = useScrollStagger<HTMLDivElement>('.product-card');
  const headRef = useScrollStagger<HTMLDivElement>('.stagger-item');
  const { add } = useCart();

  return (
    <section
      id="produits"
      aria-labelledby="produits-title"
      className="border-t border-white/5 bg-plum/40 px-6 py-32 lg:px-12 lg:py-40"
    >
      <div className="mx-auto max-w-[1600px]">
        <div ref={headRef} className="mb-16 grid gap-8 lg:grid-cols-12 lg:items-end">
          <div className="lg:col-span-7">
            <p className="stagger-item mb-6 text-[0.7rem] uppercase tracking-[0.4em] text-gold">Coin produits</p>
            <SplitText
              as="h2"
              id="produits-title"
              text="Les produits capillaires"
              className="font-display text-5xl text-cream md:text-7xl"
            />
          </div>
          <p className="stagger-item max-w-md text-sm leading-relaxed text-mist lg:col-span-4 lg:col-start-9">
            Une sélection pour prolonger le soin de vos cheveux et de vos coiffures entre deux rendez-vous. Notre équipe
            vous conseille en salon. Prix publics relevés le {productPricesDate} chez les revendeurs indiqués, susceptibles de changer.
          </p>
        </div>

        <div ref={gridRef} className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {products.map((p) => (
            <article
              key={p.id}
              className="product-card group flex flex-col border border-white/10 bg-ink transition-[transform,border-color,box-shadow] duration-700 ease-[cubic-bezier(0.16,1,0.3,1)] hover:-translate-y-2 hover:border-gold/50 hover:shadow-[0_40px_90px_-30px_rgba(198,164,108,0.3)]"
            >
              <div className="relative aspect-[4/3] overflow-hidden">
                <div className="h-full w-full transition-transform duration-[1.4s] ease-[cubic-bezier(0.16,1,0.3,1)] group-hover:scale-110">
                  <MediaFrame src={p.image} alt={`${p.name} : produit capillaire STYL HAIR`} label={p.category} />
                </div>
              </div>
              <div className="flex flex-1 flex-col p-7">
                <p className="text-[0.6rem] uppercase tracking-[0.3em] text-rose">{p.category}</p>
                <p className="mt-3 text-[0.65rem] uppercase tracking-[0.25em] text-mist">
                  {p.brand} · {p.size}
                </p>
                <h3 className="mt-2 font-display text-2xl text-cream">{p.name}</h3>
                <p className="mt-3 flex-1 text-sm leading-relaxed text-mist">{p.text}</p>
                <div className="mt-8 flex items-center justify-between gap-4 border-t border-white/10 pt-6">
                  <span className="flex flex-col">
                    <span className="font-display text-2xl text-cream">
                      {p.price.toLocaleString('fr-FR', { style: 'currency', currency: 'EUR' })}
                    </span>
                    {p.regularPrice !== undefined && (
                      <span className="text-xs text-mist line-through">
                        {p.regularPrice.toLocaleString('fr-FR', { style: 'currency', currency: 'EUR' })}
                      </span>
                    )}
                    {p.promoLabel && <span className="text-[0.6rem] uppercase tracking-[0.2em] text-gold">{p.promoLabel}</span>}
                    {p.inStock === false && <span className="text-[0.6rem] uppercase tracking-[0.2em] text-rose">Rupture de stock</span>}
                  </span>
                  <button
                    type="button"
                    disabled={p.inStock === false}
                    onClick={() => add(p.id)}
                    aria-label={`Ajouter ${p.name} au panier`}
                    className="ml-auto mr-4 flex h-11 w-11 items-center justify-center border border-gold/60 text-cream transition-colors hover:bg-gold hover:text-ink"
                  >
                    <ShoppingBag className="h-4 w-4" />
                  </button>
                  <a
                    href={productPath(p.id)}
                    onClick={(e) => {
                      e.preventDefault();
                      navigate(productPath(p.id));
                    }}
                    aria-label={`Voir le produit ${p.name}`}
                    className="inline-flex items-center gap-2 text-[0.65rem] uppercase tracking-[0.25em] text-cream transition-colors hover:text-gold"
                  >
                    Voir le produit
                    <ArrowUpRight className="h-4 w-4" />
                  </a>
                </div>
              </div>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}
