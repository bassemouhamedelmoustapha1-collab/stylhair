import { useEffect, useRef, useState, type FormEvent } from 'react';
import { ArrowLeft, Plus, Trash2, Upload } from 'lucide-react';
import {
  adminCall,
  loadProducts,
  prepareImage,
  type AdminImage,
  type AdminProduct,
  type Category,
} from './api';
import { ConfirmDialog, Field, Notice, btnClass, inputClass } from './ui';

type VariantDraft = { id?: string; size: string; color: string; stock: string };

type Props = {
  product: AdminProduct | null;
  categories: Category[];
  existingIds: string[];
  onBack: () => void;
  onSaved: (id?: string) => void;
};

function slugify(text: string): string {
  return text
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-|-$/g, '')
    .slice(0, 60);
}

/** Date locale -> valeur de champ datetime-local (fuseau de l'administrateur). */
function toLocalInput(iso: string | null): string {
  if (!iso) return '';
  const d = new Date(iso);
  const pad = (n: number) => String(n).padStart(2, '0');
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}T${pad(d.getHours())}:${pad(d.getMinutes())}`;
}

export default function ProductEditor({ product, categories, existingIds, onBack, onSaved }: Props) {
  const isNew = product === null;
  const [name, setName] = useState(product?.name ?? '');
  const [brand, setBrand] = useState(product?.brand ?? '');
  const [categoryId, setCategoryId] = useState(product?.category_id ?? '');
  const [size, setSize] = useState(product?.size ?? '');
  const [description, setDescription] = useState(product?.description ?? '');
  const [retailer, setRetailer] = useState(product?.retailer ?? '');
  const [retailerUrl, setRetailerUrl] = useState(product?.retailer_url ?? '');
  const [price, setPrice] = useState(product ? String(product.price) : '');
  const [promoPrice, setPromoPrice] = useState(product?.promo_price != null ? String(product.promo_price) : '');
  const [promoLabel, setPromoLabel] = useState(product?.promo_label ?? '');
  const [promoEnds, setPromoEnds] = useState(toLocalInput(product?.promo_ends_at ?? null));
  const [stock, setStock] = useState(product ? String(product.stock) : '0');
  const [published, setPublished] = useState(product?.published ?? false);
  const [variants, setVariants] = useState<VariantDraft[]>(
    (product?.product_variants ?? []).map((v) => ({ id: v.id, size: v.size, color: v.color, stock: String(v.stock) })),
  );
  const [removedVariantIds, setRemovedVariantIds] = useState<string[]>([]);
  const [images, setImages] = useState<AdminImage[]>(product?.product_images ?? []);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const [ok, setOk] = useState('');
  const [pendingDelete, setPendingDelete] = useState<AdminImage | null>(null);
  const [queue, setQueue] = useState<{ file: File; preview: string }[]>([]);
  const replaceRef = useRef<HTMLInputElement>(null);
  const [replacing, setReplacing] = useState<AdminImage | null>(null);

  useEffect(() => () => queue.forEach((q) => URL.revokeObjectURL(q.preview)), [queue]);

  /** Recharge les photos du produit après un envoi ou une suppression. */
  async function refreshImages(id: string) {
    const fresh = (await loadProducts()).find((p) => p.id === id);
    setImages(fresh?.product_images ?? []);
  }

  function addVariant() {
    setVariants((v) => [...v, { size: '', color: '', stock: '0' }]);
  }
  function updateVariant(index: number, patch: Partial<VariantDraft>) {
    setVariants((list) => list.map((v, i) => (i === index ? { ...v, ...patch } : v)));
  }
  function removeVariant(index: number) {
    const target = variants[index];
    if (target.id) setRemovedVariantIds((ids) => [...ids, target.id as string]);
    setVariants((list) => list.filter((_, i) => i !== index));
  }

  async function save(e: FormEvent) {
    e.preventDefault();
    setError('');
    setOk('');
    const priceValue = Number(price.replace(',', '.'));
    const promoValue = promoPrice.trim() === '' ? null : Number(promoPrice.replace(',', '.'));
    if (!name.trim()) return setError('Le nom du produit est requis.');
    if (!Number.isFinite(priceValue) || priceValue < 0) return setError('Prix public invalide.');
    if (promoValue !== null && (!Number.isFinite(promoValue) || promoValue < 0 || promoValue >= priceValue)) {
      return setError('Le prix promotionnel doit être inférieur au prix public.');
    }
    const stockValue = Math.max(0, Math.trunc(Number(stock) || 0));
    const id = isNew ? uniqueId(slugify(name), existingIds) : product.id;
    setBusy(true);
    try {
      await adminCall('product.save', {
        id,
        name: name.trim(),
        brand: brand.trim(),
        category_id: categoryId || null,
        size: size.trim(),
        description: description.trim(),
        retailer: retailer.trim(),
        retailer_url: retailerUrl.trim(),
        price: priceValue,
        promo_price: promoValue,
        promo_label: promoLabel.trim(),
        promo_ends_at: promoEnds ? new Date(promoEnds).toISOString() : null,
        stock: stockValue,
        published,
      });
      for (const vid of removedVariantIds) await adminCall('variant.delete', { id: vid });
      for (const [index, v] of variants.entries()) {
        await adminCall('variant.save', {
          id: v.id,
          product_id: id,
          size: v.size.trim(),
          color: v.color.trim(),
          stock: Math.max(0, Math.trunc(Number(v.stock) || 0)),
          position: index,
        });
      }
      setRemovedVariantIds([]);
      setOk('Produit enregistré.');
      // Le parent recharge la liste et rouvre la fiche : les photos deviennent alors disponibles.
      onSaved(id);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Enregistrement impossible.');
    } finally {
      setBusy(false);
    }
  }

  function chooseFiles(files: FileList | null) {
    if (!files) return;
    const next = Array.from(files).map((file) => ({ file, preview: URL.createObjectURL(file) }));
    setQueue((q) => [...q, ...next]);
  }

  function dropFromQueue(index: number) {
    setQueue((q) => {
      URL.revokeObjectURL(q[index].preview);
      return q.filter((_, i) => i !== index);
    });
  }

  async function uploadQueue() {
    if (isNew || queue.length === 0) return;
    setBusy(true);
    setError('');
    try {
      for (const item of queue) {
        const img = await prepareImage(item.file);
        await adminCall('image.upload', {
          product_id: product!.id,
          ...img,
          alt: name,
          position: images.length,
        });
      }
      setQueue((q) => {
        q.forEach((i) => URL.revokeObjectURL(i.preview));
        return [];
      });
      await refreshImages(product!.id);
      onSaved();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Envoi impossible.');
    } finally {
      setBusy(false);
    }
  }

  async function replaceImage(file: File) {
    if (!replacing || isNew) return;
    setBusy(true);
    setError('');
    try {
      const img = await prepareImage(file);
      await adminCall('image.upload', { product_id: product!.id, ...img, alt: name, position: replacing.position });
      await adminCall('image.delete', { id: replacing.id });
      await refreshImages(product!.id);
      onSaved();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Remplacement impossible.');
    } finally {
      setReplacing(null);
      setBusy(false);
    }
  }

  async function deleteImage() {
    if (!pendingDelete) return;
    setBusy(true);
    try {
      await adminCall('image.delete', { id: pendingDelete.id });
      await refreshImages(product!.id);
      onSaved();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Suppression impossible.');
    } finally {
      setPendingDelete(null);
      setBusy(false);
    }
  }

  const hasVariants = variants.length > 0;

  return (
    <form onSubmit={save} className="space-y-10">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <button type="button" onClick={onBack} className={btnClass()}>
          <ArrowLeft className="h-4 w-4" /> Retour à la liste
        </button>
        <label className="flex items-center gap-3 text-sm text-cream">
          <input
            type="checkbox"
            checked={published}
            onChange={(e) => setPublished(e.target.checked)}
            className="h-4 w-4 accent-[#c6a46c]"
          />
          Publié sur la boutique
        </label>
      </div>

      {error && <Notice kind="error">{error}</Notice>}
      {ok && <Notice kind="ok">{ok}</Notice>}

      <section aria-labelledby="sec-info" className="grid gap-6 md:grid-cols-2">
        <h2 id="sec-info" className="md:col-span-2 font-display text-2xl text-cream">
          Informations
        </h2>
        <Field label="Nom *">
          <input className={inputClass} value={name} onChange={(e) => setName(e.target.value)} required />
        </Field>
        <Field label="Marque">
          <input className={inputClass} value={brand} onChange={(e) => setBrand(e.target.value)} />
        </Field>
        <Field label="Catégorie">
          <select className={inputClass} value={categoryId} onChange={(e) => setCategoryId(e.target.value)}>
            <option value="">Aucune</option>
            {categories.map((c) => (
              <option key={c.id} value={c.id}>
                {c.name}
              </option>
            ))}
          </select>
        </Field>
        <Field label="Format" hint="Ex. 453 g, 250 ml">
          <input className={inputClass} value={size} onChange={(e) => setSize(e.target.value)} />
        </Field>
        <div className="md:col-span-2">
          <Field label="Description">
            <textarea className={`${inputClass} min-h-28`} value={description} onChange={(e) => setDescription(e.target.value)} />
          </Field>
        </div>
        <Field label="Revendeur">
          <input className={inputClass} value={retailer} onChange={(e) => setRetailer(e.target.value)} />
        </Field>
        <Field label="Lien du revendeur">
          <input className={inputClass} type="url" value={retailerUrl} onChange={(e) => setRetailerUrl(e.target.value)} />
        </Field>
      </section>

      <section aria-labelledby="sec-price" className="grid gap-6 md:grid-cols-2 xl:grid-cols-4">
        <h2 id="sec-price" className="md:col-span-2 xl:col-span-4 font-display text-2xl text-cream">
          Prix et promotion
        </h2>
        <Field label="Prix public (€) *">
          <input className={inputClass} inputMode="decimal" value={price} onChange={(e) => setPrice(e.target.value)} required />
        </Field>
        <Field label="Prix promo (€)" hint="Laisser vide sans promotion">
          <input className={inputClass} inputMode="decimal" value={promoPrice} onChange={(e) => setPromoPrice(e.target.value)} />
        </Field>
        <Field label="Libellé promo">
          <input className={inputClass} placeholder="Ex. -20 % ce mois-ci" value={promoLabel} onChange={(e) => setPromoLabel(e.target.value)} />
        </Field>
        <Field label="Fin de la promo">
          <input className={inputClass} type="datetime-local" value={promoEnds} onChange={(e) => setPromoEnds(e.target.value)} />
        </Field>
      </section>

      <section aria-labelledby="sec-stock" className="space-y-6">
        <h2 id="sec-stock" className="font-display text-2xl text-cream">
          Variantes et stocks
        </h2>
        {!hasVariants && (
          <Field label="Stock du produit" hint="Utilisé quand le produit n'a aucune variante.">
            <input className={`${inputClass} max-w-xs`} inputMode="numeric" value={stock} onChange={(e) => setStock(e.target.value)} />
          </Field>
        )}
        <div className="space-y-3">
          {variants.map((v, i) => (
            <div key={v.id ?? `new-${i}`} className="grid grid-cols-2 gap-3 border border-white/10 p-4 md:grid-cols-[1fr_1fr_120px_auto] md:items-end">
              <Field label="Taille">
                <input className={inputClass} value={v.size} onChange={(e) => updateVariant(i, { size: e.target.value })} />
              </Field>
              <Field label="Couleur">
                <input className={inputClass} value={v.color} onChange={(e) => updateVariant(i, { color: e.target.value })} />
              </Field>
              <Field label="Stock">
                <input className={inputClass} inputMode="numeric" value={v.stock} onChange={(e) => updateVariant(i, { stock: e.target.value })} />
              </Field>
              <button type="button" onClick={() => removeVariant(i)} className={`${btnClass('danger')} col-span-2 md:col-span-1`} aria-label={`Supprimer la variante ${i + 1}`}>
                <Trash2 className="h-4 w-4" /> Retirer
              </button>
            </div>
          ))}
        </div>
        <button type="button" onClick={addVariant} className={btnClass()}>
          <Plus className="h-4 w-4" /> Ajouter une variante
        </button>
        {hasVariants && <p className="text-xs text-mist/70">Avec variantes, le stock total est la somme des variantes.</p>}
      </section>

      <section aria-labelledby="sec-photos" className="space-y-6">
        <h2 id="sec-photos" className="font-display text-2xl text-cream">
          Photos
        </h2>
        {isNew ? (
          <p className="text-sm text-mist">Enregistrez d’abord le produit pour ajouter des photos.</p>
        ) : (
          <>
            {images.length > 0 && (
              <ul className="grid grid-cols-2 gap-4 md:grid-cols-4">
                {images.map((img) => (
                  <li key={img.id} className="border border-white/10 bg-ink-soft p-2">
                    <img src={img.url} alt={`Photo de ${name}`} className="aspect-square w-full object-cover" loading="lazy" />
                    <div className="mt-2 flex gap-2">
                      <button type="button" onClick={() => { setReplacing(img); replaceRef.current?.click(); }} disabled={busy} className={`${btnClass()} flex-1 px-2 py-2`}>
                        Remplacer
                      </button>
                      <button type="button" onClick={() => setPendingDelete(img)} disabled={busy} className={`${btnClass('danger')} px-2 py-2`} aria-label="Supprimer cette photo">
                        <Trash2 className="h-4 w-4" />
                      </button>
                    </div>
                  </li>
                ))}
              </ul>
            )}
            <input ref={replaceRef} type="file" accept="image/jpeg,image/png,image/webp" className="sr-only" tabIndex={-1} aria-hidden="true"
              onChange={(e) => { const f = e.target.files?.[0]; e.target.value = ''; if (f) void replaceImage(f); }} />
            <div className="flex flex-wrap items-center gap-4">
              <label className={`${btnClass()} cursor-pointer`}>
                <Upload className="h-4 w-4" /> Choisir des photos
                <input type="file" multiple accept="image/jpeg,image/png,image/webp" className="sr-only"
                  onChange={(e) => { chooseFiles(e.target.files); e.target.value = ''; }} />
              </label>
              {queue.length > 0 && (
                <button type="button" onClick={uploadQueue} disabled={busy} className={btnClass('primary')}>
                  Envoyer {queue.length} photo{queue.length > 1 ? 's' : ''}
                </button>
              )}
            </div>
            {queue.length > 0 && (
              <ul className="grid grid-cols-2 gap-4 md:grid-cols-4" aria-label="Photos en attente d’envoi">
                {queue.map((q, i) => (
                  <li key={q.preview} className="border border-gold/40 bg-ink-soft p-2">
                    <img src={q.preview} alt={`Aperçu de ${q.file.name}`} className="aspect-square w-full object-cover" />
                    <button type="button" onClick={() => dropFromQueue(i)} className={`${btnClass()} mt-2 w-full px-2 py-2`}>
                      Retirer
                    </button>
                  </li>
                ))}
              </ul>
            )}
          </>
        )}
      </section>

      <div className="sticky bottom-0 -mx-6 flex flex-col gap-3 border-t border-white/10 bg-ink/95 px-6 py-5 backdrop-blur sm:flex-row sm:justify-end">
        <button type="submit" disabled={busy} className={btnClass('primary')}>
          {busy ? 'Enregistrement…' : 'Enregistrer le produit'}
        </button>
      </div>

      {pendingDelete && (
        <ConfirmDialog
          title="Supprimer cette photo ?"
          message="La photo sera retirée de la fiche et supprimée du stockage. Cette action est définitive."
          confirmLabel="Supprimer la photo"
          busy={busy}
          onCancel={() => setPendingDelete(null)}
          onConfirm={deleteImage}
        />
      )}
    </form>
  );
}

function uniqueId(base: string, taken: string[]): string {
  const root = base || 'produit';
  if (!taken.includes(root)) return root;
  let n = 2;
  while (taken.includes(`${root}-${n}`)) n++;
  return `${root}-${n}`;
}
