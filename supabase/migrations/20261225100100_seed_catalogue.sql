-- Reprise des six produits de src/data/site.ts (publiés, stock de départ à ajuster dans /admin).
-- Idempotent : ne recrée pas les lignes existantes.

insert into public.categories (slug, name, position) values
  ('soin-sans-rincage', 'Soin sans rinçage', 1),
  ('apres-shampooing', 'Après-shampooing', 2),
  ('soin-renforcant', 'Soin renforçant', 3),
  ('gel-coiffant', 'Gel coiffant', 4),
  ('lait-coiffant', 'Lait coiffant', 5),
  ('creme-sans-rincage', 'Crème sans rinçage', 6)
on conflict (slug) do nothing;

insert into public.products
  (id, name, brand, category_id, size, description, retailer, retailer_url, price, stock, published, position)
values
  ('cantu-repair-cream', 'Shea Butter Leave-In Conditioning Repair Cream', 'Cantu',
    (select id from public.categories where slug = 'soin-sans-rincage'), '453 g',
    'Crème au beurre de karité et aux huiles naturelles, pour hydrater les cheveux texturés au quotidien.',
    'Cloud10 Beauty', 'https://www.cloud10beauty.com/fr-fr/products/cantu-leave-in-conditioning-repair-cream', 8.50, 10, true, 1),
  ('mielle-pomegranate', 'Pomegranate & Honey Leave-In Conditioner', 'Mielle Organics',
    (select id from public.categories where slug = 'apres-shampooing'), '355 ml',
    'Après-shampooing sans rinçage à l’huile de babassu et au miel, pour les cheveux crépus et frisés.',
    'Lookfantastic', 'https://www.lookfantastic.fr/p/13506521/', 16.09, 10, true, 2),
  ('creme-of-nature-argan', 'Argan Oil Strength & Shine Leave-In Conditioner', 'Creme of Nature',
    (select id from public.categories where slug = 'soin-renforcant'), '250 ml',
    'Soin sans rinçage à l’huile d’argan, pour renforcer les cheveux et leur donner de la brillance.',
    'Ethnibeautymarket', 'https://en.ethnibeautymarket.com/products/creme-of-nature-soin-capillaire-sans-rincage-force-brillance-argan-250ml', 5.38, 10, true, 3),
  ('sheamoisture-gel', 'Jamaican Black Castor Oil Gel Coiffant Tenue Forte', 'SheaMoisture',
    (select id from public.categories where slug = 'gel-coiffant'), '431 ml',
    'Gel coiffant à l’huile de ricin noir de Jamaïque, pour définir les boucles et les cheveux crépus.',
    'Lookfantastic', 'https://www.lookfantastic.fr/p/15654312/', 15.35, 10, true, 4),
  ('carols-daughter-milk', 'Hair Milk Styling Pudding', 'Carol’s Daughter',
    (select id from public.categories where slug = 'lait-coiffant'), '236 ml',
    'Lait capillaire nourrissant et revitalisant, pour définir les boucles et hydrater les longueurs.',
    'Ethnibeautymarket', 'https://en.ethnibeautymarket.com/products/carols-daughter-lait-capillaire-nourrissant-et-revitalisant-carols-daughter-styling-pouding-236-ml', 14.99, 10, true, 5),
  ('sheamoisture-coconut', 'Coconut & Hibiscus Crème sans rinçage', 'SheaMoisture',
    (select id from public.categories where slug = 'creme-sans-rincage'), '340 g',
    'Crème sans rinçage à la noix de coco et à l’hibiscus, pour les cheveux bouclés et frisés.',
    'Notino', 'https://www.notino.fr/shea-moisture/coconut-hibiscus-creme-sans-rincage-pour-cheveux-boucles/', 14.80, 10, true, 6)
on conflict (id) do nothing;

insert into public.product_images (product_id, url, alt, position)
select p.id, src.file, p.name, 0
from (values
  ('cantu-repair-cream', '/images/produit-cantu.jpg'),
  ('mielle-pomegranate', '/images/produit-mielle.jpg'),
  ('creme-of-nature-argan', '/images/produit-creme-of-nature.jpg'),
  ('sheamoisture-gel', '/images/produit-sheamoisture-gel.jpg'),
  ('carols-daughter-milk', '/images/produit-carols-daughter.jpg'),
  ('sheamoisture-coconut', '/images/produit-sheamoisture-coconut.jpg')
) as src(id, file)
join public.products p on p.id = src.id
where not exists (select 1 from public.product_images i where i.product_id = p.id);
