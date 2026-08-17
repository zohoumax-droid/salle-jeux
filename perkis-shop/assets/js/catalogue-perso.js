/* ============================================================
   Perkis Shop — Catalogue publié (votre catalogue à vous)
   ------------------------------------------------------------
   Ce fichier remplace le catalogue de démonstration une fois
   que vous avez composé le vôtre.

   COMMENT L'UTILISER
   1. Ouvrez admin.html → onglet « Produits », créez/modifiez vos
      articles et réglez vos paramètres.
   2. Onglet « Sauvegarde » → bouton « Publier le catalogue » :
      un fichier catalogue-perso.js est téléchargé.
   3. Remplacez CE fichier par celui téléchargé, puis mettez le
      site en ligne. Tous vos clients voient alors le nouveau
      catalogue.

   Tant que PERKIS.cataloguePublie vaut null, c'est le catalogue
   de démonstration (assets/js/catalogue.js) qui s'affiche.
   ============================================================ */

window.PERKIS = window.PERKIS || {};

PERKIS.cataloguePublie = null;

/* Exemple de contenu après publication :

PERKIS.cataloguePublie = {
  date: '2026-08-17T10:00:00.000Z',
  config: { nom: 'Perkis Shop', whatsapp: '229XXXXXXXX' },
  produits: [
    {
      id: 'prod-abc123',
      nom: 'Robe wax cintrée',
      rayon: 'femme',
      rayonNom: 'Mode Femme',
      sousCategorie: 'robes',
      sousCategorieNom: 'Robes',
      prix: 18500,
      prixBarre: 24000,
      marque: 'Atelier Cotonou',
      emoji: '👗',
      stock: 12,
      note: 4.6,
      avis: 34,
      ventes: 120,
      tailles: ['S', 'M', 'L'],
      couleurs: ['Multicolore'],
      tags: ['wax'],
      description: '…',
      details: ['…'],
      images: [],
      nouveau: true,
      promo: true,
      ajoute: '2026-08-01T00:00:00.000Z'
    }
  ]
};

*/
