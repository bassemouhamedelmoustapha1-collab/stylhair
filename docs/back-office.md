# Back-office STYL HAIR (/admin)

## Architecture

- **Base** : Supabase (projet `styl-hair`, région Europe). Schéma et données de départ dans `supabase/migrations/`, appliqués dans l'ordre des dates.
- **Lecture publique** : la boutique interroge `products` avec la clé publishable. La politique RLS ne renvoie que les produits publiés. En cas d'échec ou de délai dépassé (3 s), la liste de `src/data/site.ts` reste affichée.
- **Écritures** : toutes passent par `api/admin.ts` (fonction Vercel). Elle vérifie le jeton de session, puis `is_admin()`, puis exécute l'écriture avec le jeton de l'administrateur : les politiques RLS restent actives.
- **Authentification** : Supabase Auth, e-mail et mot de passe. Un seul administrateur, déclaré dans la table `admins`.
- **Photos** : bucket `product-images` (lecture publique, écriture administrateur).
- **Secrets** : aucune clé secrète n'est utilisée. Seules `VITE_SUPABASE_URL` et `VITE_SUPABASE_ANON_KEY` (clé publishable, publique) sont nécessaires.

## Mise en route (côté propriétaire)

1. **Variables Vercel** (Settings → Environment Variables, pour Production et Preview) :
   - `VITE_SUPABASE_URL` : `https://ljuzufzppfbeybxhzixk.supabase.co`
   - `VITE_SUPABASE_ANON_KEY` : la clé `sb_publishable_…` du projet (Supabase → Project Settings → API Keys).
   Puis redéployer.
2. **Compte administrateur** (Supabase → Authentication → Users → Add user → *Create new user*) : saisir l'e-mail et un mot de passe fort, cocher *Auto Confirm User*.
3. **Déclarer l'administrateur** (Supabase → SQL Editor), en remplaçant l'e-mail :
   ```sql
   insert into public.admins (user_id)
   select id from auth.users where email = 'VOTRE-EMAIL@exemple.fr'
   on conflict do nothing;
   ```
4. **Verrouiller les inscriptions** (Supabase → Authentication → Sign In / Providers) : désactiver *Allow new users to sign up*.
5. **Protection des mots de passe divulgués** (Authentication → Password security) : l'activer.

## Utilisation

- Ouvrir `https://stylhair.vercel.app/admin` (ou styl-hair.com/admin une fois le domaine branché).
- Produits : ajouter, modifier, publier ou dépublier, supprimer (avec confirmation).
- Fiche produit : informations, prix public, promotion (prix promo, libellé, date de fin), variantes (taille, couleur, stock), photos (aperçu, ajout multiple, remplacement, suppression).
- Catégories : ajouter, renommer, supprimer.
- Une photo est redimensionnée à 1600 px avant envoi (JPEG, 3 Mo maximum après compression).

## Migrations

- `20261225100000_back_office.sql` : tables, RLS, fonction `is_admin()`, bucket photos.
- `20261225100100_seed_catalogue.sql` : les six produits de `src/data/site.ts`, publiés, stock de départ à 10 (à ajuster dans /admin).

Pour une nouvelle migration : `supabase migration new <nom>` puis `supabase db push` (Supabase CLI), ou le connecteur Supabase.

## Tests effectués

- Fonction `/api/admin` : requête sans jeton et jeton invalide refusées (401).
- RLS : la clé publique lit seulement les produits publiés ; une insertion anonyme est refusée (401) ; un téléversement anonyme dans le bucket est refusé (400).
- Synchronisation : un produit publié apparaît sur la boutique avec son prix promo, son prix barré et son libellé ; en rupture de stock, le bouton d'ajout est désactivé ; dépublié, il disparaît.
- Parcours complet dans /admin (ajout, modification, suppression, photos) : **à faire avec le compte administrateur réel**.
