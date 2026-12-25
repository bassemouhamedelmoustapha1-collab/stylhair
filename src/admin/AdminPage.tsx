import { useEffect, useMemo, useState, type FormEvent, type ReactNode } from 'react';
import { ExternalLink, LogOut, Pencil, Plus, Power, Trash2 } from 'lucide-react';
import {
  adminCall,
  checkAdmin,
  eur,
  getSupabase,
  loadCategories,
  loadProducts,
  type AdminProduct,
  type Category,
} from './api';
import ProductEditor from './ProductEditor';
import { ConfirmDialog, Field, Notice, btnClass, inputClass } from './ui';

type Phase = 'loading' | 'signed-out' | 'denied' | 'ready';
type Tab = 'produits' | 'categories';

export default function AdminPage() {
  const [phase, setPhase] = useState<Phase>('loading');
  const [email, setEmail] = useState('');
  const [configError, setConfigError] = useState('');

  useEffect(() => {
    // Hors d'index : la page d'administration ne doit pas apparaître dans les moteurs de recherche.
    document.title = 'Administration | STYL HAIR';
    let meta = document.querySelector<HTMLMetaElement>('meta[name="robots"]');
    if (!meta) {
      meta = document.createElement('meta');
      meta.name = 'robots';
      document.head.appendChild(meta);
    }
    meta.content = 'noindex, nofollow';
  }, []);

  async function verify() {
    try {
      const { data } = await getSupabase().auth.getSession();
      if (!data.session) return setPhase('signed-out');
      const me = await checkAdmin();
      if (!me.admin) return setPhase('denied');
      setEmail(me.email);
      setPhase('ready');
    } catch (err) {
      setConfigError(err instanceof Error ? err.message : 'Erreur de configuration.');
      setPhase('signed-out');
    }
  }

  useEffect(() => {
    void verify();
    let sub: { unsubscribe: () => void } | undefined;
    try {
      sub = getSupabase().auth.onAuthStateChange((event) => {
        if (event === 'SIGNED_OUT') setPhase('signed-out');
      }).data.subscription;
    } catch {
      // Configuration absente : déjà signalée.
    }
    return () => sub?.unsubscribe();
  }, []);

  async function signOut() {
    await getSupabase().auth.signOut();
    setPhase('signed-out');
  }

  if (phase === 'loading') {
    return <Shell><p className="text-mist">Vérification de la session…</p></Shell>;
  }
  if (phase === 'signed-out') {
    return (
      <Shell>
        <LoginForm
          configError={configError}
          onSignedIn={async () => {
            await verify();
          }}
        />
      </Shell>
    );
  }
  if (phase === 'denied') {
    return (
      <Shell>
        <div className="mx-auto max-w-md space-y-6 text-center">
          <h1 className="font-display text-3xl text-cream">Accès refusé</h1>
          <p className="text-mist">Ce compte n’est pas administrateur.</p>
          <button type="button" onClick={signOut} className={btnClass()}>
            Se déconnecter
          </button>
        </div>
      </Shell>
    );
  }
  return (
    <Shell email={email} onSignOut={signOut}>
      <Dashboard />
    </Shell>
  );
}

function Shell({ children, email, onSignOut }: { children: ReactNode; email?: string; onSignOut?: () => void }) {
  return (
    <div className="min-h-screen bg-ink text-cream">
      <header className="sticky top-0 z-40 border-b border-white/10 bg-ink/95 backdrop-blur">
        <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-4 px-6 py-4">
          <div>
            <p className="font-display text-xl text-cream">STYL HAIR</p>
            <p className="text-[0.6rem] uppercase tracking-[0.3em] text-gold">Administration</p>
          </div>
          {email && onSignOut && (
            <div className="flex flex-wrap items-center gap-3">
              <span className="hidden text-xs text-mist sm:inline">{email}</span>
              <a href="/" className={btnClass()}>
                <ExternalLink className="h-4 w-4" /> Boutique
              </a>
              <button type="button" onClick={onSignOut} className={btnClass()}>
                <LogOut className="h-4 w-4" /> Déconnexion
              </button>
            </div>
          )}
        </div>
      </header>
      <main className="mx-auto max-w-7xl px-6 py-10">{children}</main>
    </div>
  );
}

function LoginForm({ configError, onSignedIn }: { configError: string; onSignedIn: () => Promise<void> }) {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState(configError);

  async function submit(e: FormEvent) {
    e.preventDefault();
    setBusy(true);
    setError('');
    try {
      const { error: authError } = await getSupabase().auth.signInWithPassword({ email: email.trim(), password });
      if (authError) setError('Adresse e-mail ou mot de passe incorrect.');
      else await onSignedIn();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Connexion impossible.');
    } finally {
      setPassword('');
      setBusy(false);
    }
  }

  return (
    <form onSubmit={submit} className="mx-auto max-w-md space-y-6 border border-white/10 bg-ink-soft p-8 md:p-10">
      <div>
        <h1 className="font-display text-3xl text-cream">Connexion</h1>
        <p className="mt-2 text-sm text-mist">Espace réservé à l’administrateur du salon.</p>
      </div>
      {error && <Notice kind="error">{error}</Notice>}
      <Field label="E-mail">
        <input className={inputClass} type="email" autoComplete="username" required value={email} onChange={(e) => setEmail(e.target.value)} />
      </Field>
      <Field label="Mot de passe">
        <input className={inputClass} type="password" autoComplete="current-password" required value={password} onChange={(e) => setPassword(e.target.value)} />
      </Field>
      <button type="submit" disabled={busy || !!configError} className={`${btnClass('primary')} w-full`}>
        {busy ? 'Connexion…' : 'Se connecter'}
      </button>
    </form>
  );
}

function Dashboard() {
  const [tab, setTab] = useState<Tab>('produits');
  const [products, setProducts] = useState<AdminProduct[]>([]);
  const [categories, setCategories] = useState<Category[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [editing, setEditing] = useState<AdminProduct | null | undefined>(undefined);
  const [editingKey, setEditingKey] = useState(0);

  async function reload(openId?: string) {
    try {
      const [p, c] = await Promise.all([loadProducts(), loadCategories()]);
      setProducts(p);
      setCategories(c);
      setError('');
      if (openId) {
        const found = p.find((x) => x.id === openId);
        if (found) {
          setEditing(found);
          setEditingKey((k) => k + 1);
        }
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Chargement impossible.');
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    void reload();
  }, []);

  if (editing !== undefined) {
    return (
      <ProductEditor
        key={`${editing?.id ?? 'new'}-${editingKey}`}
        product={editing}
        categories={categories}
        existingIds={products.map((p) => p.id)}
        onBack={() => {
          setEditing(undefined);
          void reload();
        }}
        onSaved={(id) => {
          void reload(id);
        }}
      />
    );
  }

  return (
    <div className="space-y-8">
      <nav aria-label="Sections" className="flex flex-wrap items-center gap-3 border-b border-white/10 pb-4">
        {(['produits', 'categories'] as Tab[]).map((t) => (
          <button
            key={t}
            type="button"
            onClick={() => setTab(t)}
            aria-current={tab === t ? 'page' : undefined}
            className={`px-4 py-2 text-[0.65rem] uppercase tracking-[0.25em] transition-colors ${tab === t ? 'bg-gold text-ink' : 'text-mist hover:text-cream'}`}
          >
            {t === 'produits' ? 'Produits' : 'Catégories'}
          </button>
        ))}
      </nav>

      {error && <Notice kind="error">{error}</Notice>}

      {tab === 'produits' ? (
        <ProductsList
          products={products}
          loading={loading}
          onEdit={(p) => {
            setEditing(p);
            setEditingKey((k) => k + 1);
          }}
          onNew={() => {
            setEditing(null);
            setEditingKey((k) => k + 1);
          }}
          onChanged={() => void reload()}
          onError={setError}
        />
      ) : (
        <CategoriesPanel categories={categories} onChanged={() => void reload()} onError={setError} />
      )}
    </div>
  );
}

function stockOf(p: AdminProduct): number {
  return p.product_variants.length > 0 ? p.product_variants.reduce((s, v) => s + v.stock, 0) : p.stock;
}

function ProductsList({
  products,
  loading,
  onEdit,
  onNew,
  onChanged,
  onError,
}: {
  products: AdminProduct[];
  loading: boolean;
  onEdit: (p: AdminProduct) => void;
  onNew: () => void;
  onChanged: () => void;
  onError: (m: string) => void;
}) {
  const [query, setQuery] = useState('');
  const [toDelete, setToDelete] = useState<AdminProduct | null>(null);
  const [busy, setBusy] = useState(false);

  const shown = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return products;
    return products.filter((p) => `${p.name} ${p.brand} ${p.categories?.name ?? ''}`.toLowerCase().includes(q));
  }, [products, query]);

  async function togglePublish(p: AdminProduct) {
    try {
      await adminCall('product.publish', { id: p.id, published: !p.published });
      onChanged();
    } catch (err) {
      onError(err instanceof Error ? err.message : 'Action impossible.');
    }
  }

  async function remove() {
    if (!toDelete) return;
    setBusy(true);
    try {
      await adminCall('product.delete', { id: toDelete.id });
      setToDelete(null);
      onChanged();
    } catch (err) {
      onError(err instanceof Error ? err.message : 'Suppression impossible.');
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div className="flex-1 sm:max-w-md">
          <label className="block">
            <span className="sr-only">Rechercher un produit</span>
            <input className={inputClass} type="search" placeholder="Rechercher un produit, une marque…" value={query} onChange={(e) => setQuery(e.target.value)} />
          </label>
        </div>
        <button type="button" onClick={onNew} className={btnClass('primary')}>
          <Plus className="h-4 w-4" /> Nouveau produit
        </button>
      </div>

      {loading ? (
        <p className="text-mist">Chargement des produits…</p>
      ) : shown.length === 0 ? (
        <p className="border border-dashed border-white/15 p-10 text-center text-mist">Aucun produit pour le moment.</p>
      ) : (
        <>
          {/* Ordinateur : tableau */}
          <div className="hidden overflow-x-auto md:block">
            <table className="w-full border-collapse text-left text-sm">
              <thead className="border-b border-white/15 text-[0.6rem] uppercase tracking-[0.25em] text-champagne">
                <tr>
                  <th scope="col" className="py-4 pr-4 font-normal">Produit</th>
                  <th scope="col" className="py-4 pr-4 font-normal">Catégorie</th>
                  <th scope="col" className="py-4 pr-4 font-normal">Prix</th>
                  <th scope="col" className="py-4 pr-4 font-normal">Stock</th>
                  <th scope="col" className="py-4 pr-4 font-normal">Statut</th>
                  <th scope="col" className="py-4 text-right font-normal">Actions</th>
                </tr>
              </thead>
              <tbody>
                {shown.map((p) => (
                  <ProductRow key={p.id} p={p} onEdit={onEdit} onToggle={togglePublish} onDelete={setToDelete} />
                ))}
              </tbody>
            </table>
          </div>
          {/* Mobile : cartes */}
          <ul className="space-y-4 md:hidden">
            {shown.map((p) => {
              const img = [...p.product_images].sort((a, b) => a.position - b.position)[0]?.url;
              return (
                <li key={p.id} className="border border-white/10 bg-ink-soft p-4">
                  <div className="flex gap-4">
                    {img ? <img src={img} alt="" className="h-20 w-20 shrink-0 object-cover" loading="lazy" /> : <div className="h-20 w-20 shrink-0 bg-white/5" />}
                    <div className="min-w-0 flex-1">
                      <p className="truncate font-display text-lg text-cream">{p.name}</p>
                      <p className="text-xs text-mist">{p.brand}</p>
                      <p className="mt-2 text-sm text-champagne">{priceLabel(p)}</p>
                      <p className="text-xs text-mist">Stock : {stockOf(p)} · {p.published ? 'Publié' : 'Brouillon'}</p>
                    </div>
                  </div>
                  <div className="mt-4 grid grid-cols-3 gap-2">
                    <button type="button" onClick={() => onEdit(p)} className={btnClass()}><Pencil className="h-4 w-4" /><span className="sr-only sm:not-sr-only">Modifier</span></button>
                    <button type="button" onClick={() => togglePublish(p)} className={btnClass()}><Power className="h-4 w-4" /><span className="sr-only sm:not-sr-only">{p.published ? 'Dépublier' : 'Publier'}</span></button>
                    <button type="button" onClick={() => setToDelete(p)} className={btnClass('danger')}><Trash2 className="h-4 w-4" /><span className="sr-only sm:not-sr-only">Supprimer</span></button>
                  </div>
                </li>
              );
            })}
          </ul>
        </>
      )}

      {toDelete && (
        <ConfirmDialog
          title="Supprimer ce produit ?"
          message={`« ${toDelete.name} » sera supprimé avec ses variantes et ses photos. Cette action est définitive.`}
          confirmLabel="Supprimer définitivement"
          busy={busy}
          onCancel={() => setToDelete(null)}
          onConfirm={remove}
        />
      )}
    </div>
  );
}

function priceLabel(p: AdminProduct): string {
  const promoActive = p.promo_price !== null && p.promo_price < p.price && (!p.promo_ends_at || Date.parse(p.promo_ends_at) > Date.now());
  return promoActive ? `${eur(p.promo_price as number)} (public ${eur(p.price)})` : eur(p.price);
}

function ProductRow({
  p,
  onEdit,
  onToggle,
  onDelete,
}: {
  p: AdminProduct;
  onEdit: (p: AdminProduct) => void;
  onToggle: (p: AdminProduct) => void;
  onDelete: (p: AdminProduct) => void;
}) {
  const img = [...p.product_images].sort((a, b) => a.position - b.position)[0]?.url;
  return (
    <tr className="border-b border-white/10 align-middle">
      <td className="py-4 pr-4">
        <div className="flex items-center gap-4">
          {img ? <img src={img} alt="" className="h-14 w-14 shrink-0 object-cover" loading="lazy" /> : <div className="h-14 w-14 shrink-0 bg-white/5" />}
          <div>
            <p className="font-display text-lg text-cream">{p.name}</p>
            <p className="text-xs text-mist">{p.brand} · {p.size}</p>
          </div>
        </div>
      </td>
      <td className="py-4 pr-4 text-mist">{p.categories?.name ?? '—'}</td>
      <td className="py-4 pr-4 text-champagne">{priceLabel(p)}</td>
      <td className="py-4 pr-4">
        <span className={stockOf(p) > 0 ? 'text-cream' : 'text-rose'}>{stockOf(p) > 0 ? stockOf(p) : 'Rupture'}</span>
      </td>
      <td className="py-4 pr-4">
        <span className={`text-[0.65rem] uppercase tracking-[0.2em] ${p.published ? 'text-sage' : 'text-mist'}`}>
          {p.published ? 'Publié' : 'Brouillon'}
        </span>
      </td>
      <td className="py-4">
        <div className="flex justify-end gap-2">
          <button type="button" onClick={() => onEdit(p)} className={btnClass()}>
            <Pencil className="h-4 w-4" /> Modifier
          </button>
          <button type="button" onClick={() => onToggle(p)} className={btnClass()}>
            <Power className="h-4 w-4" /> {p.published ? 'Dépublier' : 'Publier'}
          </button>
          <button type="button" onClick={() => onDelete(p)} className={btnClass('danger')} aria-label={`Supprimer ${p.name}`}>
            <Trash2 className="h-4 w-4" />
          </button>
        </div>
      </td>
    </tr>
  );
}

function CategoriesPanel({
  categories,
  onChanged,
  onError,
}: {
  categories: Category[];
  onChanged: () => void;
  onError: (m: string) => void;
}) {
  const [name, setName] = useState('');
  const [editId, setEditId] = useState<string | null>(null);
  const [toDelete, setToDelete] = useState<Category | null>(null);
  const [busy, setBusy] = useState(false);

  async function save(e: FormEvent) {
    e.preventDefault();
    if (!name.trim()) return;
    setBusy(true);
    try {
      await adminCall('category.save', { id: editId ?? undefined, name: name.trim(), position: editId ? undefined : categories.length + 1 });
      setName('');
      setEditId(null);
      onChanged();
    } catch (err) {
      onError(err instanceof Error ? err.message : 'Enregistrement impossible.');
    } finally {
      setBusy(false);
    }
  }

  async function remove() {
    if (!toDelete) return;
    setBusy(true);
    try {
      await adminCall('category.delete', { id: toDelete.id });
      setToDelete(null);
      onChanged();
    } catch (err) {
      onError(err instanceof Error ? err.message : 'Suppression impossible.');
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="grid gap-10 lg:grid-cols-[1fr_360px]">
      <ul className="divide-y divide-white/10 border border-white/10">
        {categories.length === 0 && <li className="p-6 text-mist">Aucune catégorie.</li>}
        {categories.map((c) => (
          <li key={c.id} className="flex items-center justify-between gap-4 p-5">
            <span className="font-display text-lg text-cream">{c.name}</span>
            <div className="flex gap-2">
              <button type="button" onClick={() => { setEditId(c.id); setName(c.name); }} className={btnClass()}>
                <Pencil className="h-4 w-4" /> Renommer
              </button>
              <button type="button" onClick={() => setToDelete(c)} className={btnClass('danger')} aria-label={`Supprimer la catégorie ${c.name}`}>
                <Trash2 className="h-4 w-4" />
              </button>
            </div>
          </li>
        ))}
      </ul>

      <form onSubmit={save} className="h-fit space-y-6 border border-white/10 bg-ink-soft p-6">
        <h2 className="font-display text-2xl text-cream">{editId ? 'Renommer la catégorie' : 'Nouvelle catégorie'}</h2>
        <Field label="Nom">
          <input className={inputClass} value={name} onChange={(e) => setName(e.target.value)} required />
        </Field>
        <div className="flex gap-3">
          <button type="submit" disabled={busy} className={btnClass('primary')}>{editId ? 'Enregistrer' : 'Ajouter'}</button>
          {editId && (
            <button type="button" onClick={() => { setEditId(null); setName(''); }} className={btnClass()}>Annuler</button>
          )}
        </div>
      </form>

      {toDelete && (
        <ConfirmDialog
          title="Supprimer cette catégorie ?"
          message={`Les produits de « ${toDelete.name} » restent publiés, sans catégorie.`}
          confirmLabel="Supprimer"
          busy={busy}
          onCancel={() => setToDelete(null)}
          onConfirm={remove}
        />
      )}
    </div>
  );
}
