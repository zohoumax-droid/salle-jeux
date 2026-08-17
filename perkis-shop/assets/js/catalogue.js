/* ============================================================
   Perkis Shop — Rayons et catalogue produits
   ------------------------------------------------------------
   Les produits sont décrits sous forme compacte :
     ['Nom', prix, prixBarré, '🙂', 'Marque', 'tag1,tag2']
   prixBarré = 0 → pas de promotion.
   construireCatalogue() complète ensuite chaque produit
   (identifiant, note, stock, tailles, description…) de façon
   déterministe : la même fiche donne toujours le même résultat.

   Le back-office (admin.html) enregistre ses ajouts/modifications
   par-dessus ce fichier ; ce catalogue reste le fond de boutique.
   ============================================================ */

window.PERKIS = window.PERKIS || {};

(function () {
  'use strict';

  var fmt = PERKIS.fmt;

  /* =========================================================
     1. LES RAYONS
     ========================================================= */
  var RAYONS = [
    {
      id: 'femme', nom: 'Mode Femme', emoji: '👗', couleurA: '#f4b8c8', couleurB: '#c9457a',
      description: 'Robes, pagne wax, ensembles, chaussures, sacs et bijoux.',
      sousCategories: [
        { id: 'robes', nom: 'Robes', emoji: '👗' },
        { id: 'pagne', nom: 'Pagne & Wax', emoji: '🧵' },
        { id: 'ensembles', nom: 'Ensembles & Tailleurs', emoji: '👚' },
        { id: 'hauts', nom: 'Hauts & Chemisiers', emoji: '👕' },
        { id: 'jupes', nom: 'Jupes & Pantalons', emoji: '🩳' },
        { id: 'chaussures-f', nom: 'Chaussures femme', emoji: '👠' },
        { id: 'sacs', nom: 'Sacs & Maroquinerie', emoji: '👜' },
        { id: 'bijoux', nom: 'Bijoux & Accessoires', emoji: '💍' }
      ]
    },
    {
      id: 'homme', nom: 'Mode Homme', emoji: '👔', couleurA: '#8fb4d9', couleurB: '#1f4e79',
      description: 'Chemises, boubous, pantalons, baskets et montres.',
      sousCategories: [
        { id: 'chemises', nom: 'Chemises', emoji: '👔' },
        { id: 'tshirts', nom: 'T-shirts & Polos', emoji: '👕' },
        { id: 'pantalons', nom: 'Pantalons & Jeans', emoji: '👖' },
        { id: 'boubous', nom: 'Boubous & Tenues traditionnelles', emoji: '🥻' },
        { id: 'costumes', nom: 'Costumes & Vestes', emoji: '🤵' },
        { id: 'chaussures-h', nom: 'Chaussures homme', emoji: '👞' },
        { id: 'montres', nom: 'Montres', emoji: '⌚' },
        { id: 'accessoires-h', nom: 'Ceintures & Accessoires', emoji: '🎒' }
      ]
    },
    {
      id: 'enfant', nom: 'Enfants & Bébés', emoji: '🧒', couleurA: '#ffd88f', couleurB: '#e08a1e',
      description: 'Vêtements fille et garçon, layette bébé, puériculture.',
      sousCategories: [
        { id: 'fille', nom: 'Vêtements fille', emoji: '👧' },
        { id: 'garcon', nom: 'Vêtements garçon', emoji: '👦' },
        { id: 'bebe', nom: 'Bébé & Layette', emoji: '👶' },
        { id: 'chaussures-e', nom: 'Chaussures enfant', emoji: '👟' },
        { id: 'puericulture', nom: 'Puériculture & Soins', emoji: '🍼' }
      ]
    },
    {
      id: 'jouets', nom: 'Jouets & Jeux', emoji: '🧸', couleurA: '#ffd166', couleurB: '#e5580a',
      description: 'Éveil, poupées, voitures, jeux éducatifs et plein air.',
      sousCategories: [
        { id: 'eveil', nom: 'Éveil 0-3 ans', emoji: '🪀' },
        { id: 'poupees', nom: 'Poupées & Peluches', emoji: '🧸' },
        { id: 'vehicules', nom: 'Voitures & Véhicules', emoji: '🚗' },
        { id: 'educatif', nom: 'Jeux éducatifs', emoji: '🧩' },
        { id: 'pleinair', nom: 'Plein air', emoji: '⚽' },
        { id: 'societe', nom: 'Jeux de société', emoji: '🎲' }
      ]
    },
    {
      id: 'beaute', nom: 'Beauté & Soins', emoji: '💄', couleurA: '#f3c9d6', couleurB: '#a3305c',
      description: 'Soins visage et corps, cheveux, parfums, maquillage.',
      sousCategories: [
        { id: 'visage', nom: 'Soins visage & corps', emoji: '🧴' },
        { id: 'cheveux', nom: 'Cheveux & Perruques', emoji: '💇' },
        { id: 'parfums', nom: 'Parfums', emoji: '🌸' },
        { id: 'maquillage', nom: 'Maquillage', emoji: '💄' },
        { id: 'hygiene', nom: 'Hygiène', emoji: '🧼' }
      ]
    },
    {
      id: 'maison', nom: 'Maison & Cuisine', emoji: '🏠', couleurA: '#e8c9a0', couleurB: '#8a5a2b',
      description: 'Ustensiles, électroménager, décoration et linge de maison.',
      sousCategories: [
        { id: 'cuisine', nom: 'Cuisine & Ustensiles', emoji: '🍳' },
        { id: 'electromenager', nom: 'Électroménager', emoji: '🔌' },
        { id: 'deco', nom: 'Décoration', emoji: '🖼️' },
        { id: 'linge', nom: 'Linge de maison', emoji: '🛏️' },
        { id: 'rangement', nom: 'Rangement & Entretien', emoji: '🧹' }
      ]
    },
    {
      id: 'electronique', nom: 'Électronique & Téléphonie', emoji: '📱', couleurA: '#8fa8c8', couleurB: '#22364f',
      description: 'Téléphones, accessoires, audio, informatique et énergie solaire.',
      sousCategories: [
        { id: 'telephones', nom: 'Téléphones', emoji: '📱' },
        { id: 'accessoires-tel', nom: 'Accessoires téléphone', emoji: '🔋' },
        { id: 'audio', nom: 'Audio & Son', emoji: '🎧' },
        { id: 'informatique', nom: 'Informatique', emoji: '💻' },
        { id: 'energie', nom: 'Énergie & Solaire', emoji: '☀️' }
      ]
    },
    {
      id: 'sport', nom: 'Sport & Loisirs', emoji: '⚽', couleurA: '#a8dba8', couleurB: '#1f7a34',
      description: 'Fitness, football, bagagerie et équipements de plein air.',
      sousCategories: [
        { id: 'fitness', nom: 'Fitness & Musculation', emoji: '🏋️' },
        { id: 'football', nom: 'Football', emoji: '⚽' },
        { id: 'bagagerie', nom: 'Valises & Sacs de voyage', emoji: '🧳' },
        { id: 'outdoor', nom: 'Plein air & Camping', emoji: '⛺' }
      ]
    },
    {
      id: 'scolaire', nom: 'Scolaire & Bureau', emoji: '🎒', couleurA: '#f0d68f', couleurB: '#a8791a',
      description: 'Fournitures, cartables, papeterie et matériel de bureau.',
      sousCategories: [
        { id: 'fournitures', nom: 'Fournitures scolaires', emoji: '✏️' },
        { id: 'cartables', nom: 'Sacs & Cartables', emoji: '🎒' },
        { id: 'papeterie', nom: 'Papeterie & Bureau', emoji: '📎' },
        { id: 'livres', nom: 'Livres & Cahiers', emoji: '📚' }
      ]
    },
    {
      id: 'alimentaire', nom: 'Épicerie & Produits locaux', emoji: '🌾', couleurA: '#e8c86b', couleurB: '#96690f',
      description: 'Épices, huiles, céréales et spécialités du Bénin.',
      sousCategories: [
        { id: 'epices', nom: 'Épices & Condiments', emoji: '🌶️' },
        { id: 'huiles', nom: 'Huiles & Beurres', emoji: '🫒' },
        { id: 'cereales', nom: 'Céréales & Farines', emoji: '🌾' },
        { id: 'boissons', nom: 'Boissons', emoji: '🥤' }
      ]
    }
  ];

  /* =========================================================
     2. LES PRODUITS (format compact)
        ['Nom', prix, prixBarré, emoji, 'Marque', 'tags']
     ========================================================= */
  var BRUT = {
    femme: {
      robes: [
        ['Robe wax cintrée « Fifa »', 18500, 24000, '👗', 'Atelier Cotonou', 'wax,cérémonie,coton'],
        ['Robe longue fluide « Sènan »', 15000, 0, '👗', 'Atelier Cotonou', 'longue,été,fluide'],
        ['Robe de soirée sirène', 32000, 42000, '👗', 'Élégance Bénin', 'soirée,mariage,chic'],
        ['Robe chemise en lin', 16500, 0, '👗', 'Perkis Sélection', 'lin,bureau,décontracté'],
        ['Robe bazin brodée main', 45000, 0, '👗', 'Bazin Royal', 'bazin,brodé,cérémonie'],
        ['Robe d\'été à fleurs', 9500, 13000, '👗', 'Perkis Sélection', 'été,fleurs,léger']
      ],
      pagne: [
        ['Pagne wax 6 yards Hollandais', 28000, 35000, '🧵', 'Wax Premium', 'wax,6yards,hollandais'],
        ['Pagne wax 6 yards Ankara', 14000, 0, '🧵', 'Wax Premium', 'wax,ankara,coloré'],
        ['Bazin riche Getzner 5 yards', 52000, 65000, '🧵', 'Bazin Royal', 'bazin,getzner,luxe'],
        ['Coupon wax 2 yards assorti', 6500, 0, '🧵', 'Wax Premium', 'wax,coupon,accessoire'],
        ['Pagne tissé Kente', 38000, 0, '🧵', 'Tissage Ouest', 'kente,tissé,traditionnel']
      ],
      ensembles: [
        ['Ensemble tailleur pagne 2 pièces', 27500, 34000, '👚', 'Atelier Cotonou', 'tailleur,wax,bureau'],
        ['Ensemble jupe-crop top wax', 19000, 0, '👚', 'Élégance Bénin', 'wax,jeune,tendance'],
        ['Ensemble pantalon-veste bazin', 48000, 0, '👚', 'Bazin Royal', 'bazin,cérémonie'],
        ['Ensemble deux pièces satiné', 22000, 28000, '👚', 'Perkis Sélection', 'satin,soirée']
      ],
      hauts: [
        ['Chemisier en soie', 12500, 0, '👕', 'Perkis Sélection', 'soie,bureau,chic'],
        ['Top wax épaules dénudées', 8500, 11000, '👕', 'Élégance Bénin', 'wax,tendance'],
        ['Blouse brodée manches ballon', 11000, 0, '👕', 'Atelier Cotonou', 'brodé,élégant'],
        ['T-shirt coton uni femme', 4500, 0, '👕', 'Perkis Basics', 'coton,quotidien']
      ],
      jupes: [
        ['Jupe longue wax évasée', 12000, 0, '🩳', 'Atelier Cotonou', 'wax,longue'],
        ['Jupe crayon taille haute', 10500, 14000, '🩳', 'Perkis Sélection', 'bureau,crayon'],
        ['Pantalon palazzo fluide', 13500, 0, '🩳', 'Perkis Sélection', 'palazzo,confort'],
        ['Jean slim taille haute', 16000, 21000, '👖', 'Denim Co', 'jean,slim']
      ],
      'chaussures-f': [
        ['Escarpins vernis 8 cm', 22000, 29000, '👠', 'Élégance Bénin', 'escarpins,soirée'],
        ['Sandales plates tressées', 9500, 0, '👡', 'Perkis Sélection', 'plates,quotidien'],
        ['Baskets blanches femme', 24000, 0, '👟', 'UrbanStep', 'baskets,sport'],
        ['Mules à talon carré', 17500, 22000, '👡', 'Élégance Bénin', 'mules,tendance']
      ],
      sacs: [
        ['Sac à main cuir grainé', 28000, 36000, '👜', 'Maroquinerie Ganhi', 'cuir,main'],
        ['Sac cabas wax doublé', 12500, 0, '👜', 'Atelier Cotonou', 'wax,cabas'],
        ['Pochette de soirée pailletée', 8000, 0, '👛', 'Élégance Bénin', 'soirée,pochette'],
        ['Sac à dos femme mini', 15000, 19000, '🎒', 'UrbanStep', 'dos,mini']
      ],
      bijoux: [
        ['Parure collier + boucles dorée', 14000, 18500, '💍', 'Or de Cotonou', 'parure,doré'],
        ['Boucles d\'oreilles créoles', 5500, 0, '💍', 'Or de Cotonou', 'créoles'],
        ['Bracelet perles traditionnelles', 7500, 0, '📿', 'Artisanat Bénin', 'perles,artisanal'],
        ['Montre femme bracelet acier', 26000, 34000, '⌚', 'TimeLine', 'montre,acier']
      ]
    },

    homme: {
      chemises: [
        ['Chemise en lin manches longues', 15500, 20000, '👔', 'Perkis Sélection', 'lin,bureau'],
        ['Chemise wax coupe droite', 13000, 0, '👔', 'Atelier Cotonou', 'wax,tendance'],
        ['Chemisette coton imprimée', 9500, 12500, '👔', 'Perkis Basics', 'chemisette,été'],
        ['Chemise blanche cérémonie', 17000, 0, '👔', 'Élégance Bénin', 'blanc,cérémonie']
      ],
      tshirts: [
        ['T-shirt coton bio uni', 5500, 0, '👕', 'Perkis Basics', 'coton,quotidien'],
        ['Polo piqué manches courtes', 11500, 15000, '👕', 'Perkis Sélection', 'polo,classique'],
        ['T-shirt imprimé « 229 »', 7500, 0, '👕', 'Made in Bénin', 'imprimé,local'],
        ['Débardeur sport respirant', 6500, 0, '🎽', 'ActiveWear', 'sport,respirant']
      ],
      pantalons: [
        ['Jean droit brut', 19500, 25000, '👖', 'Denim Co', 'jean,droit'],
        ['Pantalon chino beige', 16000, 0, '👖', 'Perkis Sélection', 'chino,bureau'],
        ['Pantalon de costume noir', 22000, 0, '👖', 'Élégance Bénin', 'costume'],
        ['Jogging molleton', 12500, 16000, '🩳', 'ActiveWear', 'jogging,confort']
      ],
      boubous: [
        ['Boubou bazin brodé 3 pièces', 65000, 82000, '🥻', 'Bazin Royal', 'bazin,cérémonie,luxe'],
        ['Boubou wax homme 2 pièces', 32000, 0, '🥻', 'Atelier Cotonou', 'wax,traditionnel'],
        ['Ensemble kaftan brodé', 38000, 0, '🥻', 'Bazin Royal', 'kaftan,brodé'],
        ['Tenue traditionnelle enfant-père', 28000, 35000, '🥻', 'Made in Bénin', 'assorti,famille']
      ],
      costumes: [
        ['Costume 2 pièces slim marine', 78000, 95000, '🤵', 'Élégance Bénin', 'costume,mariage'],
        ['Veste blazer texturée', 42000, 0, '🤵', 'Perkis Sélection', 'blazer'],
        ['Gilet de costume assorti', 18000, 0, '🤵', 'Élégance Bénin', 'gilet']
      ],
      'chaussures-h': [
        ['Mocassins cuir véritable', 34000, 45000, '👞', 'Maroquinerie Ganhi', 'cuir,mocassins'],
        ['Baskets running homme', 27500, 0, '👟', 'UrbanStep', 'running,sport'],
        ['Sandales cuir artisanales', 12000, 0, '🩴', 'Artisanat Bénin', 'cuir,artisanal'],
        ['Chaussures de ville derby', 39000, 49000, '👞', 'Maroquinerie Ganhi', 'derby,cérémonie']
      ],
      montres: [
        ['Montre automatique acier', 68000, 89000, '⌚', 'TimeLine', 'automatique,luxe'],
        ['Montre digitale sport étanche', 14500, 0, '⌚', 'ActiveWear', 'digitale,étanche'],
        ['Montre classique bracelet cuir', 29000, 38000, '⌚', 'TimeLine', 'cuir,classique']
      ],
      'accessoires-h': [
        ['Ceinture cuir réversible', 11500, 0, '🎗️', 'Maroquinerie Ganhi', 'cuir,ceinture'],
        ['Portefeuille cuir 8 cartes', 13500, 17000, '👛', 'Maroquinerie Ganhi', 'cuir,portefeuille'],
        ['Casquette brodée', 6000, 0, '🧢', 'UrbanStep', 'casquette'],
        ['Sac à dos homme 25 L', 22000, 0, '🎒', 'UrbanStep', 'dos,voyage']
      ]
    },

    enfant: {
      fille: [
        ['Robe de princesse pailletée', 12500, 16000, '👧', 'Petits Princes', 'fête,robe'],
        ['Ensemble jupe + top wax fille', 9500, 0, '👧', 'Atelier Cotonou', 'wax,assorti'],
        ['Lot de 3 t-shirts fille', 8500, 11000, '👕', 'Perkis Basics', 'lot,coton'],
        ['Legging + tunique', 7500, 0, '👧', 'Petits Princes', 'confort'],
        ['Pyjama coton fille', 6500, 0, '🌙', 'Petits Princes', 'pyjama,nuit']
      ],
      garcon: [
        ['Ensemble short + chemise garçon', 10500, 13500, '👦', 'Petits Princes', 'ensemble,été'],
        ['Lot de 3 t-shirts garçon', 8500, 0, '👕', 'Perkis Basics', 'lot,coton'],
        ['Jean enfant taille élastique', 9000, 0, '👖', 'Denim Co', 'jean,confort'],
        ['Survêtement 2 pièces garçon', 13500, 17000, '🎽', 'ActiveWear', 'sport,survêtement'],
        ['Boubou wax garçon', 14000, 0, '🥻', 'Made in Bénin', 'traditionnel']
      ],
      bebe: [
        ['Body coton bébé lot de 5', 11000, 14500, '👶', 'Bébé Douceur', 'body,lot,coton'],
        ['Pyjama velours bébé', 7500, 0, '👶', 'Bébé Douceur', 'pyjama,velours'],
        ['Ensemble naissance 6 pièces', 18500, 24000, '🍼', 'Bébé Douceur', 'naissance,cadeau'],
        ['Gigoteuse légère', 12000, 0, '🌙', 'Bébé Douceur', 'sommeil'],
        ['Bavoirs imperméables lot de 4', 5500, 0, '👶', 'Bébé Douceur', 'bavoir,lot']
      ],
      'chaussures-e': [
        ['Baskets enfant scratch', 13500, 17500, '👟', 'UrbanStep', 'scratch,école'],
        ['Sandales bébé souples', 6500, 0, '👡', 'Bébé Douceur', 'souple,premier pas'],
        ['Chaussures de ville garçon', 15000, 0, '👞', 'Petits Princes', 'cérémonie'],
        ['Ballerines fille vernies', 11000, 14000, '🩰', 'Petits Princes', 'fête']
      ],
      puericulture: [
        ['Couches taille 3 — paquet 50', 9500, 12000, '🍼', 'Bébé Douceur', 'couches,paquet'],
        ['Biberon anti-colique 260 ml', 4500, 0, '🍼', 'Bébé Douceur', 'biberon'],
        ['Poussette canne pliable', 55000, 72000, '🚼', 'Bébé Douceur', 'poussette'],
        ['Baignoire bébé ergonomique', 14500, 0, '🛁', 'Bébé Douceur', 'bain'],
        ['Porte-bébé ventral', 22000, 28000, '🍼', 'Bébé Douceur', 'portage'],
        ['Lingettes bébé pack de 3', 4000, 0, '🧻', 'Bébé Douceur', 'hygiène,lot']
      ]
    },

    jouets: {
      eveil: [
        ['Tapis d\'éveil musical', 18500, 24000, '🪀', 'Kids World', 'éveil,musical'],
        ['Hochet et anneau de dentition', 3500, 0, '🪀', 'Kids World', 'dentition'],
        ['Cubes empilables 12 pièces', 6500, 0, '🧱', 'Kids World', 'empilable,motricité'],
        ['Trotteur porteur bébé', 26000, 33000, '🚼', 'Kids World', 'porteur,marche']
      ],
      poupees: [
        ['Poupée mannequin + tenues', 12500, 16500, '🧸', 'Kids World', 'poupée,mode'],
        ['Peluche lion géante 60 cm', 15000, 0, '🧸', 'Kids World', 'peluche,géante'],
        ['Poupée bébé qui parle', 18000, 0, '🧸', 'Kids World', 'interactif'],
        ['Coffret peluches lot de 3', 9500, 12500, '🧸', 'Kids World', 'lot,cadeau']
      ],
      vehicules: [
        ['Voiture télécommandée 4x4', 22000, 29000, '🚗', 'Kids World', 'télécommande,4x4'],
        ['Circuit de voitures 60 pièces', 17500, 0, '🛣️', 'Kids World', 'circuit'],
        ['Camion benne géant', 11000, 0, '🚚', 'Kids World', 'camion'],
        ['Moto cross à friction', 5500, 0, '🏍️', 'Kids World', 'friction']
      ],
      educatif: [
        ['Puzzle 100 pièces animaux', 6500, 0, '🧩', 'Kids World', 'puzzle,animaux'],
        ['Tableau magnétique double face', 16500, 21000, '🖍️', 'Kids World', 'dessin,écriture'],
        ['Jeu de construction 200 blocs', 19500, 0, '🧱', 'Kids World', 'construction'],
        ['Abaque et lettres en bois', 8500, 0, '🔤', 'Kids World', 'bois,apprentissage'],
        ['Microscope junior', 24000, 31000, '🔬', 'Kids World', 'science,découverte']
      ],
      pleinair: [
        ['Ballon de football taille 5', 7500, 0, '⚽', 'ActiveWear', 'football,ballon'],
        ['Trottinette pliable enfant', 32000, 42000, '🛴', 'Kids World', 'trottinette'],
        ['Vélo enfant 16 pouces', 68000, 0, '🚲', 'Kids World', 'vélo'],
        ['Piscine gonflable familiale', 28000, 36000, '🏊', 'Kids World', 'piscine,été'],
        ['Cerf-volant coloré', 4500, 0, '🪁', 'Kids World', 'plein air']
      ],
      societe: [
        ['Jeu de ludo traditionnel', 5500, 0, '🎲', 'Kids World', 'ludo,famille'],
        ['Jeu d\'échecs magnétique', 9500, 12500, '♟️', 'Kids World', 'échecs,stratégie'],
        ['Jeu d\'awalé en bois', 12000, 0, '🎲', 'Artisanat Bénin', 'awalé,traditionnel'],
        ['Cartes à jouer pack de 2', 2500, 0, '🃏', 'Kids World', 'cartes']
      ]
    },

    beaute: {
      visage: [
        ['Beurre de karité pur 500 g', 6500, 8500, '🧴', 'Karité Nature', 'karité,naturel,local'],
        ['Savon noir africain 250 g', 3500, 0, '🧼', 'Karité Nature', 'savon noir,local'],
        ['Crème hydratante visage', 8500, 0, '🧴', 'Glow Care', 'hydratant'],
        ['Huile de coco vierge 250 ml', 5500, 7000, '🥥', 'Karité Nature', 'coco,naturel'],
        ['Gommage corps au café', 7500, 0, '🧴', 'Glow Care', 'gommage']
      ],
      cheveux: [
        ['Perruque lace frontale 20 pouces', 65000, 85000, '💇', 'Hair Deluxe', 'perruque,lace'],
        ['Mèches brésiliennes lot de 3', 48000, 0, '💇', 'Hair Deluxe', 'mèches,brésilien'],
        ['Huile de ricin noire 100 ml', 4500, 0, '🧴', 'Karité Nature', 'ricin,pousse'],
        ['Shampooing hydratant 500 ml', 6500, 8500, '🧴', 'Glow Care', 'shampooing'],
        ['Bonnet satin protection nuit', 3000, 0, '🎀', 'Hair Deluxe', 'satin,nuit']
      ],
      parfums: [
        ['Eau de parfum femme 100 ml', 28000, 36000, '🌸', 'Fragrance Line', 'parfum,femme'],
        ['Eau de toilette homme 100 ml', 26000, 0, '🌿', 'Fragrance Line', 'parfum,homme'],
        ['Coffret 3 miniatures parfum', 18500, 24000, '🎁', 'Fragrance Line', 'coffret,cadeau'],
        ['Encens et parfum d\'ambiance', 5500, 0, '🕯️', 'Fragrance Line', 'ambiance']
      ],
      maquillage: [
        ['Palette 24 fards à paupières', 12500, 16500, '💄', 'Glow Care', 'palette,yeux'],
        ['Fond de teint longue tenue', 11000, 0, '💄', 'Glow Care', 'teint'],
        ['Rouge à lèvres mat lot de 4', 9500, 13000, '💋', 'Glow Care', 'lèvres,lot'],
        ['Kit pinceaux 12 pièces', 8500, 0, '🖌️', 'Glow Care', 'pinceaux']
      ],
      hygiene: [
        ['Gel douche familial 1 L', 4500, 0, '🧼', 'Glow Care', 'douche,famille'],
        ['Déodorant 48 h lot de 2', 5500, 7000, '🧴', 'Glow Care', 'déodorant,lot'],
        ['Brosse à dents électrique', 18500, 0, '🪥', 'Glow Care', 'dents,électrique'],
        ['Serviettes hygiéniques pack de 5', 6500, 0, '🧻', 'Glow Care', 'hygiène,pack']
      ]
    },

    maison: {
      cuisine: [
        ['Batterie de cuisine 12 pièces', 45000, 58000, '🍳', 'Maison Plus', 'casseroles,lot'],
        ['Marmite en fonte 8 L', 22000, 0, '🍲', 'Maison Plus', 'fonte,traditionnel'],
        ['Service de table 24 pièces', 32000, 42000, '🍽️', 'Maison Plus', 'vaisselle,service'],
        ['Set de couteaux + planche', 14500, 0, '🔪', 'Maison Plus', 'couteaux'],
        ['Thermos 2 L inox', 11500, 0, '🫖', 'Maison Plus', 'thermos']
      ],
      electromenager: [
        ['Ventilateur sur pied 3 vitesses', 32000, 41000, '🌀', 'CoolHome', 'ventilateur'],
        ['Blender chauffant 1,5 L', 38000, 0, '🥤', 'CoolHome', 'blender'],
        ['Fer à repasser vapeur', 16500, 21000, '👔', 'CoolHome', 'repassage'],
        ['Réchaud à gaz 2 feux', 42000, 0, '🔥', 'CoolHome', 'gaz,cuisson'],
        ['Bouilloire électrique 1,7 L', 12500, 0, '☕', 'CoolHome', 'bouilloire'],
        ['Micro-ondes 20 L', 78000, 95000, '🔌', 'CoolHome', 'micro-ondes']
      ],
      deco: [
        ['Tableau mural toile africaine', 18500, 24000, '🖼️', 'Déco Bénin', 'tableau,art'],
        ['Statuette bois sculptée main', 22000, 0, '🗿', 'Artisanat Bénin', 'bois,artisanal'],
        ['Guirlande LED 10 m', 5500, 0, '💡', 'Déco Bénin', 'led,lumière'],
        ['Miroir mural rond 60 cm', 26000, 33000, '🪞', 'Déco Bénin', 'miroir'],
        ['Vase céramique artisanal', 14000, 0, '🏺', 'Artisanat Bénin', 'céramique']
      ],
      linge: [
        ['Parure de lit 2 places 4 pièces', 28000, 36000, '🛏️', 'Maison Plus', 'lit,parure'],
        ['Moustiquaire imprégnée grand lit', 8500, 0, '🦟', 'Maison Plus', 'moustiquaire,santé'],
        ['Lot de 6 serviettes éponge', 16500, 21000, '🧺', 'Maison Plus', 'serviettes,lot'],
        ['Rideaux occultants 2 panneaux', 19500, 0, '🪟', 'Déco Bénin', 'rideaux']
      ],
      rangement: [
        ['Armoire penderie en tissu', 34000, 44000, '🚪', 'Maison Plus', 'penderie,rangement'],
        ['Lot de 5 boîtes de rangement', 12500, 0, '📦', 'Maison Plus', 'boîtes,lot'],
        ['Balai + seau à essorage', 11500, 15000, '🧹', 'Maison Plus', 'ménage'],
        ['Panier à linge pliable', 6500, 0, '🧺', 'Maison Plus', 'linge']
      ]
    },

    electronique: {
      telephones: [
        ['Smartphone 128 Go double SIM', 145000, 179000, '📱', 'TechLine', 'smartphone,4g'],
        ['Smartphone 64 Go entrée de gamme', 78000, 0, '📱', 'TechLine', 'smartphone,abordable'],
        ['Téléphone à touches longue autonomie', 18500, 0, '📞', 'TechLine', 'basique,autonomie'],
        ['Tablette 10 pouces 64 Go', 125000, 155000, '📱', 'TechLine', 'tablette']
      ],
      'accessoires-tel': [
        ['Batterie externe 20 000 mAh', 18500, 24000, '🔋', 'TechLine', 'powerbank'],
        ['Chargeur rapide 33 W + câble', 9500, 0, '🔌', 'TechLine', 'chargeur,rapide'],
        ['Coque antichoc transparente', 3500, 0, '📱', 'TechLine', 'coque,protection'],
        ['Verre trempé lot de 2', 3000, 4500, '🛡️', 'TechLine', 'écran,protection'],
        ['Support voiture magnétique', 6500, 0, '🚗', 'TechLine', 'support,voiture']
      ],
      audio: [
        ['Écouteurs sans fil Bluetooth', 22000, 29000, '🎧', 'SoundMax', 'bluetooth,sans fil'],
        ['Enceinte Bluetooth 20 W étanche', 34000, 0, '🔊', 'SoundMax', 'enceinte,étanche'],
        ['Casque audio arceau', 26500, 34000, '🎧', 'SoundMax', 'casque'],
        ['Sono portable karaoké + micro', 95000, 0, '🎤', 'SoundMax', 'sono,karaoké']
      ],
      informatique: [
        ['Ordinateur portable 15" 8 Go', 385000, 449000, '💻', 'TechLine', 'portable,bureautique'],
        ['Souris sans fil ergonomique', 6500, 0, '🖱️', 'TechLine', 'souris'],
        ['Clé USB 64 Go', 5500, 7500, '💾', 'TechLine', 'usb,stockage'],
        ['Imprimante jet d\'encre couleur', 92000, 0, '🖨️', 'TechLine', 'imprimante'],
        ['Disque dur externe 1 To', 45000, 58000, '💽', 'TechLine', 'stockage']
      ],
      energie: [
        ['Kit solaire 3 lampes + panneau', 68000, 85000, '☀️', 'SolarBénin', 'solaire,kit'],
        ['Lampe torche rechargeable', 5500, 0, '🔦', 'SolarBénin', 'torche'],
        ['Panneau solaire 100 W', 78000, 0, '☀️', 'SolarBénin', 'panneau,solaire'],
        ['Onduleur 1000 VA', 115000, 139000, '🔌', 'SolarBénin', 'onduleur,secours']
      ]
    },

    sport: {
      fitness: [
        ['Tapis de yoga antidérapant', 12500, 16000, '🧘', 'ActiveWear', 'yoga,tapis'],
        ['Haltères réglables 20 kg', 45000, 0, '🏋️', 'ActiveWear', 'musculation'],
        ['Corde à sauter à compteur', 4500, 0, '🪢', 'ActiveWear', 'cardio'],
        ['Banc de musculation pliable', 78000, 95000, '🏋️', 'ActiveWear', 'banc,musculation'],
        ['Ceinture de sudation', 6500, 0, '🎽', 'ActiveWear', 'sudation']
      ],
      football: [
        ['Maillot de foot personnalisable', 14500, 19000, '⚽', 'ActiveWear', 'maillot,personnalisé'],
        ['Crampons de football', 28000, 0, '👟', 'ActiveWear', 'crampons'],
        ['Ballon match cousu main', 12500, 0, '⚽', 'ActiveWear', 'ballon,match'],
        ['Protège-tibias + chaussettes', 7500, 9500, '🦵', 'ActiveWear', 'protection']
      ],
      bagagerie: [
        ['Valise rigide 4 roues 65 cm', 58000, 75000, '🧳', 'Voyage Plus', 'valise,voyage'],
        ['Set 3 valises assorties', 125000, 0, '🧳', 'Voyage Plus', 'set,valises'],
        ['Sac de voyage 60 L', 22000, 0, '🎒', 'Voyage Plus', 'sac,voyage'],
        ['Sac banane imperméable', 7500, 9500, '👝', 'UrbanStep', 'banane']
      ],
      outdoor: [
        ['Tente 4 places imperméable', 68000, 85000, '⛺', 'Voyage Plus', 'tente,camping'],
        ['Glacière isotherme 25 L', 24000, 0, '🧊', 'Voyage Plus', 'glacière'],
        ['Chaise pliante de camping', 12500, 0, '🪑', 'Voyage Plus', 'chaise'],
        ['Gourde isotherme 1 L', 8500, 11000, '🧴', 'ActiveWear', 'gourde']
      ]
    },

    scolaire: {
      fournitures: [
        ['Kit rentrée complet primaire', 18500, 24000, '✏️', 'École Pro', 'kit,rentrée,primaire'],
        ['Kit rentrée collège-lycée', 26500, 33000, '✏️', 'École Pro', 'kit,rentrée,collège'],
        ['Lot 12 stylos bleus', 2000, 0, '🖊️', 'École Pro', 'stylos,lot'],
        ['Boîte de 24 crayons de couleur', 3500, 0, '🖍️', 'École Pro', 'couleurs'],
        ['Set géométrie complet', 4500, 6000, '📐', 'École Pro', 'géométrie'],
        ['Calculatrice scientifique', 12500, 0, '🧮', 'École Pro', 'calculatrice,lycée']
      ],
      cartables: [
        ['Cartable primaire à roulettes', 24000, 31000, '🎒', 'École Pro', 'cartable,roulettes'],
        ['Sac à dos collège renforcé', 18500, 0, '🎒', 'École Pro', 'sac,collège'],
        ['Trousse 3 compartiments', 4500, 0, '✏️', 'École Pro', 'trousse'],
        ['Sac à goûter isotherme', 6500, 8500, '🥪', 'École Pro', 'goûter']
      ],
      papeterie: [
        ['Ramette papier A4 500 feuilles', 4500, 0, '📄', 'Bureau Plus', 'papier,a4'],
        ['Agrafeuse + boîte d\'agrafes', 5500, 0, '📎', 'Bureau Plus', 'agrafeuse'],
        ['Classeur à levier lot de 3', 8500, 11000, '📁', 'Bureau Plus', 'classeur,lot'],
        ['Tampon encreur personnalisable', 12500, 0, '🖲️', 'Bureau Plus', 'tampon']
      ],
      livres: [
        ['Lot 10 cahiers 200 pages', 9500, 12500, '📚', 'École Pro', 'cahiers,lot'],
        ['Dictionnaire français illustré', 14500, 0, '📖', 'École Pro', 'dictionnaire'],
        ['Cahier de textes annuel', 3500, 0, '📓', 'École Pro', 'textes'],
        ['Livres de contes africains lot de 3', 11500, 15000, '📚', 'Made in Bénin', 'contes,jeunesse']
      ]
    },

    alimentaire: {
      epices: [
        ['Piment séché moulu 250 g', 2500, 0, '🌶️', 'Saveurs du Bénin', 'piment,local'],
        ['Mélange d\'épices grillades 200 g', 3500, 4500, '🧂', 'Saveurs du Bénin', 'épices,grillade'],
        ['Poivre noir moulu 100 g', 2000, 0, '🧂', 'Saveurs du Bénin', 'poivre'],
        ['Cube bouillon lot de 5 paquets', 4500, 0, '🍲', 'Saveurs du Bénin', 'bouillon,lot']
      ],
      huiles: [
        ['Huile de palme rouge 1 L', 3500, 0, '🫒', 'Saveurs du Bénin', 'palme,local'],
        ['Huile d\'arachide 5 L', 14500, 18000, '🫒', 'Saveurs du Bénin', 'arachide,bidon'],
        ['Beurre de karité alimentaire 1 kg', 8500, 0, '🧈', 'Karité Nature', 'karité,cuisine'],
        ['Huile de coco pressée à froid 1 L', 9500, 0, '🥥', 'Karité Nature', 'coco']
      ],
      cereales: [
        ['Riz parfumé 25 kg', 32000, 39000, '🌾', 'Saveurs du Bénin', 'riz,sac'],
        ['Farine de maïs 5 kg', 5500, 0, '🌽', 'Saveurs du Bénin', 'maïs,farine'],
        ['Gari fin 5 kg', 6500, 0, '🌾', 'Saveurs du Bénin', 'gari,local'],
        ['Haricots niébé 5 kg', 12500, 15500, '🫘', 'Saveurs du Bénin', 'haricot,niébé'],
        ['Tapioca 2 kg', 4500, 0, '🥣', 'Saveurs du Bénin', 'tapioca']
      ],
      boissons: [
        ['Jus de bissap naturel 1 L', 2500, 0, '🥤', 'Saveurs du Bénin', 'bissap,naturel'],
        ['Jus de gingembre 1 L', 3000, 0, '🥤', 'Saveurs du Bénin', 'gingembre'],
        ['Café moulu du terroir 500 g', 8500, 11000, '☕', 'Saveurs du Bénin', 'café,local'],
        ['Tisane citronnelle 100 g', 3500, 0, '🍵', 'Saveurs du Bénin', 'tisane']
      ]
    }
  };

  /* =========================================================
     3. ENRICHISSEMENT AUTOMATIQUE
     ========================================================= */

  /* Tailles proposées selon la sous-catégorie. */
  var GRILLES = {
    vetementFemme: ['XS', 'S', 'M', 'L', 'XL', 'XXL'],
    vetementHomme: ['S', 'M', 'L', 'XL', 'XXL', '3XL'],
    chaussureFemme: ['36', '37', '38', '39', '40', '41'],
    chaussureHomme: ['39', '40', '41', '42', '43', '44', '45'],
    chaussureEnfant: ['24', '26', '28', '30', '32', '34'],
    enfant: ['2-3 ans', '4-5 ans', '6-7 ans', '8-9 ans', '10-12 ans'],
    bebe: ['0-3 mois', '3-6 mois', '6-12 mois', '12-18 mois', '18-24 mois'],
    pagne: ['2 yards', '4 yards', '6 yards']
  };

  var TAILLES_PAR_SOUSCAT = {
    robes: 'vetementFemme', ensembles: 'vetementFemme', hauts: 'vetementFemme', jupes: 'vetementFemme',
    'chaussures-f': 'chaussureFemme',
    chemises: 'vetementHomme', tshirts: 'vetementHomme', pantalons: 'vetementHomme',
    boubous: 'vetementHomme', costumes: 'vetementHomme', 'chaussures-h': 'chaussureHomme',
    fille: 'enfant', garcon: 'enfant', bebe: 'bebe', 'chaussures-e': 'chaussureEnfant',
    pagne: 'pagne'
  };

  var COULEURS_MODE = ['Noir', 'Blanc', 'Bleu', 'Rouge', 'Vert', 'Jaune', 'Beige', 'Multicolore'];

  /* Caractéristiques génériques par rayon. */
  var DETAILS = {
    femme: ['Coupe ajustée, tomber impeccable', 'Tissu sélectionné pour le climat du Bénin', 'Lavage à la main recommandé', 'Échange possible sous 3 jours'],
    homme: ['Coupe moderne confortable', 'Finitions soignées', 'Entretien facile', 'Échange possible sous 3 jours'],
    enfant: ['Matières douces pour la peau', 'Coutures renforcées', 'Lavable en machine à 30°', 'Conforme aux normes enfant'],
    jouets: ['Sans petites pièces dangereuses', 'Matériaux résistants', 'Notice incluse', 'Piles non fournies sauf mention'],
    beaute: ['Produit d\'origine garantie', 'Convient à tous types de peau', 'À conserver à l\'abri du soleil', 'Date de péremption longue'],
    maison: ['Qualité robuste, usage quotidien', 'Nettoyage facile', 'Garantie 6 mois sur les défauts', 'Livré emballé'],
    electronique: ['Produit testé avant expédition', 'Garantie 6 mois', 'Notice et accessoires inclus', 'Compatible réseau béninois'],
    sport: ['Matériaux résistants à l\'usage intensif', 'Léger et respirant', 'Entretien simple', 'Garantie 3 mois'],
    scolaire: ['Conforme au programme scolaire', 'Qualité durable toute l\'année', 'Prix étudié pour la rentrée', 'Disponible en gros'],
    alimentaire: ['Produit local sélectionné', 'Emballage hermétique', 'À conserver au sec', 'Vente en gros possible']
  };

  function grilleTailles(sousCat) {
    var cle = TAILLES_PAR_SOUSCAT[sousCat];
    return cle ? GRILLES[cle].slice() : [];
  }

  function couleurs(rayonId, h) {
    if (['femme', 'homme', 'enfant'].indexOf(rayonId) === -1) return [];
    var debut = h % 4;
    return COULEURS_MODE.slice(debut, debut + 4);
  }

  function description(nom, rayon, sousCat) {
    var sc = sousCat ? sousCat.nom.toLowerCase() : rayon.nom.toLowerCase();
    return nom + ' — une sélection Perkis Shop du rayon ' + sc + '. ' +
      'Article vérifié par notre équipe à Cotonou avant expédition, ' +
      'livré partout au Bénin et bientôt dans toute la sous-région. ' +
      'Payez par Mobile Money, en ligne ou à la livraison.';
  }

  /* Construit la liste complète des produits à partir de BRUT. */
  function construireCatalogue() {
    var produits = [];
    var maintenant = Date.now();

    RAYONS.forEach(function (rayon) {
      var groupes = BRUT[rayon.id] || {};
      rayon.sousCategories.forEach(function (sousCat) {
        var liste = groupes[sousCat.id] || [];
        liste.forEach(function (ligne, index) {
          var nom = ligne[0];
          var h = fmt.hash(rayon.id + sousCat.id + nom);
          var prixBarre = ligne[2] || 0;
          var stock = 3 + (h % 40);

          produits.push({
            id: rayon.id + '-' + sousCat.id + '-' + (index + 1) + '-' + (h % 997),
            nom: nom,
            rayon: rayon.id,
            rayonNom: rayon.nom,
            sousCategorie: sousCat.id,
            sousCategorieNom: sousCat.nom,
            prix: ligne[1],
            prixBarre: prixBarre,
            emoji: ligne[3] || sousCat.emoji || rayon.emoji,
            marque: ligne[4] || 'Perkis Shop',
            tags: (ligne[5] || '').split(',').filter(Boolean),
            note: Math.round((3.6 + (h % 14) / 10) * 10) / 10,   // 3.6 → 4.9
            avis: 4 + (h % 260),
            stock: stock,
            ventes: 5 + (h % 400),
            tailles: grilleTailles(sousCat.id),
            couleurs: couleurs(rayon.id, h),
            description: description(nom, rayon, sousCat),
            details: DETAILS[rayon.id] || DETAILS.maison,
            nouveau: (h % 7) === 0,
            populaire: (h % 5) === 0,
            promo: prixBarre > ligne[1],
            // Date d'ajout étalée sur les 120 derniers jours (tri « nouveautés »).
            ajoute: new Date(maintenant - (h % 120) * 86400000).toISOString(),
            images: []
          });
        });
      });
    });

    return produits;
  }

  PERKIS.rayons = RAYONS;
  PERKIS.produitsBase = construireCatalogue();
  PERKIS.construireCatalogue = construireCatalogue;
})();
