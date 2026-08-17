/* ============================================================
   Perkis Shop — État de l'application
   ------------------------------------------------------------
   Source unique de vérité : catalogue effectif, panier, favoris,
   commandes, préférences. Tout est persisté dans le navigateur
   (localStorage) et diffusé par événements aux vues.

   Migration vers un serveur : seules les fonctions marquées
   « ⇄ API » sont à réécrire (chargerCatalogue, enregistrerCommande).
   Le reste du site n'a pas à changer.
   ============================================================ */

window.PerkisStore = (function () {
  'use strict';

  var fmt = PERKIS.fmt;

  var CLES = {
    config: 'perkis:config',
    produits: 'perkis:produits',
    panier: 'perkis:panier',
    favoris: 'perkis:favoris',
    commandes: 'perkis:commandes',
    recents: 'perkis:recents',
    prefs: 'perkis:prefs',
    client: 'perkis:client'
  };

  /* ---------------- Persistance bas niveau ---------------- */
  function lire(cle, defaut) {
    try {
      var brut = localStorage.getItem(cle);
      return brut ? JSON.parse(brut) : defaut;
    } catch (e) {
      console.warn('[Perkis] lecture impossible :', cle, e);
      return defaut;
    }
  }

  function ecrire(cle, valeur) {
    try {
      localStorage.setItem(cle, JSON.stringify(valeur));
      return true;
    } catch (e) {
      // Quota dépassé (photos base64 trop lourdes, navigation privée…)
      console.warn('[Perkis] écriture impossible :', cle, e);
      emettre('erreur:stockage', { cle: cle, erreur: e });
      return false;
    }
  }

  /* ---------------- Bus d'événements ---------------- */
  var abonnes = {};

  function on(evenement, callback) {
    (abonnes[evenement] = abonnes[evenement] || []).push(callback);
    return function () { off(evenement, callback); };
  }

  function off(evenement, callback) {
    var liste = abonnes[evenement];
    if (!liste) return;
    var i = liste.indexOf(callback);
    if (i > -1) liste.splice(i, 1);
  }

  function emettre(evenement, donnees) {
    (abonnes[evenement] || []).forEach(function (cb) {
      try { cb(donnees); } catch (e) { console.error('[Perkis] handler', evenement, e); }
    });
    // Événement générique pour les vues qui écoutent tout.
    if (evenement !== '*') {
      (abonnes['*'] || []).forEach(function (cb) { cb({ type: evenement, donnees: donnees }); });
    }
  }

  /* ---------------- Configuration ---------------- */
  var configCache = null;

  function fusionner(base, sur) {
    var out = Array.isArray(base) ? base.slice() : Object.assign({}, base);
    Object.keys(sur || {}).forEach(function (k) {
      var v = sur[k];
      if (v && typeof v === 'object' && !Array.isArray(v) && base && typeof base[k] === 'object' && !Array.isArray(base[k])) {
        out[k] = fusionner(base[k], v);
      } else {
        out[k] = v;
      }
    });
    return out;
  }

  /* Trois couches, de la plus faible à la plus forte :
       1. PERKIS.config              — valeurs livrées avec le code
       2. catalogue publié           — réglages mis en ligne pour tous
       3. localStorage               — réglages de cet appareil (back-office) */
  function config() {
    if (!configCache) {
      var publie = (PERKIS.cataloguePublie && PERKIS.cataloguePublie.config) || {};
      configCache = fusionner(fusionner(PERKIS.config, publie), lire(CLES.config, {}));
    }
    return configCache;
  }

  function majConfig(patch) {
    var actuel = lire(CLES.config, {});
    var nouveau = fusionner(actuel, patch);
    ecrire(CLES.config, nouveau);
    configCache = null;
    emettre('config:maj', config());
    return config();
  }

  function reinitialiserConfig() {
    localStorage.removeItem(CLES.config);
    configCache = null;
    emettre('config:maj', config());
  }

  /* ---------------- Catalogue ----------------
     ⇄ API : remplacer le contenu de chargerCatalogue() par un
     fetch('/api/produits') le jour où un serveur est branché.   */
  var catalogueCache = null;

  function surcouche() {
    return lire(CLES.produits, { ajoutes: [], modifies: {}, supprimes: [] });
  }

  /* Le catalogue publié (assets/js/catalogue-perso.js) prend la place
     du catalogue de démonstration dès qu'il contient des produits. */
  function catalogueDeReference() {
    var publie = PERKIS.cataloguePublie;
    if (publie && Array.isArray(publie.produits) && publie.produits.length) return publie.produits;
    return PERKIS.produitsBase || [];
  }

  function chargerCatalogue() {
    var s = surcouche();
    var supprimes = {};
    (s.supprimes || []).forEach(function (id) { supprimes[id] = true; });

    var base = catalogueDeReference().filter(function (p) { return !supprimes[p.id]; });
    var ajoutes = (s.ajoutes || []).filter(function (p) { return !supprimes[p.id]; });

    return base.concat(ajoutes).map(function (p) {
      var patch = (s.modifies || {})[p.id];
      return patch ? Object.assign({}, p, patch) : p;
    });
  }

  function produits() {
    if (!catalogueCache) catalogueCache = chargerCatalogue();
    return catalogueCache;
  }

  function invaliderCatalogue() {
    catalogueCache = null;
    emettre('catalogue:maj', produits().length);
  }

  function produit(id) {
    var liste = produits();
    for (var i = 0; i < liste.length; i++) if (liste[i].id === id) return liste[i];
    return null;
  }

  function rayon(id) {
    var liste = PERKIS.rayons;
    for (var i = 0; i < liste.length; i++) if (liste[i].id === id) return liste[i];
    return null;
  }

  /* --- Écritures catalogue (back-office) --- */
  function ajouterProduit(p) {
    var s = surcouche();
    p.id = p.id || fmt.idUnique('prod');
    p.ajoute = p.ajoute || new Date().toISOString();
    s.ajoutes = s.ajoutes || [];
    s.ajoutes.push(p);
    ecrire(CLES.produits, s);
    invaliderCatalogue();
    return p;
  }

  function modifierProduit(id, patch) {
    var s = surcouche();
    // Un produit ajouté localement est modifié sur place.
    var local = (s.ajoutes || []).find(function (p) { return p.id === id; });
    if (local) {
      Object.assign(local, patch);
    } else {
      s.modifies = s.modifies || {};
      s.modifies[id] = Object.assign({}, s.modifies[id] || {}, patch);
    }
    ecrire(CLES.produits, s);
    invaliderCatalogue();
  }

  function supprimerProduit(id) {
    var s = surcouche();
    s.ajoutes = (s.ajoutes || []).filter(function (p) { return p.id !== id; });
    if (s.modifies) delete s.modifies[id];
    s.supprimes = s.supprimes || [];
    if (s.supprimes.indexOf(id) === -1) s.supprimes.push(id);
    ecrire(CLES.produits, s);
    invaliderCatalogue();
  }

  function restaurerCatalogue() {
    localStorage.removeItem(CLES.produits);
    invaliderCatalogue();
  }

  /* ---------------- Recherche et filtres ---------------- */
  function correspond(p, motsCles) {
    if (!motsCles.length) return true;
    var cible = fmt.normaliser([
      p.nom, p.marque, p.rayonNom, p.sousCategorieNom, (p.tags || []).join(' ')
    ].join(' '));
    return motsCles.every(function (mot) { return cible.indexOf(mot) !== -1; });
  }

  function filtrer(criteres) {
    criteres = criteres || {};
    var motsCles = fmt.normaliser(criteres.q || '').split(/\s+/).filter(Boolean);

    var liste = produits().filter(function (p) {
      if (criteres.rayon && p.rayon !== criteres.rayon) return false;
      if (criteres.sousCategorie && p.sousCategorie !== criteres.sousCategorie) return false;
      if (criteres.marque && p.marque !== criteres.marque) return false;
      if (criteres.prixMin != null && p.prix < criteres.prixMin) return false;
      if (criteres.prixMax != null && p.prix > criteres.prixMax) return false;
      if (criteres.noteMin != null && p.note < criteres.noteMin) return false;
      if (criteres.promo && !p.promo) return false;
      if (criteres.nouveau && !p.nouveau) return false;
      if (criteres.enStock && p.stock <= 0) return false;
      if (criteres.taille && (p.tailles || []).indexOf(criteres.taille) === -1) return false;
      if (criteres.couleur && (p.couleurs || []).indexOf(criteres.couleur) === -1) return false;
      if (!correspond(p, motsCles)) return false;
      return true;
    });

    return trier(liste, criteres.tri);
  }

  function trier(liste, tri) {
    var a = liste.slice();
    switch (tri) {
      case 'prix-croissant': return a.sort(function (x, y) { return x.prix - y.prix; });
      case 'prix-decroissant': return a.sort(function (x, y) { return y.prix - x.prix; });
      case 'nouveautes': return a.sort(function (x, y) { return new Date(y.ajoute) - new Date(x.ajoute); });
      case 'note': return a.sort(function (x, y) { return y.note - x.note; });
      case 'promo': return a.sort(function (x, y) {
        return fmt.remise(y.prix, y.prixBarre) - fmt.remise(x.prix, x.prixBarre);
      });
      case 'populaire':
      default:
        return a.sort(function (x, y) { return y.ventes - x.ventes; });
    }
  }

  /* Suggestions de recherche (produits + rayons + marques). */
  function suggestions(q, limite) {
    var texte = fmt.normaliser(q);
    if (texte.length < 2) return [];
    var out = [];

    PERKIS.rayons.forEach(function (r) {
      if (fmt.normaliser(r.nom).indexOf(texte) !== -1) {
        out.push({ type: 'rayon', libelle: r.nom, emoji: r.emoji, lien: '#/boutique?rayon=' + r.id });
      }
      r.sousCategories.forEach(function (sc) {
        if (fmt.normaliser(sc.nom).indexOf(texte) !== -1) {
          out.push({
            type: 'categorie', libelle: sc.nom, emoji: sc.emoji,
            detail: r.nom, lien: '#/boutique?rayon=' + r.id + '&cat=' + sc.id
          });
        }
      });
    });

    var motsCles = texte.split(/\s+/).filter(Boolean);
    produits().forEach(function (p) {
      if (out.length > 40) return;
      if (correspond(p, motsCles)) {
        out.push({
          type: 'produit', libelle: p.nom, emoji: p.emoji,
          detail: fmt.prix(p.prix), lien: '#/produit/' + p.id, produit: p
        });
      }
    });

    return out.slice(0, limite || 8);
  }

  function marques() {
    var vues = {};
    produits().forEach(function (p) { if (p.marque) vues[p.marque] = (vues[p.marque] || 0) + 1; });
    return Object.keys(vues).sort().map(function (m) { return { nom: m, total: vues[m] }; });
  }

  /* Produits proches : même sous-catégorie, puis même rayon. */
  function similaires(p, limite) {
    if (!p) return [];
    var memeSousCat = produits().filter(function (x) {
      return x.id !== p.id && x.sousCategorie === p.sousCategorie;
    });
    var memeRayon = produits().filter(function (x) {
      return x.id !== p.id && x.rayon === p.rayon && x.sousCategorie !== p.sousCategorie;
    });
    return memeSousCat.concat(memeRayon).slice(0, limite || 8);
  }

  /* ---------------- Panier ---------------- */
  function panier() {
    return lire(CLES.panier, []);
  }

  function cleLigne(id, taille, couleur) {
    return [id, taille || '', couleur || ''].join('|');
  }

  function ajouterAuPanier(id, options) {
    options = options || {};
    var p = produit(id);
    if (!p) return { ok: false, message: 'Produit introuvable.' };
    if (p.stock <= 0) return { ok: false, message: 'Article en rupture de stock.' };

    var lignes = panier();
    var cle = cleLigne(id, options.taille, options.couleur);
    var ligne = lignes.find(function (l) { return l.cle === cle; });
    var qte = Math.max(1, parseInt(options.qte, 10) || 1);

    if (ligne) {
      ligne.qte = Math.min(p.stock, ligne.qte + qte);
    } else {
      lignes.push({
        cle: cle, id: id, qte: Math.min(p.stock, qte),
        taille: options.taille || '', couleur: options.couleur || '',
        ajoute: new Date().toISOString()
      });
    }

    ecrire(CLES.panier, lignes);
    emettre('panier:maj', lignes);
    return { ok: true, message: p.nom + ' ajouté au panier.' };
  }

  function changerQuantite(cle, qte) {
    var lignes = panier();
    var ligne = lignes.find(function (l) { return l.cle === cle; });
    if (!ligne) return;
    var p = produit(ligne.id);
    var max = p ? Math.max(1, p.stock) : 99;
    ligne.qte = fmt.clamp(parseInt(qte, 10) || 1, 1, max);
    ecrire(CLES.panier, lignes);
    emettre('panier:maj', lignes);
  }

  function retirerDuPanier(cle) {
    var lignes = panier().filter(function (l) { return l.cle !== cle; });
    ecrire(CLES.panier, lignes);
    emettre('panier:maj', lignes);
  }

  function viderPanier() {
    ecrire(CLES.panier, []);
    emettre('panier:maj', []);
  }

  /* Lignes enrichies du produit correspondant (produits disparus ignorés). */
  function lignesPanier() {
    return panier().map(function (l) {
      var p = produit(l.id);
      if (!p) return null;
      return {
        cle: l.cle, produit: p, qte: l.qte,
        taille: l.taille, couleur: l.couleur,
        sousTotal: p.prix * l.qte
      };
    }).filter(Boolean);
  }

  function nbArticles() {
    return panier().reduce(function (t, l) { return t + l.qte; }, 0);
  }

  /* Frais de livraison d'une zone, en tenant compte du seuil de gratuité. */
  function fraisLivraison(zoneId, sousTotal) {
    var zones = config().livraison.zones;
    var zone = zones.find(function (z) { return z.id === zoneId; });
    if (!zone) return { frais: 0, zone: null, offert: false };
    var offert = zone.seuilGratuit != null && sousTotal >= zone.seuilGratuit;
    return { frais: offert ? 0 : zone.frais, zone: zone, offert: offert };
  }

  function totaux(zoneId) {
    var lignes = lignesPanier();
    var sousTotal = lignes.reduce(function (t, l) { return t + l.sousTotal; }, 0);
    var economie = lignes.reduce(function (t, l) {
      var pb = l.produit.prixBarre;
      return t + (pb > l.produit.prix ? (pb - l.produit.prix) * l.qte : 0);
    }, 0);
    var liv = fraisLivraison(zoneId, sousTotal);
    return {
      lignes: lignes,
      articles: lignes.reduce(function (t, l) { return t + l.qte; }, 0),
      sousTotal: sousTotal,
      economie: economie,
      livraison: liv.frais,
      zoneLivraison: liv.zone,
      livraisonOfferte: liv.offert,
      total: sousTotal + liv.frais
    };
  }

  /* ---------------- Favoris ---------------- */
  function favoris() {
    return lire(CLES.favoris, []);
  }

  function estFavori(id) {
    return favoris().indexOf(id) !== -1;
  }

  function basculerFavori(id) {
    var liste = favoris();
    var i = liste.indexOf(id);
    var ajoute = i === -1;
    if (ajoute) liste.push(id); else liste.splice(i, 1);
    ecrire(CLES.favoris, liste);
    emettre('favoris:maj', liste);
    return ajoute;
  }

  function produitsFavoris() {
    return favoris().map(produit).filter(Boolean);
  }

  /* ---------------- Produits vus récemment ---------------- */
  function noterVue(id) {
    var liste = lire(CLES.recents, []).filter(function (x) { return x !== id; });
    liste.unshift(id);
    ecrire(CLES.recents, liste.slice(0, 20));
  }

  function produitsRecents(limite) {
    return lire(CLES.recents, []).map(produit).filter(Boolean).slice(0, limite || 8);
  }

  /* ---------------- Commandes ----------------
     ⇄ API : enregistrerCommande() postera vers /api/commandes
     quand un serveur sera branché ; la signature ne change pas. */
  function commandes() {
    return lire(CLES.commandes, []);
  }

  function enregistrerCommande(commande) {
    var liste = commandes();
    liste.unshift(commande);
    ecrire(CLES.commandes, liste.slice(0, 100));
    emettre('commande:creee', commande);
    return commande;
  }

  function majStatutCommande(reference, statut) {
    var liste = commandes();
    var c = liste.find(function (x) { return x.reference === reference; });
    if (!c) return null;
    c.statut = statut;
    c.historique = c.historique || [];
    c.historique.push({ statut: statut, date: new Date().toISOString() });
    ecrire(CLES.commandes, liste);
    emettre('commande:maj', c);
    return c;
  }

  function commande(reference) {
    return commandes().find(function (c) { return c.reference === reference; }) || null;
  }

  /* ---------------- Coordonnées client (pré-remplissage) ---------------- */
  function client() {
    return lire(CLES.client, {});
  }

  function majClient(infos) {
    var c = Object.assign(client(), infos);
    ecrire(CLES.client, c);
    return c;
  }

  /* ---------------- Préférences ---------------- */
  function prefs() {
    return lire(CLES.prefs, { theme: 'auto', devise: 'XOF' });
  }

  function majPrefs(patch) {
    var p = Object.assign(prefs(), patch);
    ecrire(CLES.prefs, p);
    emettre('prefs:maj', p);
    return p;
  }

  /* ---------------- Export / import (sauvegarde) ---------------- */
  function exporterDonnees() {
    return {
      version: PERKIS.config.version,
      date: new Date().toISOString(),
      config: lire(CLES.config, {}),
      produits: surcouche(),
      commandes: commandes()
    };
  }

  function importerDonnees(donnees, options) {
    options = options || {};
    if (!donnees || typeof donnees !== 'object') throw new Error('Fichier illisible.');
    if (donnees.config) ecrire(CLES.config, donnees.config);
    if (donnees.produits) ecrire(CLES.produits, donnees.produits);
    if (donnees.commandes && options.avecCommandes) ecrire(CLES.commandes, donnees.commandes);
    configCache = null;
    invaliderCatalogue();
    emettre('config:maj', config());
    return true;
  }

  return {
    // événements
    on: on, off: off, emettre: emettre,
    // config
    config: config, majConfig: majConfig, reinitialiserConfig: reinitialiserConfig,
    // catalogue
    produits: produits, produit: produit, rayon: rayon, rayons: function () { return PERKIS.rayons; },
    filtrer: filtrer, trier: trier, suggestions: suggestions, marques: marques, similaires: similaires,
    ajouterProduit: ajouterProduit, modifierProduit: modifierProduit,
    supprimerProduit: supprimerProduit, restaurerCatalogue: restaurerCatalogue,
    invaliderCatalogue: invaliderCatalogue, catalogueDeReference: catalogueDeReference,
    // panier
    panier: panier, lignesPanier: lignesPanier, ajouterAuPanier: ajouterAuPanier,
    changerQuantite: changerQuantite, retirerDuPanier: retirerDuPanier,
    viderPanier: viderPanier, nbArticles: nbArticles, totaux: totaux, fraisLivraison: fraisLivraison,
    // favoris et historique
    favoris: favoris, estFavori: estFavori, basculerFavori: basculerFavori,
    produitsFavoris: produitsFavoris, noterVue: noterVue, produitsRecents: produitsRecents,
    // commandes
    commandes: commandes, commande: commande, enregistrerCommande: enregistrerCommande,
    majStatutCommande: majStatutCommande,
    // client et préférences
    client: client, majClient: majClient, prefs: prefs, majPrefs: majPrefs,
    // sauvegarde
    exporterDonnees: exporterDonnees, importerDonnees: importerDonnees
  };
})();
