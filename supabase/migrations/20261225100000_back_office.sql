-- STYL HAIR : schéma du back-office.
-- Lecture publique des seuls produits publiés ; écriture réservée à l'administrateur (table admins).

create extension if not exists pgcrypto;

-- Administrateurs : une seule ligne, créée par l'équipe après la création du compte.
create table if not exists public.admins (
  user_id uuid primary key references auth.users (id) on delete cascade,
  created_at timestamptz not null default now()
);
alter table public.admins enable row level security;
-- Aucune politique : la table n'est lisible que via is_admin() (security definer).

create or replace function public.is_admin()
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select exists (select 1 from public.admins where user_id = auth.uid());
$$;
revoke all on function public.is_admin() from public;
grant execute on function public.is_admin() to anon, authenticated;

create table if not exists public.categories (
  id uuid primary key default gen_random_uuid(),
  slug text not null unique,
  name text not null,
  position integer not null default 0,
  created_at timestamptz not null default now()
);

create table if not exists public.products (
  id text primary key,
  name text not null,
  brand text not null default '',
  category_id uuid references public.categories (id) on delete set null,
  size text not null default '',
  description text not null default '',
  retailer text not null default '',
  retailer_url text not null default '',
  price numeric(10, 2) not null check (price >= 0),
  promo_price numeric(10, 2) check (promo_price is null or promo_price >= 0),
  promo_label text not null default '',
  promo_ends_at timestamptz,
  stock integer not null default 0 check (stock >= 0),
  published boolean not null default false,
  position integer not null default 0,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- Variantes (taille, couleur) avec stock propre à chaque variante.
create table if not exists public.product_variants (
  id uuid primary key default gen_random_uuid(),
  product_id text not null references public.products (id) on delete cascade,
  size text not null default '',
  color text not null default '',
  stock integer not null default 0 check (stock >= 0),
  position integer not null default 0,
  created_at timestamptz not null default now()
);
create index if not exists product_variants_product_idx on public.product_variants (product_id);

-- Images : URL publique (bucket Supabase Storage ou chemin /images/ d'origine).
create table if not exists public.product_images (
  id uuid primary key default gen_random_uuid(),
  product_id text not null references public.products (id) on delete cascade,
  url text not null,
  storage_path text,
  alt text not null default '',
  position integer not null default 0,
  created_at timestamptz not null default now()
);
create index if not exists product_images_product_idx on public.product_images (product_id);

-- updated_at automatique
create or replace function public.touch_updated_at()
returns trigger
language plpgsql
set search_path = public
as $$
begin
  new.updated_at := now();
  return new;
end;
$$;
drop trigger if exists products_touch_updated_at on public.products;
create trigger products_touch_updated_at
  before update on public.products
  for each row execute function public.touch_updated_at();

-- RLS
alter table public.categories enable row level security;
alter table public.products enable row level security;
alter table public.product_variants enable row level security;
alter table public.product_images enable row level security;

create policy "categories_read_all" on public.categories for select using (true);
create policy "categories_admin_write" on public.categories for all
  using (public.is_admin()) with check (public.is_admin());

create policy "products_read_published" on public.products for select
  using (published or public.is_admin());
create policy "products_admin_write" on public.products for all
  using (public.is_admin()) with check (public.is_admin());

create policy "variants_read_published" on public.product_variants for select
  using (
    public.is_admin()
    or exists (select 1 from public.products p where p.id = product_id and p.published)
  );
create policy "variants_admin_write" on public.product_variants for all
  using (public.is_admin()) with check (public.is_admin());

create policy "images_read_published" on public.product_images for select
  using (
    public.is_admin()
    or exists (select 1 from public.products p where p.id = product_id and p.published)
  );
create policy "images_admin_write" on public.product_images for all
  using (public.is_admin()) with check (public.is_admin());

-- Stockage des photos : bucket public en lecture, écriture réservée à l'administrateur.
insert into storage.buckets (id, name, public)
values ('product-images', 'product-images', true)
on conflict (id) do nothing;

drop policy if exists "product_images_public_read" on storage.objects;
create policy "product_images_public_read" on storage.objects for select
  using (bucket_id = 'product-images');

drop policy if exists "product_images_admin_insert" on storage.objects;
create policy "product_images_admin_insert" on storage.objects for insert
  to authenticated
  with check (bucket_id = 'product-images' and public.is_admin());

drop policy if exists "product_images_admin_update" on storage.objects;
create policy "product_images_admin_update" on storage.objects for update
  to authenticated
  using (bucket_id = 'product-images' and public.is_admin())
  with check (bucket_id = 'product-images' and public.is_admin());

drop policy if exists "product_images_admin_delete" on storage.objects;
create policy "product_images_admin_delete" on storage.objects for delete
  to authenticated
  using (bucket_id = 'product-images' and public.is_admin());
