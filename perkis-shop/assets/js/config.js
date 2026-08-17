/* ============================================================
   Perkis Shop — Configuration de la boutique
   ------------------------------------------------------------
   Tout ce qui se règle sans toucher au code est ici.
   Le back-office (admin.html) écrit par-dessus ces valeurs et
   les enregistre dans le navigateur : PERKIS.config est donc la
   valeur par défaut, PerkisStore.config() la valeur effective.
   ============================================================ */

window.PERKIS = window.PERKIS || {};

PERKIS.config = {
  /* --- Identité --- */
  nom: 'Perkis Shop',
  slogan: 'Tout ce qu\'il vous faut, livré au Bénin',
  baseline: 'Mode • Enfants • Maison • Jouets • Beauté',

  /* --- Contact --- */
  // Numéro WhatsApp qui reçoit les commandes.
  // Format international SANS le "+" ni espaces. Bénin = 229.
  // ⚠️ À REMPLACER par votre vrai numéro (back-office → Paramètres).
  whatsapp: '22900000000',
  telephone: '+229 00 00 00 00',
  email: 'contact@perkisshop.com',
  adresse: 'Cotonou, Bénin',
  facebook: '',
  instagram: '',
  tiktok: '',

  /* --- Devise --- */
  devise: 'FCFA',
  codeDevise: 'XOF',
  // Taux utilisés uniquement pour l'affichage indicatif hors zone FCFA.
  devisesSecondaires: {
    XOF: { libelle: 'Franc CFA (UEMOA)', symbole: 'FCFA', taux: 1 },
    GHS: { libelle: 'Cedi ghanéen', symbole: 'GH₵', taux: 0.0245 },
    NGN: { libelle: 'Naira nigérian', symbole: '₦', taux: 2.6 },
    EUR: { libelle: 'Euro', symbole: '€', taux: 0.001524 },
    USD: { libelle: 'Dollar US', symbole: '$', taux: 0.00165 }
  },

  /* --- Livraison ---
     Chaque zone : frais en FCFA, seuil de gratuité, délai annoncé.
     seuilGratuit = null → jamais gratuit sur cette zone.          */
  livraison: {
    zones: [
      { id: 'cotonou',   nom: 'Cotonou',                     frais: 1000, seuilGratuit: 25000, delai: 'Livraison en 24h' },
      { id: 'calavi',    nom: 'Abomey-Calavi / Godomey',     frais: 1500, seuilGratuit: 30000, delai: 'Livraison en 24h' },
      { id: 'porto',     nom: 'Porto-Novo / Sèmè-Podji',     frais: 2000, seuilGratuit: 40000, delai: '24 à 48h' },
      { id: 'ouidah',    nom: 'Ouidah / Allada / Grand-Popo', frais: 2500, seuilGratuit: 50000, delai: '48h' },
      { id: 'bohicon',   nom: 'Bohicon / Abomey / Lokossa',  frais: 3000, seuilGratuit: 60000, delai: '48 à 72h' },
      { id: 'parakou',   nom: 'Parakou / Djougou / Nord',    frais: 4000, seuilGratuit: null,  delai: '72h' },
      { id: 'benin',     nom: 'Autre ville du Bénin',        frais: 3500, seuilGratuit: null,  delai: '2 à 4 jours' },
      { id: 'sousregion', nom: 'Sous-région (Togo, Niger, Burkina, Côte d\'Ivoire…)', frais: 15000, seuilGratuit: null, delai: '5 à 10 jours — frais confirmés par WhatsApp' }
    ],
    // Quartiers proposés en autocomplétion pour Cotonou & alentours.
    quartiers: [
      'Akpakpa', 'Fidjrossè', 'Cadjèhoun', 'Gbégamey', 'Sainte-Rita', 'Zogbo',
      'Vèdoko', 'Mènontin', 'Agla', 'Godomey', 'Cocotomey', 'Calavi centre',
      'Jéricho', 'Haie Vive', 'Ganhi', 'Missèbo', 'Dantokpa', 'Zongo',
      'Aïdjèdo', 'Sikècodji', 'Kouhounou', 'Houéyiho', 'Sèmè', 'Pahou'
    ]
  },

  /* --- Paiement ---
     actif:false → le moyen est masqué au client.
     Les clés API se collent depuis le back-office.               */
  paiement: {
    momo: {
      actif: true,
      nom: 'MTN Mobile Money',
      code: 'momo',
      icone: '📱',
      numero: '',            // votre numéro marchand MTN MoMo
      titulaire: '',
      instructions: 'Envoyez le montant au numéro ci-dessus, puis renvoyez le SMS de confirmation sur WhatsApp.'
    },
    moov: {
      actif: true,
      nom: 'Moov Money',
      code: 'moov',
      icone: '💳',
      numero: '',
      titulaire: '',
      instructions: 'Envoyez le montant au numéro ci-dessus, puis renvoyez le SMS de confirmation sur WhatsApp.'
    },
    celtiis: {
      actif: true,
      nom: 'Celtiis Cash',
      code: 'celtiis',
      icone: '📶',
      numero: '',
      titulaire: '',
      instructions: 'Envoyez le montant au numéro ci-dessus, puis renvoyez le SMS de confirmation sur WhatsApp.'
    },
    livraison: {
      actif: true,
      nom: 'Paiement à la livraison',
      code: 'livraison',
      icone: '🚚',
      instructions: 'Vous payez en espèces au livreur, à la réception du colis.'
    },
    // Agrégateurs : paiement automatique Mobile Money + carte.
    // Renseignez la clé publique dans le back-office pour activer.
    kkiapay: {
      actif: false,
      nom: 'Payer en ligne (KkiaPay)',
      code: 'kkiapay',
      icone: '🔒',
      clePublique: '',
      sandbox: true,
      instructions: 'Mobile Money et carte bancaire, paiement immédiat et sécurisé.'
    },
    fedapay: {
      actif: false,
      nom: 'Payer en ligne (FedaPay)',
      code: 'fedapay',
      icone: '🔒',
      clePublique: '',
      sandbox: true,
      instructions: 'Mobile Money et carte bancaire, paiement immédiat et sécurisé.'
    }
  },

  /* --- Règles commerciales --- */
  commande: {
    minimum: 0,                 // montant minimum de commande (0 = aucun)
    prefixeReference: 'PK',
    stockFaible: 5,             // en dessous → badge « bientôt épuisé »
    delaiRetour: 3              // jours
  },

  /* --- Mise en avant sur l'accueil --- */
  banniere: {
    actif: true,
    titre: 'Bienvenue chez Perkis Shop',
    sousTitre: 'Mode femme & homme, enfants, jouets, maison, beauté — livrés partout au Bénin.',
    cta: 'Découvrir la boutique',
    lien: '#/boutique'
  },
  annonce: {
    actif: true,
    texte: '🚚 Livraison offerte à Cotonou dès 25 000 FCFA  •  📱 Commandez aussi par WhatsApp  •  💵 Paiement à la livraison disponible'
  },
  flash: {
    actif: true,
    titre: 'Ventes flash',
    // Fin de l'opération : chaque jour à minuit par défaut (compte à rebours).
    finQuotidienne: '23:59'
  },

  /* --- Divers --- */
  version: '1.0.0'
};
