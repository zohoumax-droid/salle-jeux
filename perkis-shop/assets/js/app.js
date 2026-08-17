/* ============================================================
   Perkis Shop — Routeur et démarrage
   ------------------------------------------------------------
   Navigation par ancre (#/…) : aucun serveur particulier n'est
   requis, le site fonctionne sur GitHub Pages, sur un
   hébergement mutualisé, et même ouvert depuis un fichier local
   partagé par WhatsApp.
   ============================================================ */

window.PERKIS = window.PERKIS || {};

(function () {
  'use strict';

  var ui = PERKIS.ui;
  var S = window.PerkisStore;

  /* Table des routes : motif → fabrique de vue. */
  var ROUTES = [
    { motif: /^\/?$/, vue: function () { return PERKIS.vues.accueil(); }, nom: 'accueil' },
    { motif: /^\/boutique$/, vue: function (_, q) { return PERKIS.vues.boutique(q); }, nom: 'boutique' },
    { motif: /^\/rayons$/, vue: function () { return PERKIS.vues.rayons(); }, nom: 'rayons' },
    { motif: /^\/produit\/(.+)$/, vue: function (m) { return PERKIS.vues.produit({ id: m[1] }); }, nom: 'produit' },
    { motif: /^\/panier$/, vue: function () { return PERKIS.vues.panier(); }, nom: 'panier' },
    { motif: /^\/commande$/, vue: function () { return PERKIS.vues.commande(); }, nom: 'commande' },
    { motif: /^\/confirmation\/(.+)$/, vue: function (m) { return PERKIS.vues.confirmation({ reference: m[1] }); }, nom: 'confirmation' },
    { motif: /^\/commande-suivi\/(.+)$/, vue: function (m) { return PERKIS.vues.suiviCommande({ reference: m[1] }); }, nom: 'suivi' },
    { motif: /^\/favoris$/, vue: function () { return PERKIS.vues.favoris(); }, nom: 'favoris' },
    { motif: /^\/compte$/, vue: function () { return PERKIS.vues.compte(); }, nom: 'compte' },
    { motif: /^\/infos\/(.+)$/, vue: function (m) { return PERKIS.vues.infos({ sujet: m[1] }); }, nom: 'infos' }
  ];

  var vueCourante = null;
  var nomVueCourante = '';
  var derniereAncre = '';

  /* Découpe "#/boutique?rayon=femme&tri=note". */
  function analyser() {
    var brut = location.hash.replace(/^#/, '') || '/';
    var coupure = brut.indexOf('?');
    var chemin = coupure === -1 ? brut : brut.slice(0, coupure);
    var requete = coupure === -1 ? '' : brut.slice(coupure + 1);

    var params = {};
    requete.split('&').filter(Boolean).forEach(function (paire) {
      var i = paire.indexOf('=');
      var cle = i === -1 ? paire : paire.slice(0, i);
      var val = i === -1 ? '' : paire.slice(i + 1);
      try { params[decodeURIComponent(cle)] = decodeURIComponent(val.replace(/\+/g, ' ')); }
      catch (e) { params[cle] = val; }
    });

    return { chemin: decodeURIComponent(chemin), params: params };
  }

  function rendre() {
    var route = analyser();
    var conteneur = document.getElementById('vue');
    if (!conteneur) return;

    /* Libère les minuteurs et écouteurs de la vue précédente. */
    if (vueCourante && typeof vueCourante.nettoyer === 'function') {
      try { vueCourante.nettoyer(); } catch (e) { console.warn('[Perkis] nettoyage', e); }
    }
    ui.fermerTiroirs();
    ui.fermerSuggestions();

    var trouvee = null;
    var correspondance = null;

    for (var i = 0; i < ROUTES.length; i++) {
      var m = ROUTES[i].motif.exec(route.chemin);
      if (m) { trouvee = ROUTES[i]; correspondance = m; break; }
    }

    var vue;
    try {
      vue = trouvee ? trouvee.vue(correspondance, route.params) : PERKIS.vues.introuvable();
    } catch (e) {
      console.error('[Perkis] erreur de rendu', e);
      vue = {
        titre: 'Erreur — ' + S.config().nom,
        html: '<div class="conteneur">' +
          ui.vide('⚠️', 'Une erreur est survenue',
            'Rechargez la page. Si le problème persiste, contactez-nous par WhatsApp.',
            '<a class="btn btn--principal" href="#/">Retour à l\'accueil</a>') + '</div>'
      };
    }

    conteneur.innerHTML = vue.html;
    document.title = vue.titre || S.config().nom;
    vueCourante = vue;
    nomVueCourante = trouvee ? trouvee.nom : 'introuvable';

    /* En-tête et barre du bas reflètent la page active. */
    ui.rendreEntete();
    ui.rendreBarreMobile();

    if (typeof vue.apres === 'function') {
      try { vue.apres(); } catch (e) { console.error('[Perkis] apres()', e); }
    }

    /* Remonte en haut, sauf navigation interne à la même page. */
    var ancreSansQuery = route.chemin;
    if (ancreSansQuery !== derniereAncre) window.scrollTo(0, 0);
    derniereAncre = ancreSansQuery;
  }

  /* Redessine la page courante (après une modification de données). */
  function rafraichir() { rendre(); }

  /* Redessine seulement si l'on est sur l'une des vues nommées. */
  function rafraichirSiVue(noms) {
    if (noms.indexOf(nomVueCourante) !== -1) rendre();
  }

  PERKIS.routeur = {
    rendre: rendre,
    rafraichir: rafraichir,
    rafraichirSiVue: rafraichirSiVue,
    vueCourante: function () { return nomVueCourante; }
  };

  /* ---------------- Démarrage ---------------- */
  function demarrer() {
    ui.appliquerTheme();
    ui.initActions();
    ui.initRecherche();
    ui.initReactions();

    ui.rendreEntete();
    ui.rendreBarreMobile();
    ui.rendrePied();

    /* Bouton WhatsApp flottant */
    var flottant = document.getElementById('whatsapp-flottant');
    if (flottant) {
      var cfg = S.config();
      flottant.href = ui.lienWhatsApp('Bonjour ' + cfg.nom + ', j\'ai une question.');
    }

    window.addEventListener('hashchange', rendre);
    rendre();

    /* Le catalogue ou la configuration ont changé (autre onglet, back-office). */
    window.addEventListener('storage', function (e) {
      if (!e.key || e.key.indexOf('perkis:') !== 0) return;
      S.invaliderCatalogue();
      ui.rendreEntete();
      ui.majPastilles();
      rendre();
    });

    /* Service worker : mise en cache pour la navigation hors ligne. */
    if ('serviceWorker' in navigator && location.protocol.indexOf('http') === 0) {
      navigator.serviceWorker.register('./sw.js').catch(function (e) {
        console.warn('[Perkis] service worker non enregistré :', e.message);
      });
    }

    console.log('%c🛍️ ' + S.config().nom + ' v' + S.config().version,
      'color:#0e7a5a;font-weight:bold;font-size:14px');
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', demarrer);
  } else {
    demarrer();
  }
})();
