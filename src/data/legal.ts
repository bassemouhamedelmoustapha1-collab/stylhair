import { brand, footerLegal } from './site';

export type LegalPage = {
  id: string;
  title: string;
  intro: string;
  sections: { heading: string; body: string[] }[];
};

/**
 * Pages légales. Les textes marqués « [à compléter] » doivent être renseignés,
 * et l'ensemble relu par un professionnel avant mise en ligne.
 */
export const legalPages: LegalPage[] = [
  {
    id: 'mentions-legales',
    title: 'Mentions légales',
    intro: 'Informations sur l’éditeur du site et sur le salon.',
    sections: [
      {
        heading: 'Éditeur du site',
        body: [
          `${footerLegal.company}, ${footerLegal.legalForm}.`,
          `Siège social : ${footerLegal.headOffice}.`,
          `${footerLegal.registration}.`,
        ],
      },
      {
        heading: 'Salon',
        body: [`${brand.street}, ${brand.postalCode} ${brand.city}.`, `Téléphone : ${brand.phoneDisplay}.`],
      },
      {
        heading: 'Responsable de la publication',
        body: [footerLegal.director + '.'],
      },
      {
        heading: 'Hébergement',
        body: [footerLegal.host],
      },
      {
        heading: 'Propriété intellectuelle',
        body: [
          'Les textes, visuels et la mise en page de ce site sont protégés. Toute reproduction sans autorisation est interdite.',
          'Les noms de produits et de marques cités appartiennent à leurs fabricants respectifs.',
        ],
      },
    ],
  },
  {
    id: 'cgv',
    title: 'Conditions générales de vente',
    intro: 'Conditions applicables aux achats de produits effectués sur ce site. Version à relire avant mise en ligne.',
    sections: [
      {
        heading: 'Produits et prix',
        body: [
          'Les produits proposés sont décrits sur leur page. Les prix sont indiqués en euros, toutes taxes comprises.',
          'Le vendeur se réserve le droit de modifier ses prix à tout moment ; le prix applicable est celui affiché au moment de la commande.',
        ],
      },
      {
        heading: 'Commande et paiement',
        body: [
          'La commande est confirmée après paiement via la page de paiement sécurisée du prestataire de paiement.',
          'Le paiement est exigible à la commande.',
        ],
      },
      {
        heading: 'Livraison',
        body: ['[Modalités, délais et frais de livraison à compléter].'],
      },
      {
        heading: 'Droit de rétractation',
        body: [
          'Pour un achat à distance, le client dispose d’un délai de 14 jours pour se rétracter, sans avoir à justifier de motif, conformément au Code de la consommation.',
          'Les conditions de retour sont à compléter : [conditions de retour à compléter].',
        ],
      },
      {
        heading: 'Garantie et responsabilité',
        body: [
          'Les produits bénéficient de la garantie légale de conformité et de la garantie contre les vices cachés.',
        ],
      },
      {
        heading: 'Litiges',
        body: ['En cas de litige, le client peut recourir gratuitement à un médiateur de la consommation. [Médiateur à compléter].'],
      },
    ],
  },
  {
    id: 'confidentialite',
    title: 'Politique de confidentialité',
    intro: 'Comment sont utilisées les données personnelles collectées sur ce site.',
    sections: [
      {
        heading: 'Données collectées',
        body: [
          'Lorsque vous écrivez via le formulaire de contact, vos nom, adresse e-mail et message sont transmis à l’adresse e-mail du salon pour répondre à votre demande.',
          'Lors d’un achat, les données de paiement sont traitées directement par le prestataire de paiement. Le salon n’a pas accès à votre numéro de carte.',
        ],
      },
      {
        heading: 'Mesure d’audience',
        body: [
          'Si vous acceptez les cookies, des statistiques de fréquentation peuvent être collectées. Vous pouvez refuser à tout moment ; votre choix est conservé dans votre navigateur.',
        ],
      },
      {
        heading: 'Durée de conservation',
        body: ['[Durées de conservation à compléter].'],
      },
      {
        heading: 'Vos droits',
        body: [
          `Vous pouvez demander l’accès, la rectification ou la suppression de vos données en écrivant au salon : ${brand.street}, ${brand.postalCode} ${brand.city}, ou par téléphone au ${brand.phoneDisplay}.`,
          'Vous pouvez introduire une réclamation auprès de la CNIL.',
        ],
      },
    ],
  },
];
