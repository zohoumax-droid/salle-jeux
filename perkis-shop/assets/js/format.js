/* ============================================================
   Perkis Shop — Utilitaires de formatage et petits helpers
   ============================================================ */

window.PERKIS = window.PERKIS || {};

(function () {
  'use strict';

  /* ---------- Sécurité : échappement HTML ----------
     Tout texte venant du catalogue ou d'un formulaire passe par
     esc() avant d'être injecté dans un template.                */
  function esc(valeur) {
    if (valeur === null || valeur === undefined) return '';
    return String(valeur)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;');
  }

  /* Échappement pour un attribut placé entre apostrophes dans onclick="…" */
  function escAttr(valeur) {
    return esc(valeur).replace(/\n/g, ' ');
  }

  /* ---------- Prix ---------- */
  function prix(montant, options) {
    options = options || {};
    var n = Math.round(Number(montant) || 0);
    // toLocaleString('fr-FR') sépare les milliers par une espace insécable
    // (U+202F ou U+00A0) : on la remplace par une espace ordinaire.
    var texte = n.toLocaleString('fr-FR').replace(/[\u202f\u00a0]/g, ' ');
    if (options.sansDevise) return texte;
    var cfg = (window.PerkisStore && PerkisStore.config()) || PERKIS.config;
    return texte + ' ' + (options.devise || cfg.devise);
  }

  /* Conversion indicative vers une devise secondaire (affichage seulement). */
  function prixConverti(montantXof, code) {
    var cfg = (window.PerkisStore && PerkisStore.config()) || PERKIS.config;
    var d = cfg.devisesSecondaires && cfg.devisesSecondaires[code];
    if (!d || code === 'XOF') return null;
    var v = Number(montantXof) * d.taux;
    var arrondi = v >= 100 ? Math.round(v) : Math.round(v * 100) / 100;
    return arrondi.toLocaleString('fr-FR') + ' ' + d.symbole;
  }

  /* ---------- Pourcentage de remise ---------- */
  function remise(prixActuel, prixBarre) {
    if (!prixBarre || prixBarre <= prixActuel) return 0;
    return Math.round((1 - prixActuel / prixBarre) * 100);
  }

  /* ---------- Dates ---------- */
  function dateCourte(iso) {
    var d = iso instanceof Date ? iso : new Date(iso);
    if (isNaN(d)) return '';
    return d.toLocaleDateString('fr-FR', { day: '2-digit', month: 'short', year: 'numeric' });
  }

  function dateHeure(iso) {
    var d = iso instanceof Date ? iso : new Date(iso);
    if (isNaN(d)) return '';
    return d.toLocaleDateString('fr-FR', { day: '2-digit', month: '2-digit', year: 'numeric' }) +
      ' à ' + d.toLocaleTimeString('fr-FR', { hour: '2-digit', minute: '2-digit' });
  }

  /* « il y a 3 jours » */
  function depuis(iso) {
    var d = new Date(iso);
    if (isNaN(d)) return '';
    var s = Math.floor((Date.now() - d.getTime()) / 1000);
    if (s < 60) return 'à l\'instant';
    if (s < 3600) return 'il y a ' + Math.floor(s / 60) + ' min';
    if (s < 86400) return 'il y a ' + Math.floor(s / 3600) + ' h';
    var j = Math.floor(s / 86400);
    if (j === 1) return 'hier';
    if (j < 31) return 'il y a ' + j + ' jours';
    return dateCourte(d);
  }

  /* ---------- Texte ---------- */
  function slug(texte) {
    return String(texte || '')
      .normalize('NFD').replace(/[\u0300-\u036f]/g, '')
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/^-+|-+$/g, '');
  }

  /* Retire les accents et met en minuscules : base de la recherche. */
  function normaliser(texte) {
    return String(texte || '')
      .normalize('NFD').replace(/[\u0300-\u036f]/g, '')
      .toLowerCase().trim();
  }

  function tronquer(texte, max) {
    var t = String(texte || '');
    return t.length > max ? t.slice(0, max - 1).trimEnd() + '…' : t;
  }

  /* ---------- Identifiants ---------- */
  function reference(prefixe) {
    var cfg = (window.PerkisStore && PerkisStore.config()) || PERKIS.config;
    var p = prefixe || (cfg.commande && cfg.commande.prefixeReference) || 'PK';
    var d = new Date();
    var jour = String(d.getFullYear()).slice(2) +
      String(d.getMonth() + 1).padStart(2, '0') +
      String(d.getDate()).padStart(2, '0');
    var alea = Math.random().toString(36).slice(2, 6).toUpperCase();
    return p + jour + '-' + alea;
  }

  function idUnique(prefixe) {
    return (prefixe || 'id') + '-' + Date.now().toString(36) + Math.random().toString(36).slice(2, 7);
  }

  /* ---------- Téléphone ----------
     Le Bénin est passé à 10 chiffres (01 + ancien numéro).
     On reste tolérant : 8 ou 10 chiffres acceptés.               */
  function telephoneValide(valeur) {
    var chiffres = String(valeur || '').replace(/\D/g, '');
    if (chiffres.startsWith('229')) chiffres = chiffres.slice(3);
    return chiffres.length === 8 || chiffres.length === 10;
  }

  function telephoneInternational(valeur, indicatif) {
    var chiffres = String(valeur || '').replace(/\D/g, '');
    if (chiffres.startsWith('00')) chiffres = chiffres.slice(2);
    if (chiffres.startsWith('229')) return chiffres;
    return (indicatif || '229') + chiffres;
  }

  function telephoneLisible(valeur) {
    var c = String(valeur || '').replace(/\D/g, '');
    if (c.startsWith('229')) c = c.slice(3);
    return c.replace(/(\d{2})(?=\d)/g, '$1 ').trim();
  }

  /* ---------- Divers ---------- */
  function clamp(v, min, max) {
    return Math.min(max, Math.max(min, v));
  }

  function debounce(fn, delai) {
    var t;
    return function () {
      var args = arguments, ctx = this;
      clearTimeout(t);
      t = setTimeout(function () { fn.apply(ctx, args); }, delai || 200);
    };
  }

  /* Mélange déterministe : même graine → même ordre (vitrines stables). */
  function melangeStable(tableau, graine) {
    var a = tableau.slice();
    var g = graine || 1;
    for (var i = a.length - 1; i > 0; i--) {
      g = (g * 9301 + 49297) % 233280;
      var j = Math.floor((g / 233280) * (i + 1));
      var tmp = a[i]; a[i] = a[j]; a[j] = tmp;
    }
    return a;
  }

  /* Somme de contrôle simple, utilisée pour les couleurs de visuels. */
  function hash(texte) {
    var h = 0, s = String(texte || '');
    for (var i = 0; i < s.length; i++) {
      h = ((h << 5) - h) + s.charCodeAt(i);
      h |= 0;
    }
    return Math.abs(h);
  }

  /* Les demi-étoiles sont rendues en CSS (largeur du calque plein),
     ici on ne produit que le gabarit 5 étoiles + le taux de remplissage. */
  function etoiles(note) {
    var n = clamp(Number(note) || 0, 0, 5);
    return {
      pleines: '★★★★★',
      vides: '☆☆☆☆☆',
      pourcentage: (n / 5) * 100,
      valeur: Math.round(n * 10) / 10
    };
  }

  PERKIS.fmt = {
    esc: esc,
    escAttr: escAttr,
    prix: prix,
    prixConverti: prixConverti,
    remise: remise,
    dateCourte: dateCourte,
    dateHeure: dateHeure,
    depuis: depuis,
    slug: slug,
    normaliser: normaliser,
    tronquer: tronquer,
    reference: reference,
    idUnique: idUnique,
    telephoneValide: telephoneValide,
    telephoneInternational: telephoneInternational,
    telephoneLisible: telephoneLisible,
    clamp: clamp,
    debounce: debounce,
    melangeStable: melangeStable,
    hash: hash,
    etoiles: etoiles
  };
})();
