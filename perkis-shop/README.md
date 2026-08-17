# Perkis Shop

Boutique en ligne pour le Bénin : mode femme et homme, enfants et bébés, jouets,
beauté, maison, électronique, sport, scolaire et produits locaux.
10 rayons, 54 sous-catégories, 236 articles de démonstration prêts à remplacer
par les vôtres.

Le site fonctionne **sans serveur et sans abonnement** : ce sont des fichiers
HTML, CSS et JavaScript que l'on dépose sur un hébergement gratuit
(GitHub Pages, Netlify…). Il s'installe aussi comme une application sur
Android, iPhone et PC, et reste consultable avec une connexion faible.

---

## 1. Voir le site

| Page | Adresse |
|---|---|
| La boutique | `perkis-shop/index.html` |
| L'espace de gestion | `perkis-shop/admin.html` |

Une fois publié sur GitHub Pages, l'adresse ressemble à :
`https://zohoumax-droid.github.io/salle-jeux/perkis-shop/`

Pour essayer sur votre ordinateur, ouvrez un terminal dans le dossier
`perkis-shop` et lancez :

```bash
python3 -m http.server 8000
```

puis rendez-vous sur <http://localhost:8000>.

---

## 2. Les trois choses à faire avant d'ouvrir

Tout se règle dans **admin.html → Paramètres**, sans toucher au code.

### a. Votre numéro WhatsApp — indispensable

C'est lui qui reçoit les commandes. Format international, sans « + » ni espaces.
Pour le Bénin, commencez par `229` :

```
2290197000000
```

Tant qu'il n'est pas renseigné, un avertissement s'affiche sur le tableau de bord.

### b. Vos numéros Mobile Money

Renseignez vos numéros **MTN MoMo**, **Moov Money** et **Celtiis Cash**.
Ils s'affichent au client au moment de payer.

### c. Vos frais de livraison

Huit zones sont pré-remplies (Cotonou, Calavi, Porto-Novo, Ouidah, Bohicon,
Parakou, reste du Bénin, sous-région). Ajustez les montants et les seuils de
livraison offerte.

---

## 3. Comment une commande arrive jusqu'à vous

1. Le client remplit son panier et valide sa commande.
2. Le site produit un récapitulatif complet — articles, tailles, total,
   nom, téléphone, quartier, point de repère, moyen de paiement.
3. Le client appuie sur **Envoyer sur WhatsApp** : le message arrive chez vous,
   déjà rédigé.
4. Vous confirmez, vous encaissez, vous livrez.

Le client peut aussi commander directement depuis le panier ou depuis une fiche
produit par WhatsApp, sans passer par le tunnel.

**À savoir :** l'onglet « Commandes » du back-office ne montre que les commandes
passées depuis *votre* appareil. Les commandes de vos clients arrivent sur
**WhatsApp** — c'est votre véritable boîte de réception.

---

## 4. Gérer votre catalogue

Dans **admin.html → Produits** : ajouter, modifier, supprimer, gérer les prix,
les prix barrés, le stock, les tailles, les couleurs et les photos.
Les photos sont automatiquement réduites à 800 pixels.

### Publier vos changements — l'étape à ne pas oublier

Vos modifications sont d'abord enregistrées **sur votre appareil uniquement**.
Pour que vos clients les voient :

1. **Sauvegarde → Télécharger le fichier de publication**
2. Un fichier `catalogue-perso.js` est téléchargé.
3. Remplacez par ce fichier celui qui se trouve dans
   `perkis-shop/assets/js/catalogue-perso.js`.
4. Remettez le site en ligne (commit + push si vous utilisez GitHub Pages).

Vos clients voient alors le nouveau catalogue.

> Ce détour existe parce que le site n'a pas de serveur — c'est ce qui le rend
> gratuit. Voir la section 7 pour supprimer cette étape.

**Sauvegardez régulièrement** (Sauvegarde → Exporter) : les données vivent dans
votre navigateur. Vider les données du navigateur ou changer de téléphone sans
sauvegarde vous ferait tout perdre.

---

## 5. Encaisser automatiquement (paiement en ligne)

Le paiement par carte et Mobile Money automatisé passe par un agrégateur
béninois : **KkiaPay** ou **FedaPay**.

1. Ouvrez un compte marchand chez l'un des deux.
2. Copiez votre **clé publique**.
3. Collez-la dans **Paramètres → Paiement en ligne**, activez, décochez le mode
   test quand vous êtes prêt.

Le moyen de paiement apparaît alors automatiquement dans le tunnel de commande.
Sans clé, il reste masqué : les clients ne voient jamais une option qui ne
fonctionne pas.

### Point de sécurité à connaître

- **Ne collez jamais une clé privée** dans ce site : tous ses fichiers sont
  publics.
- Sans serveur, la confirmation de paiement vient du navigateur du client et
  peut être simulée. **Vérifiez l'encaissement dans votre tableau de bord
  KkiaPay/FedaPay avant d'expédier une commande importante.**
- La parade définitive est un petit serveur qui vérifie chaque transaction
  auprès de l'agrégateur (webhook) — voir section 7.

Le code d'accès du back-office protège l'écran, pas les données : il décourage
un curieux, il n'arrête pas quelqu'un qui sait ouvrir la console du navigateur.
Comme les données restent sur votre appareil, **aucun visiteur ne peut modifier
votre boutique en ligne**.

---

## 6. Ce que le site sait faire

**Pour vos clients**
- Recherche instantanée avec suggestions (produits, rayons, catégories)
- Filtres : rayon, sous-catégorie, prix, taille, couleur, marque, note, promo, stock
- Tri : plus vendus, nouveautés, prix, notes, meilleures remises
- Fiche produit : galerie, variantes, avis, stock, onglets, articles similaires
- Panier persistant, favoris, historique des produits consultés
- Tunnel de commande avec zones de livraison béninoises et frais calculés
- Suivi de commande, réachat, impression
- Thème clair/sombre, installation comme application, fonctionne hors ligne
- Chaque filtre est dans l'adresse : une sélection se partage par WhatsApp

**Pour vous**
- Tableau de bord : chiffre d'affaires, commandes à confirmer, alertes de stock
- Gestion complète du catalogue avec photos
- Paramétrage sans toucher au code
- Sauvegarde et restauration
- Publication en un fichier

---

## 7. La suite : ouvrir à la sous-région

Le site est écrit pour grandir sans être réécrit.

**Ajouter un pays.** Une zone de livraison suffit pour livrer ; pour les moyens
de paiement locaux (Orange Money, Wave, Flooz, T-Money, Airtel Money), le plus
simple est de passer par un agrégateur qui couvre l'UEMOA. La structure
`config.paiement` accepte de nouveaux moyens sans modification du reste.

**Afficher d'autres devises.** `config.devisesSecondaires` contient déjà le cedi,
le naira, l'euro et le dollar, affichés à titre indicatif sous le prix en FCFA.

**Passer à un vrai serveur** — pour un back-office en ligne, des comptes clients,
un stock partagé entre vendeurs et la vérification des paiements. Deux fonctions
sont à réécrire, elles sont marquées `⇄ API` dans `assets/js/store.js` :
`chargerCatalogue()` et `enregistrerCommande()`. Le reste du site n'a pas à
changer.

---

## 8. Organisation des fichiers

```
perkis-shop/
├── index.html                    la boutique
├── admin.html                    l'espace de gestion
├── manifest.json  sw.js          installation et mode hors ligne
└── assets/
    ├── css/perkis.css            toute la mise en forme
    └── js/
        ├── config.js             réglages par défaut
        ├── format.js             prix, dates, téléphones, sécurité
        ├── media.js              visuels produits générés
        ├── catalogue.js          rayons et catalogue de démonstration
        ├── catalogue-perso.js    VOTRE catalogue publié
        ├── store.js              panier, favoris, commandes, données
        ├── ui.js                 en-tête, panier latéral, cartes produits
        ├── paiement.js           KkiaPay et FedaPay
        ├── vues-*.js             les pages du site
        └── app.js                navigation et démarrage
```

Aucune bibliothèque externe, aucune étape de compilation : on modifie un
fichier, on recharge la page.

---

## 9. Vérifications effectuées

Parcours testé automatiquement dans un vrai navigateur (Chromium), en affichage
téléphone et ordinateur : accueil, recherche, filtres, fiche produit, variantes,
panier, tunnel de commande, confirmation, suivi, favoris, thème sombre, création
de produit depuis le back-office et publication du catalogue.
36 vérifications, aucune erreur.
