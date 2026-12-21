# Back-office STYL HAIR (Sanity)

Ce dossier contient le back-office où vous gérez les produits du coin produits.

## Ajouter ou modifier un produit

1. Ouvrez le back-office en ligne (adresse fournie après la mise en ligne, du type `https://styl-hair.sanity.studio`).
2. Connectez-vous avec le compte Sanity créé pour le projet.
3. Cliquez sur **Produit**, puis sur **+** pour en créer un, ou choisissez un produit existant.
4. Remplissez les champs. Les champs marqués d’une obligation (nom, identifiant, marque, prix) doivent être renseignés.
5. Ajoutez une photo dans **Photo du produit**. Vous pouvez la recadrer avec le point de focus.
6. Cliquez sur **Publish**. Le changement apparaît sur le site en quelques secondes.

Le champ **Identifiant** génère l’adresse de la page du produit (`/produits/identifiant`). Ne le modifiez pas après publication, sauf si vous voulez changer l’adresse.

## Mise en place (une seule fois, par le développeur)

```powershell
cd studio
npm install
npm run deploy
```

`npm run deploy` publie le back-office sur une adresse Sanity. Il vous demandera de vous connecter une fois.
