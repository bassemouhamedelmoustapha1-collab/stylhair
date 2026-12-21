import { defineField, defineType } from 'sanity';

/** Produit du coin produits : modifiable depuis le back-office, sans passer par le développeur. */
export const product = defineType({
  name: 'product',
  title: 'Produit',
  type: 'document',
  fields: [
    defineField({
      name: 'name',
      title: 'Nom du produit',
      type: 'string',
      validation: (rule) => rule.required(),
    }),
    defineField({
      name: 'slug',
      title: 'Identifiant (utilisé dans l’adresse de la page)',
      type: 'slug',
      options: { source: 'name', maxLength: 96 },
      validation: (rule) => rule.required(),
    }),
    defineField({
      name: 'brand',
      title: 'Marque',
      type: 'string',
      validation: (rule) => rule.required(),
    }),
    defineField({
      name: 'category',
      title: 'Catégorie (ex. Soin sans rinçage, Gel coiffant)',
      type: 'string',
    }),
    defineField({
      name: 'size',
      title: 'Format (ex. 250 ml, 453 g)',
      type: 'string',
    }),
    defineField({
      name: 'price',
      title: 'Prix en euros, TTC',
      type: 'number',
      validation: (rule) => rule.required().min(0),
    }),
    defineField({
      name: 'text',
      title: 'Description courte',
      type: 'text',
      rows: 3,
    }),
    defineField({
      name: 'image',
      title: 'Photo du produit',
      type: 'image',
      options: { hotspot: true },
    }),
    defineField({
      name: 'retailer',
      title: 'Revendeur de référence (affiché sur la fiche)',
      type: 'string',
    }),
    defineField({
      name: 'url',
      title: 'Lien vers la fiche du revendeur',
      type: 'url',
    }),
    defineField({
      name: 'order',
      title: 'Ordre d’affichage (1 = premier)',
      type: 'number',
    }),
  ],
  orderings: [
    {
      title: 'Ordre d’affichage',
      name: 'orderAsc',
      by: [{ field: 'order', direction: 'asc' }],
    },
  ],
  preview: {
    select: { title: 'name', subtitle: 'brand', media: 'image' },
  },
});
