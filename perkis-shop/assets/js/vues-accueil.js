/* ============================================================
   Perkis Shop — Vues : accueil, rayons, pages d'information
   ------------------------------------------------------------
   Une vue renvoie { titre, html, apres?, nettoyer? } :
     apres()    → branchements après insertion dans le DOM
     nettoyer() → libère minuteurs et écouteurs au changement
   ============================================================ */

window.PERKIS = window.PERKIS || {};
PERKIS.vues = PERKIS.vues || {};

(function () {
  'use strict';

  var fmt = PERKIS.fmt;
  var ui = PERKIS.ui;
  var media = PERKIS.media;
  var S = window.PerkisStore;

  /* =========================================================
     ACCUEIL
     ========================================================= */
  PERKIS.vues.accueil = function () {
    var cfg = S.config();
    var tous = S.produits();

    var promos = S.filtrer({ promo: true, tri: 'promo' }).slice(0, 12);
    var nouveautes = S.filtrer({ tri: 'nouveautes' }).slice(0, 12);
    var populaires = S.filtrer({ tri: 'populaire' }).slice(0, 12);
    var recents = S.produitsRecents(12);

    var html = '<div class="conteneur">';

    /* Héros */
    if (cfg.banniere.actif) {
      html += '<section class="heros">' +
        '<h1 class="heros-titre">' + fmt.esc(cfg.banniere.titre) + '</h1>' +
        '<p class="heros-texte">' + fmt.esc(cfg.banniere.sousTitre) + '</p>' +
        '<div class="heros-actions">' +
        '<a class="btn btn--accent btn--lg" href="' + fmt.esc(cfg.banniere.lien) + '">' + fmt.esc(cfg.banniere.cta) + '</a>' +
        '<a class="btn btn--contour btn--lg" href="#/rayons" style="background:transparent;color:#fff;border-color:rgba(255,255,255,.5)">Voir les rayons</a>' +
        '</div>' +
        '<div class="heros-atouts">' +
        '<span class="heros-atout">🚚 Livraison partout au Bénin</span>' +
        '<span class="heros-atout">📱 Mobile Money accepté</span>' +
        '<span class="heros-atout">💵 Paiement à la livraison</span>' +
        '<span class="heros-atout">🛍️ ' + tous.length + ' articles en ligne</span>' +
        '</div></section>';
    }

    /* Atouts */
    html += '<section class="section section--serree"><div class="atouts">' +
      atout('🚚', 'Livraison rapide', 'Cotonou en 24h') +
      atout('📱', 'Mobile Money', 'MTN, Moov, Celtiis') +
      atout('💵', 'Payez à la livraison', 'Vous voyez avant de payer') +
      atout('💬', 'Conseil WhatsApp', 'Une question ? Écrivez-nous') +
      '</div></section>';

    /* Rayons */
    html += '<section class="section">' +
      '<div class="section-entete">' +
      '<h2 class="section-titre">🧭 Nos rayons</h2>' +
      '<a class="lien-plus" href="#/rayons">Tout voir →</a>' +
      '</div>' +
      '<div class="grille-rayons">' +
      PERKIS.rayons.slice(0, 10).map(carteRayon).join('') +
      '</div></section>';

    /* Ventes flash */
    if (cfg.flash.actif && promos.length) {
      html += '<section class="section"><div class="flash">' +
        '<div class="flash-entete">' +
        '<h2 class="flash-titre">⚡ ' + fmt.esc(cfg.flash.titre) + '</h2>' +
        '<div class="chrono" id="chrono" aria-label="Fin de l\'opération">' +
        '<span class="chrono-bloc">--</span><span class="chrono-sep">:</span>' +
        '<span class="chrono-bloc">--</span><span class="chrono-sep">:</span>' +
        '<span class="chrono-bloc">--</span></div>' +
        '</div>' +
        ui.pisteProduits(promos) +
        '<div style="margin-top:12px"><a class="btn btn--contour btn--bloc" href="#/boutique?promo=1" ' +
        'style="background:rgba(255,255,255,.15);color:#fff;border-color:rgba(255,255,255,.4)">' +
        'Voir toutes les promotions</a></div>' +
        '</div></section>';
    }

    html += ui.sectionProduits('🔥 Les plus vendus', populaires, '#/boutique?tri=populaire', 'Ce que nos clients préfèrent');
    html += ui.sectionProduits('✨ Nouveautés', nouveautes, '#/boutique?tri=nouveautes', 'Derniers arrivages');

    /* Trois rayons mis en avant avec leurs produits */
    ['femme', 'homme', 'enfant'].forEach(function (idRayon) {
      var r = S.rayon(idRayon);
      if (!r) return;
      var liste = S.filtrer({ rayon: idRayon, tri: 'populaire' }).slice(0, 10);
      html += ui.sectionProduits(r.emoji + ' ' + fmt.esc(r.nom), liste, '#/boutique?rayon=' + idRayon, r.description);
    });

    /* Bandeau WhatsApp */
    html += '<section class="section"><div class="heros" style="background:linear-gradient(135deg,#128c4a,#25d366);margin-top:0">' +
      '<h2 class="heros-titre" style="font-size:21px">💬 Commandez aussi par WhatsApp</h2>' +
      '<p class="heros-texte">Envoyez-nous une photo ou le nom de l\'article : on vous répond, ' +
      'on confirme le prix et on vous livre. Simple comme un message.</p>' +
      '<div class="heros-actions">' +
      '<a class="btn btn--lg" style="background:#fff;color:#0a5540" href="' +
      ui.lienWhatsApp('Bonjour ' + cfg.nom + ', je souhaite passer une commande.') + '" target="_blank" rel="noopener">' +
      'Écrire sur WhatsApp</a></div></div></section>';

    /* Les autres rayons */
    ['jouets', 'maison', 'electronique', 'beaute', 'scolaire', 'sport', 'alimentaire'].forEach(function (idRayon) {
      var r = S.rayon(idRayon);
      if (!r) return;
      var liste = S.filtrer({ rayon: idRayon, tri: 'populaire' }).slice(0, 10);
      html += ui.sectionProduits(r.emoji + ' ' + fmt.esc(r.nom), liste, '#/boutique?rayon=' + idRayon, r.description);
    });

    if (recents.length) {
      html += ui.sectionProduits('👀 Vus récemment', recents, null);
    }

    html += '</div>';

    return {
      titre: cfg.nom + ' — ' + cfg.slogan,
      html: html,
      apres: function () { demarrerChrono(); },
      nettoyer: function () { arreterChrono(); }
    };
  };

  function atout(icone, titre, detail) {
    return '<div class="atout"><div class="atout-icone">' + icone + '</div>' +
      '<div><div class="atout-titre">' + fmt.esc(titre) + '</div>' +
      '<div class="atout-detail">' + fmt.esc(detail) + '</div></div></div>';
  }

  function carteRayon(r) {
    var total = S.filtrer({ rayon: r.id }).length;
    return '<a class="carte-rayon" href="#/boutique?rayon=' + r.id + '">' +
      '<img class="carte-rayon-visuel" src="' + media.visuelRayon(r) + '" alt="' + fmt.esc(r.nom) + '" loading="lazy">' +
      '<div class="carte-rayon-corps">' +
      '<div class="carte-rayon-nom">' + fmt.esc(r.nom) + '</div>' +
      '<div class="carte-rayon-total">' + total + ' article' + (total > 1 ? 's' : '') + '</div>' +
      '</div></a>';
  }

  /* --- Compte à rebours des ventes flash --- */
  var minuteurChrono = null;

  function demarrerChrono() {
    var el = document.getElementById('chrono');
    if (!el) return;

    function tick() {
      var cible = new Date();
      var heures = (S.config().flash.finQuotidienne || '23:59').split(':');
      cible.setHours(parseInt(heures[0], 10) || 23, parseInt(heures[1], 10) || 59, 59, 0);
      if (cible < new Date()) cible.setDate(cible.getDate() + 1);

      var reste = Math.max(0, cible - new Date());
      var h = Math.floor(reste / 3600000);
      var m = Math.floor((reste % 3600000) / 60000);
      var s = Math.floor((reste % 60000) / 1000);

      var blocs = el.querySelectorAll('.chrono-bloc');
      if (blocs.length === 3) {
        blocs[0].textContent = String(h).padStart(2, '0');
        blocs[1].textContent = String(m).padStart(2, '0');
        blocs[2].textContent = String(s).padStart(2, '0');
      }
    }

    tick();
    minuteurChrono = setInterval(tick, 1000);
  }

  function arreterChrono() {
    if (minuteurChrono) { clearInterval(minuteurChrono); minuteurChrono = null; }
  }

  /* =========================================================
     TOUS LES RAYONS
     ========================================================= */
  PERKIS.vues.rayons = function () {
    var html = '<div class="conteneur">' +
      ui.fil([{ nom: 'Accueil', lien: '#/' }, { nom: 'Tous les rayons' }]) +
      '<h1 style="font-size:23px;margin-bottom:6px">Tous nos rayons</h1>' +
      '<p class="texte-doux" style="margin-bottom:20px">' +
      S.produits().length + ' articles répartis dans ' + PERKIS.rayons.length + ' rayons.</p>';

    PERKIS.rayons.forEach(function (r) {
      var total = S.filtrer({ rayon: r.id }).length;
      html += '<section class="section section--serree">' +
        '<div class="section-entete">' +
        '<h2 class="section-titre">' + r.emoji + ' ' + fmt.esc(r.nom) + ' <small>' + total + ' articles</small></h2>' +
        '<a class="lien-plus" href="#/boutique?rayon=' + r.id + '">Tout voir →</a>' +
        '</div>' +
        '<div class="puces">' +
        r.sousCategories.map(function (sc) {
          var n = S.filtrer({ rayon: r.id, sousCategorie: sc.id }).length;
          return '<a class="puce" href="#/boutique?rayon=' + r.id + '&cat=' + sc.id + '">' +
            sc.emoji + ' ' + fmt.esc(sc.nom) + ' <span class="texte-faible">(' + n + ')</span></a>';
        }).join('') +
        '</div></section>';
    });

    html += '</div>';
    return { titre: 'Tous les rayons — ' + S.config().nom, html: html };
  };

  /* =========================================================
     PAGES D'INFORMATION
     ========================================================= */
  PERKIS.vues.infos = function (params) {
    var cfg = S.config();
    var sujet = params.sujet || 'contact';
    var pages = {

      livraison: {
        titre: 'Livraison',
        contenu: '<p>Nous livrons partout au Bénin. Les délais et frais dépendent de votre zone :</p>' +
          '<div class="pile" style="margin:14px 0">' +
          cfg.livraison.zones.map(function (z) {
            return '<div class="option-carte">' +
              '<span class="option-carte-icone">📍</span>' +
              '<span class="option-carte-corps">' +
              '<span class="option-carte-titre">' + fmt.esc(z.nom) + '</span>' +
              '<span class="option-carte-detail">' + fmt.esc(z.delai) +
              (z.seuilGratuit != null ? ' • Offerte dès ' + fmt.prix(z.seuilGratuit) : '') + '</span>' +
              '</span>' +
              '<span class="option-carte-prix">' + fmt.prix(z.frais) + '</span>' +
              '</div>';
          }).join('') +
          '</div>' +
          '<p>Un livreur vous appelle avant de passer. Pour les commandes hors Bénin, ' +
          'les frais sont confirmés par WhatsApp avant expédition.</p>'
      },

      paiement: {
        titre: 'Moyens de paiement',
        contenu: '<p>Choisissez ce qui vous arrange :</p>' +
          '<div class="pile" style="margin:14px 0">' +
          Object.keys(cfg.paiement).filter(function (k) { return cfg.paiement[k].actif; }).map(function (k) {
            var m = cfg.paiement[k];
            return '<div class="option-carte">' +
              '<span class="option-carte-icone">' + m.icone + '</span>' +
              '<span class="option-carte-corps">' +
              '<span class="option-carte-titre">' + fmt.esc(m.nom) + '</span>' +
              '<span class="option-carte-detail">' + fmt.esc(m.instructions) + '</span>' +
              '</span></div>';
          }).join('') +
          '</div>' +
          '<p>D\'autres moyens de paiement de la sous-région (Orange Money, Wave, Flooz, ' +
          'T-Money, Airtel Money) seront ajoutés au fur et à mesure de l\'ouverture ' +
          'aux pays voisins.</p>'
      },

      retours: {
        titre: 'Retours et échanges',
        contenu: '<p>Un article ne convient pas ? Vous disposez de <b>' + cfg.commande.delaiRetour +
          ' jours</b> après réception pour demander un échange.</p>' +
          '<ul class="liste-details" style="margin:14px 0">' +
          '<li>L\'article doit être non porté, non lavé, dans son emballage d\'origine</li>' +
          '<li>Contactez-nous par WhatsApp avec votre numéro de commande</li>' +
          '<li>Les frais de retour sont à votre charge, sauf erreur de notre part</li>' +
          '<li>Les produits d\'hygiène, de beauté ouverts et l\'alimentaire ne sont pas repris</li>' +
          '</ul>'
      },

      contact: {
        titre: 'Nous contacter',
        contenu: '<p>Notre équipe répond du lundi au samedi, de 8h à 20h.</p>' +
          '<div class="pile" style="margin:14px 0">' +
          '<a class="option-carte" href="' + ui.lienWhatsApp('Bonjour ' + cfg.nom + ', ') + '" target="_blank" rel="noopener">' +
          '<span class="option-carte-icone">💬</span><span class="option-carte-corps">' +
          '<span class="option-carte-titre">WhatsApp</span>' +
          '<span class="option-carte-detail">Le plus rapide — réponse en quelques minutes</span></span></a>' +
          '<a class="option-carte" href="tel:' + fmt.esc(cfg.telephone.replace(/\s/g, '')) + '">' +
          '<span class="option-carte-icone">📞</span><span class="option-carte-corps">' +
          '<span class="option-carte-titre">Téléphone</span>' +
          '<span class="option-carte-detail">' + fmt.esc(cfg.telephone) + '</span></span></a>' +
          '<a class="option-carte" href="mailto:' + fmt.esc(cfg.email) + '">' +
          '<span class="option-carte-icone">✉️</span><span class="option-carte-corps">' +
          '<span class="option-carte-titre">E-mail</span>' +
          '<span class="option-carte-detail">' + fmt.esc(cfg.email) + '</span></span></a>' +
          '</div>' +
          '<p><b>Adresse :</b> ' + fmt.esc(cfg.adresse) + '</p>'
      }
    };

    var page = pages[sujet] || pages.contact;

    return {
      titre: page.titre + ' — ' + cfg.nom,
      html: '<div class="conteneur" style="max-width:760px">' +
        ui.fil([{ nom: 'Accueil', lien: '#/' }, { nom: page.titre }]) +
        '<h1 style="font-size:23px;margin-bottom:14px">' + fmt.esc(page.titre) + '</h1>' +
        '<div class="bloc-formulaire">' + page.contenu + '</div>' +
        '</div>'
    };
  };

  /* =========================================================
     PAGE INTROUVABLE
     ========================================================= */
  PERKIS.vues.introuvable = function () {
    return {
      titre: 'Page introuvable — ' + S.config().nom,
      html: '<div class="conteneur">' +
        ui.vide('🧭', 'Cette page n\'existe pas',
          'Le lien est peut-être erroné ou l\'article n\'est plus en ligne.',
          '<a class="btn btn--principal" href="#/">Retour à l\'accueil</a>') +
        '</div>'
    };
  };
})();
