/* ============================================================
   Perkis Shop — Composants d'interface partagés
   ------------------------------------------------------------
   Rendu par chaînes HTML + délégation d'événements globale :
   les vues peuvent être régénérées à volonté sans jamais
   réattacher d'écouteurs. Toute action se déclare en HTML
   avec data-action="…".
   ============================================================ */

window.PERKIS = window.PERKIS || {};

(function () {
  'use strict';

  var fmt = PERKIS.fmt;
  var media = PERKIS.media;
  var S = window.PerkisStore;

  /* =========================================================
     Notifications
     ========================================================= */
  function notif(message, type, action) {
    var zone = document.getElementById('notifs');
    if (!zone) return;

    var el = document.createElement('div');
    el.className = 'notif' + (type ? ' notif--' + type : '');
    var icone = type === 'erreur' ? '⚠️' : (type === 'succes' ? '✅' : 'ℹ️');

    el.innerHTML = '<span class="notif-icone">' + icone + '</span>' +
      '<span>' + fmt.esc(message) + '</span>' +
      (action ? '<a class="notif-action" href="' + fmt.esc(action.lien) + '">' + fmt.esc(action.libelle) + '</a>' : '');

    zone.appendChild(el);
    setTimeout(function () {
      el.style.transition = 'opacity 300ms, transform 300ms';
      el.style.opacity = '0';
      el.style.transform = 'translateY(10px)';
      setTimeout(function () { el.remove(); }, 300);
    }, action ? 4200 : 2600);
  }

  /* =========================================================
     Tiroirs (panier, menu, filtres)
     ========================================================= */
  function ouvrirTiroir(id) {
    var t = document.getElementById(id);
    var v = document.getElementById('voile');
    if (!t) return;
    t.classList.add('est-ouvert');
    t.setAttribute('aria-hidden', 'false');
    if (v) v.classList.add('est-ouvert');
    document.body.style.overflow = 'hidden';
  }

  function fermerTiroirs() {
    document.querySelectorAll('.tiroir.est-ouvert').forEach(function (t) {
      t.classList.remove('est-ouvert');
      t.setAttribute('aria-hidden', 'true');
    });
    var v = document.getElementById('voile');
    if (v) v.classList.remove('est-ouvert');
    document.body.style.overflow = '';
  }

  /* =========================================================
     Petits fragments réutilisables
     ========================================================= */
  function etoilesHTML(note) {
    var e = fmt.etoiles(note);
    return '<span class="etoiles" aria-label="Note ' + e.valeur + ' sur 5">' + e.vides +
      '<span class="etoiles-plein" style="width:' + e.pourcentage + '%">' + e.pleines + '</span></span>';
  }

  function prixHTML(p) {
    var prefs = S.prefs();
    var alt = prefs.devise && prefs.devise !== 'XOF' ? fmt.prixConverti(p.prix, prefs.devise) : null;
    return '<div class="carte-prix">' +
      '<span class="carte-prix-actuel">' + fmt.prix(p.prix) + '</span>' +
      (p.prixBarre > p.prix ? '<span class="carte-prix-barre">' + fmt.prix(p.prixBarre) + '</span>' : '') +
      (alt ? '<span class="carte-devise-alt">≈ ' + fmt.esc(alt) + '</span>' : '') +
      '</div>';
  }

  function etiquettesHTML(p) {
    var out = '';
    var pourcent = fmt.remise(p.prix, p.prixBarre);
    if (pourcent > 0) out += '<span class="badge badge--promo">-' + pourcent + '%</span>';
    if (p.nouveau) out += '<span class="badge badge--nouveau">Nouveau</span>';
    if (p.stock <= 0) out += '<span class="badge badge--rupture">Rupture</span>';
    else if (p.stock <= S.config().commande.stockFaible) out += '<span class="badge badge--stock">Plus que ' + p.stock + '</span>';
    return out ? '<div class="carte-etiquettes">' + out + '</div>' : '';
  }

  /* Carte produit — brique de toutes les grilles et carrousels. */
  function carteProduit(p) {
    var estFav = S.estFavori(p.id);
    var rupture = p.stock <= 0;

    return '<article class="carte" data-produit="' + fmt.esc(p.id) + '">' +
      '<a class="carte-media" href="#/produit/' + fmt.esc(p.id) + '">' +
      '<img class="carte-image" src="' + fmt.esc(media.visuel(p)) + '" alt="' + fmt.esc(p.nom) + '" loading="lazy" width="400" height="400">' +
      etiquettesHTML(p) +
      '</a>' +
      '<button class="carte-favori' + (estFav ? ' est-actif' : '') + '" data-action="favori" data-id="' + fmt.esc(p.id) + '" ' +
      'aria-label="' + (estFav ? 'Retirer des favoris' : 'Ajouter aux favoris') + '" title="Favoris">' +
      (estFav ? '♥' : '♡') + '</button>' +
      '<div class="carte-corps">' +
      '<div class="carte-marque">' + fmt.esc(p.marque) + '</div>' +
      '<a class="carte-nom" href="#/produit/' + fmt.esc(p.id) + '">' + fmt.esc(p.nom) + '</a>' +
      '<div class="carte-note">' + etoilesHTML(p.note) + '<span>(' + p.avis + ')</span></div>' +
      prixHTML(p) +
      '<button class="carte-ajout" data-action="ajouter-panier" data-id="' + fmt.esc(p.id) + '"' +
      (rupture ? ' disabled' : '') + '>' +
      (rupture ? 'Indisponible' : '🛒 Ajouter') + '</button>' +
      '</div>' +
      '</article>';
  }

  function grilleProduits(liste) {
    if (!liste.length) return '';
    return '<div class="grille-produits">' + liste.map(carteProduit).join('') + '</div>';
  }

  function pisteProduits(liste) {
    if (!liste.length) return '';
    return '<div class="piste">' + liste.map(carteProduit).join('') + '</div>';
  }

  function sectionProduits(titre, liste, lienTout, sousTitre) {
    if (!liste.length) return '';
    return '<section class="section">' +
      '<div class="section-entete">' +
      '<h2 class="section-titre">' + titre + (sousTitre ? ' <small>' + fmt.esc(sousTitre) + '</small>' : '') + '</h2>' +
      (lienTout ? '<a class="lien-plus" href="' + lienTout + '">Tout voir →</a>' : '') +
      '</div>' + pisteProduits(liste) + '</section>';
  }

  function vide(icone, titre, texte, actionHtml) {
    return '<div class="vide">' +
      '<div class="vide-icone">' + icone + '</div>' +
      '<h3 class="vide-titre">' + fmt.esc(titre) + '</h3>' +
      '<p class="vide-texte">' + fmt.esc(texte) + '</p>' +
      (actionHtml || '') + '</div>';
  }

  function fil(elements) {
    return '<nav class="fil" aria-label="Fil d\'Ariane">' +
      elements.map(function (e, i) {
        var sep = i > 0 ? '<span class="fil-sep">›</span>' : '';
        return sep + (e.lien ? '<a href="' + fmt.esc(e.lien) + '">' + fmt.esc(e.nom) + '</a>' : '<span>' + fmt.esc(e.nom) + '</span>');
      }).join('') + '</nav>';
  }

  /* =========================================================
     En-tête, navigation, pied de page
     ========================================================= */
  function rendreEntete() {
    var cfg = S.config();
    var el = document.getElementById('entete');
    if (!el) return;

    el.innerHTML =
      (cfg.annonce.actif ? '<div class="annonce"><div class="annonce-piste">' +
        '<span>' + fmt.esc(cfg.annonce.texte) + '</span><span>' + fmt.esc(cfg.annonce.texte) + '</span>' +
        '</div></div>' : '') +
      '<div class="conteneur">' +
      '<div class="entete-barre">' +
      '<button class="icone-btn" data-action="menu" aria-label="Menu" title="Menu">☰</button>' +
      '<a class="logo" href="#/">' +
      '<span class="logo-marque">🛍️</span>' +
      '<span class="logo-texte">' + fmt.esc(cfg.nom.split(' ')[0]) + ' <b>' + fmt.esc(cfg.nom.split(' ').slice(1).join(' ')) + '</b></span>' +
      '</a>' +
      champRecherche('recherche-bureau') +
      '<div class="entete-actions">' +
      '<button class="icone-btn" data-action="theme" aria-label="Changer de thème" title="Thème clair / sombre">🌓</button>' +
      '<a class="icone-btn" href="#/favoris" aria-label="Favoris" title="Mes favoris">♡' +
      pastilleFavoris() + '</a>' +
      '<a class="icone-btn" href="#/compte" aria-label="Mon compte" title="Mon compte">👤</a>' +
      '<button class="icone-btn" data-action="ouvrir-panier" aria-label="Panier" title="Mon panier">🛒' +
      pastillePanier() + '</button>' +
      '</div>' +
      '</div>' +
      '<div class="recherche-mobile">' + champRecherche('recherche-mobile') + '</div>' +
      '</div>' +
      navRayons();
  }

  function champRecherche(id) {
    // La recherche en cours est reprise depuis l'URL : après validation,
    // le client retrouve ses mots dans la barre plutôt qu'un champ vide.
    var q = '';
    var trouve = location.hash.match(/[?&]q=([^&]*)/);
    if (trouve) {
      try { q = decodeURIComponent(trouve[1].replace(/\+/g, ' ')); } catch (e) { q = ''; }
    }

    return '<div class="recherche' + (q ? ' a-du-texte' : '') + '" data-recherche>' +
      '<span class="recherche-icone">🔍</span>' +
      '<input class="recherche-champ" type="search" id="' + id + '" value="' + fmt.esc(q) + '" ' +
      'placeholder="Rechercher un article, une marque…" autocomplete="off" ' +
      'aria-label="Rechercher dans la boutique">' +
      '<button class="recherche-vider" data-action="vider-recherche" aria-label="Effacer">✕</button>' +
      '</div>';
  }

  function pastillePanier() {
    var n = S.nbArticles();
    return n > 0 ? '<span class="pastille" data-pastille-panier>' + (n > 99 ? '99+' : n) + '</span>' : '';
  }

  function pastilleFavoris() {
    var n = S.favoris().length;
    return n > 0 ? '<span class="pastille" data-pastille-favoris>' + (n > 99 ? '99+' : n) + '</span>' : '';
  }

  function navRayons() {
    var actif = (location.hash.match(/rayon=([\w-]+)/) || [])[1];
    var estAccueil = !location.hash || location.hash === '#/' || location.hash === '#';

    return '<nav class="nav-rayons" aria-label="Rayons">' +
      '<div class="nav-rayons-piste">' +
      '<a class="nav-rayon' + (estAccueil ? ' est-actif' : '') + '" href="#/">🏠 Accueil</a>' +
      '<a class="nav-rayon" href="#/boutique?promo=1">🔥 Promos</a>' +
      '<a class="nav-rayon" href="#/boutique?tri=nouveautes">✨ Nouveautés</a>' +
      PERKIS.rayons.map(function (r) {
        return '<a class="nav-rayon' + (actif === r.id ? ' est-actif' : '') + '" href="#/boutique?rayon=' + r.id + '">' +
          r.emoji + ' ' + fmt.esc(r.nom) + '</a>';
      }).join('') +
      '</div></nav>';
  }

  function majPastilles() {
    var actions = document.querySelector('.entete-actions');
    if (!actions) return;
    var btnPanier = actions.querySelector('[data-action="ouvrir-panier"]');
    var lienFav = actions.querySelector('a[href="#/favoris"]');
    if (btnPanier) btnPanier.innerHTML = '🛒' + pastillePanier();
    if (lienFav) lienFav.innerHTML = '♡' + pastilleFavoris();

    var badgeMobile = document.querySelector('[data-barre-panier]');
    if (badgeMobile) badgeMobile.innerHTML = '🛒' + pastillePanier();
  }

  function rendreBarreMobile() {
    var el = document.getElementById('barre-mobile');
    if (!el) return;
    var h = location.hash || '#/';

    function item(lien, icone, libelle, actif, attrs) {
      return '<a class="barre-mobile-item' + (actif ? ' est-actif' : '') + '" href="' + lien + '"' + (attrs || '') + '>' +
        '<span class="barre-mobile-icone">' + icone + '</span><span>' + libelle + '</span></a>';
    }

    el.innerHTML =
      item('#/', '🏠', 'Accueil', h === '#/' || h === '#') +
      item('#/rayons', '📚', 'Rayons', h.indexOf('#/rayons') === 0) +
      item('#/boutique', '🔍', 'Boutique', h.indexOf('#/boutique') === 0) +
      item('#/favoris', '♡', 'Favoris', h.indexOf('#/favoris') === 0) +
      '<a class="barre-mobile-item' + (h.indexOf('#/panier') === 0 ? ' est-actif' : '') + '" href="#/panier">' +
      '<span class="barre-mobile-icone" data-barre-panier>🛒' + pastillePanier() + '</span><span>Panier</span></a>';
  }

  function rendrePied() {
    var cfg = S.config();
    var el = document.getElementById('pied');
    if (!el) return;

    var rayonsListe = PERKIS.rayons.slice(0, 6).map(function (r) {
      return '<li><a href="#/boutique?rayon=' + r.id + '">' + fmt.esc(r.nom) + '</a></li>';
    }).join('');

    var moyens = ['MTN MoMo', 'Moov Money', 'Celtiis Cash', 'Paiement à la livraison'];
    if (cfg.paiement.kkiapay.actif) moyens.push('Carte bancaire');
    if (cfg.paiement.fedapay.actif) moyens.push('FedaPay');

    el.innerHTML = '<div class="conteneur">' +
      '<div class="pied-haut">' +

      '<div>' +
      '<div class="logo" style="color:#fff;margin-bottom:10px">' +
      '<span class="logo-marque">🛍️</span><span>' + fmt.esc(cfg.nom) + '</span></div>' +
      '<p style="font-size:13.5px">' + fmt.esc(cfg.slogan) + '</p>' +
      '<div class="pied-paiements">' +
      moyens.map(function (m) { return '<span class="pied-paiement">' + fmt.esc(m) + '</span>'; }).join('') +
      '</div>' +
      '</div>' +

      '<div><h3 class="pied-titre">Nos rayons</h3><ul class="pied-liste">' + rayonsListe + '</ul></div>' +

      '<div><h3 class="pied-titre">Aide</h3><ul class="pied-liste">' +
      '<li><a href="#/compte">Mes commandes</a></li>' +
      '<li><a href="#/infos/livraison">Livraison</a></li>' +
      '<li><a href="#/infos/paiement">Moyens de paiement</a></li>' +
      '<li><a href="#/infos/retours">Retours et échanges</a></li>' +
      '<li><a href="#/infos/contact">Nous contacter</a></li>' +
      '</ul></div>' +

      '<div><h3 class="pied-titre">Contact</h3><div class="pied-contact">' +
      '<div><span>📍</span><span>' + fmt.esc(cfg.adresse) + '</span></div>' +
      '<div><span>📞</span><a href="tel:' + fmt.esc(cfg.telephone.replace(/\s/g, '')) + '">' + fmt.esc(cfg.telephone) + '</a></div>' +
      '<div><span>💬</span><a href="' + lienWhatsApp('Bonjour ' + cfg.nom + ', j\'ai une question.') + '" target="_blank" rel="noopener">WhatsApp</a></div>' +
      '<div><span>✉️</span><a href="mailto:' + fmt.esc(cfg.email) + '">' + fmt.esc(cfg.email) + '</a></div>' +
      '</div></div>' +

      '</div>' +
      '<div class="pied-bas">' +
      '<span>© ' + new Date().getFullYear() + ' ' + fmt.esc(cfg.nom) + ' — Fait au Bénin 🇧🇯</span>' +
      '<span>Livraison Bénin • Bientôt toute la sous-région</span>' +
      '</div></div>';
  }

  /* Lien WhatsApp prêt à l'emploi. */
  function lienWhatsApp(message) {
    var cfg = S.config();
    return 'https://wa.me/' + encodeURIComponent(cfg.whatsapp) + '?text=' + encodeURIComponent(message || '');
  }

  /* =========================================================
     Menu latéral (mobile)
     ========================================================= */
  function rendreMenu() {
    var corps = document.querySelector('#tiroir-menu .tiroir-corps');
    if (!corps) return;

    corps.innerHTML = '<div class="pile">' +
      '<a class="option-carte" href="#/"><span class="option-carte-icone">🏠</span>' +
      '<span class="option-carte-corps"><span class="option-carte-titre">Accueil</span></span></a>' +
      '<a class="option-carte" href="#/rayons"><span class="option-carte-icone">📚</span>' +
      '<span class="option-carte-corps"><span class="option-carte-titre">Tous les rayons</span></span></a>' +
      '<a class="option-carte" href="#/boutique?promo=1"><span class="option-carte-icone">🔥</span>' +
      '<span class="option-carte-corps"><span class="option-carte-titre">Promotions</span></span></a>' +
      '<a class="option-carte" href="#/boutique?tri=nouveautes"><span class="option-carte-icone">✨</span>' +
      '<span class="option-carte-corps"><span class="option-carte-titre">Nouveautés</span></span></a>' +
      '</div>' +

      '<h3 class="filtres-titre" style="margin-top:18px">Rayons</h3>' +
      '<div class="pile">' +
      PERKIS.rayons.map(function (r) {
        return '<a class="option-carte" href="#/boutique?rayon=' + r.id + '">' +
          '<span class="option-carte-icone">' + r.emoji + '</span>' +
          '<span class="option-carte-corps">' +
          '<span class="option-carte-titre">' + fmt.esc(r.nom) + '</span>' +
          '<span class="option-carte-detail">' + fmt.esc(r.description) + '</span>' +
          '</span></a>';
      }).join('') +
      '</div>' +

      '<h3 class="filtres-titre" style="margin-top:18px">Mon espace</h3>' +
      '<div class="pile">' +
      '<a class="option-carte" href="#/compte"><span class="option-carte-icone">👤</span>' +
      '<span class="option-carte-corps"><span class="option-carte-titre">Mes commandes</span></span></a>' +
      '<a class="option-carte" href="#/favoris"><span class="option-carte-icone">♥</span>' +
      '<span class="option-carte-corps"><span class="option-carte-titre">Mes favoris</span></span></a>' +
      '<a class="option-carte" href="#/infos/contact"><span class="option-carte-icone">💬</span>' +
      '<span class="option-carte-corps"><span class="option-carte-titre">Nous contacter</span></span></a>' +
      '<a class="option-carte" href="./admin.html"><span class="option-carte-icone">⚙️</span>' +
      '<span class="option-carte-corps"><span class="option-carte-titre">Espace gestion</span>' +
      '<span class="option-carte-detail">Réservé au propriétaire de la boutique</span></span></a>' +
      '</div>';
  }

  /* =========================================================
     Tiroir panier
     ========================================================= */
  function rendreTiroirPanier() {
    var corps = document.querySelector('#tiroir-panier .tiroir-corps');
    var pied = document.querySelector('#tiroir-panier .tiroir-pied');
    if (!corps || !pied) return;

    var t = S.totaux();

    if (!t.lignes.length) {
      corps.innerHTML = vide('🛒', 'Votre panier est vide',
        'Parcourez nos rayons et ajoutez vos articles préférés.',
        '<a class="btn btn--principal" href="#/boutique" data-action="fermer-tiroir">Voir la boutique</a>');
      pied.innerHTML = '';
      return;
    }

    corps.innerHTML = jaugeLivraison(t.sousTotal) +
      t.lignes.map(ligneP).join('');

    pied.innerHTML =
      '<div class="recap-ligne"><span>Sous-total (' + t.articles + ' article' + (t.articles > 1 ? 's' : '') + ')</span>' +
      '<b>' + fmt.prix(t.sousTotal) + '</b></div>' +
      (t.economie > 0 ? '<div class="recap-ligne"><span>Vous économisez</span><b style="color:var(--danger)">−' + fmt.prix(t.economie) + '</b></div>' : '') +
      '<p class="texte-faible" style="margin:6px 0 10px">Frais de livraison calculés à l\'étape suivante.</p>' +
      '<a class="btn btn--principal btn--bloc btn--lg" href="#/commande" data-action="fermer-tiroir">Commander</a>' +
      '<a class="btn btn--fantome btn--bloc" href="#/panier" data-action="fermer-tiroir" style="margin-top:6px">Voir le panier en détail</a>';
  }

  function ligneP(l) {
    return '<div class="ligne-panier">' +
      '<a href="#/produit/' + fmt.esc(l.produit.id) + '" data-action="fermer-tiroir">' +
      '<img class="ligne-panier-image" src="' + fmt.esc(media.visuel(l.produit)) + '" alt="' + fmt.esc(l.produit.nom) + '" loading="lazy">' +
      '</a>' +
      '<div class="ligne-panier-corps">' +
      '<a class="ligne-panier-nom" href="#/produit/' + fmt.esc(l.produit.id) + '" data-action="fermer-tiroir">' + fmt.esc(l.produit.nom) + '</a>' +
      (l.taille || l.couleur ?
        '<div class="ligne-panier-variante">' +
        [l.taille ? 'Taille ' + fmt.esc(l.taille) : '', l.couleur ? fmt.esc(l.couleur) : ''].filter(Boolean).join(' • ') +
        '</div>' : '') +
      '<div class="ligne-panier-bas">' +
      '<div class="qte-mini">' +
      '<button data-action="qte-moins" data-cle="' + fmt.esc(l.cle) + '" aria-label="Diminuer">−</button>' +
      '<span>' + l.qte + '</span>' +
      '<button data-action="qte-plus" data-cle="' + fmt.esc(l.cle) + '" aria-label="Augmenter">+</button>' +
      '</div>' +
      '<span class="ligne-panier-prix">' + fmt.prix(l.sousTotal) + '</span>' +
      '</div>' +
      '</div>' +
      '<button class="icone-btn" data-action="retirer-ligne" data-cle="' + fmt.esc(l.cle) + '" aria-label="Retirer" title="Retirer" style="align-self:flex-start;width:30px;height:30px;font-size:15px">🗑</button>' +
      '</div>';
  }

  /* Barre de progression vers la livraison offerte (zone Cotonou). */
  function jaugeLivraison(sousTotal) {
    var zone = S.config().livraison.zones[0];
    if (!zone || zone.seuilGratuit == null) return '';
    if (sousTotal >= zone.seuilGratuit) {
      return '<div class="jauge-livraison">🎉 <b>Livraison offerte</b> à ' + fmt.esc(zone.nom) + ' !' +
        '<div class="jauge-piste"><div class="jauge-remplie" style="width:100%"></div></div></div>';
    }
    var reste = zone.seuilGratuit - sousTotal;
    var pct = Math.min(100, (sousTotal / zone.seuilGratuit) * 100);
    return '<div class="jauge-livraison">Plus que <b>' + fmt.prix(reste) + '</b> pour la livraison offerte à ' + fmt.esc(zone.nom) +
      '<div class="jauge-piste"><div class="jauge-remplie" style="width:' + pct.toFixed(1) + '%"></div></div></div>';
  }

  /* =========================================================
     Thème clair / sombre
     ========================================================= */
  function appliquerTheme(theme) {
    var t = theme || S.prefs().theme || 'auto';
    var effectif = t;
    if (t === 'auto') {
      effectif = window.matchMedia && window.matchMedia('(prefers-color-scheme: dark)').matches ? 'sombre' : 'clair';
    }
    document.documentElement.setAttribute('data-theme', effectif);
    var meta = document.querySelector('meta[name="theme-color"]');
    if (meta) meta.setAttribute('content', effectif === 'sombre' ? '#0c1512' : '#0e7a5a');
  }

  function basculerTheme() {
    var actuel = document.documentElement.getAttribute('data-theme');
    var nouveau = actuel === 'sombre' ? 'clair' : 'sombre';
    S.majPrefs({ theme: nouveau });
    appliquerTheme(nouveau);
    notif(nouveau === 'sombre' ? 'Thème sombre activé' : 'Thème clair activé');
  }

  /* =========================================================
     Recherche : suggestions en direct
     ========================================================= */
  function initRecherche() {
    document.addEventListener('input', function (e) {
      var champ = e.target.closest('.recherche-champ');
      if (!champ) return;
      var bloc = champ.closest('.recherche');
      bloc.classList.toggle('a-du-texte', champ.value.length > 0);
      afficherSuggestions(bloc, champ.value);
    });

    document.addEventListener('keydown', function (e) {
      var champ = e.target.closest('.recherche-champ');
      if (!champ) return;
      if (e.key === 'Enter') {
        e.preventDefault();
        var q = champ.value.trim();
        fermerSuggestions();
        champ.blur();
        location.hash = q ? '#/boutique?q=' + encodeURIComponent(q) : '#/boutique';
      } else if (e.key === 'Escape') {
        fermerSuggestions();
        champ.blur();
      }
    });

    // Fermeture au clic extérieur.
    document.addEventListener('click', function (e) {
      if (!e.target.closest('.recherche')) fermerSuggestions();
    });
  }

  var afficherSuggestions = fmt.debounce(function (bloc, valeur) {
    fermerSuggestions();
    var q = valeur.trim();
    if (q.length < 2) return;

    var liste = S.suggestions(q, 8);
    if (!liste.length) return;

    var boite = document.createElement('div');
    boite.className = 'suggestions';
    boite.innerHTML = liste.map(function (s) {
      return '<a class="suggestion" href="' + fmt.esc(s.lien) + '" data-action="fermer-suggestions">' +
        '<span class="suggestion-icone">' + (s.emoji || '🔍') + '</span>' +
        '<span class="suggestion-corps">' +
        '<span class="suggestion-libelle">' + fmt.esc(s.libelle) + '</span>' +
        (s.detail ? '<span class="suggestion-detail">' + fmt.esc(s.detail) + '</span>' : '') +
        '</span>' +
        '<span class="suggestion-type">' + fmt.esc(s.type) + '</span>' +
        '</a>';
    }).join('') +
      '<a class="suggestion" href="#/boutique?q=' + encodeURIComponent(q) + '" data-action="fermer-suggestions">' +
      '<span class="suggestion-icone">➡️</span>' +
      '<span class="suggestion-corps"><span class="suggestion-libelle">Voir tous les résultats pour « ' + fmt.esc(q) + ' »</span></span>' +
      '</a>';

    bloc.appendChild(boite);
  }, 160);

  function fermerSuggestions() {
    document.querySelectorAll('.suggestions').forEach(function (s) { s.remove(); });
  }

  /* =========================================================
     Délégation globale des actions
     ========================================================= */
  function initActions() {
    document.addEventListener('click', function (e) {
      var cible = e.target.closest('[data-action]');
      if (!cible) return;
      var action = cible.dataset.action;

      switch (action) {
        case 'menu':
          e.preventDefault();
          rendreMenu();
          ouvrirTiroir('tiroir-menu');
          break;

        case 'ouvrir-panier':
          e.preventDefault();
          rendreTiroirPanier();
          ouvrirTiroir('tiroir-panier');
          break;

        case 'fermer-tiroir':
          fermerTiroirs();
          break;

        case 'theme':
          e.preventDefault();
          basculerTheme();
          break;

        case 'favori': {
          e.preventDefault();
          var idFav = cible.dataset.id;
          var ajoute = S.basculerFavori(idFav);
          cible.classList.toggle('est-actif', ajoute);
          cible.innerHTML = ajoute ? '♥' : '♡';
          notif(ajoute ? 'Ajouté à vos favoris ♥' : 'Retiré de vos favoris');
          majPastilles();
          break;
        }

        case 'ajouter-panier': {
          e.preventDefault();
          var res = S.ajouterAuPanier(cible.dataset.id, {
            qte: parseInt(cible.dataset.qte, 10) || 1,
            taille: cible.dataset.taille || '',
            couleur: cible.dataset.couleur || ''
          });
          notif(res.message, res.ok ? 'succes' : 'erreur',
            res.ok ? { libelle: 'Voir le panier', lien: '#/panier' } : null);
          break;
        }

        case 'qte-plus':
        case 'qte-moins': {
          e.preventDefault();
          var cle = cible.dataset.cle;
          var ligne = S.panier().find(function (l) { return l.cle === cle; });
          if (!ligne) break;
          var nouvelleQte = ligne.qte + (action === 'qte-plus' ? 1 : -1);
          if (nouvelleQte < 1) S.retirerDuPanier(cle);
          else S.changerQuantite(cle, nouvelleQte);
          break;
        }

        case 'retirer-ligne':
          e.preventDefault();
          S.retirerDuPanier(cible.dataset.cle);
          notif('Article retiré du panier');
          break;

        case 'vider-panier':
          e.preventDefault();
          if (confirm('Vider entièrement le panier ?')) {
            S.viderPanier();
            notif('Panier vidé');
          }
          break;

        case 'vider-recherche': {
          e.preventDefault();
          var bloc = cible.closest('.recherche');
          var champ = bloc.querySelector('.recherche-champ');
          champ.value = '';
          bloc.classList.remove('a-du-texte');
          fermerSuggestions();
          champ.focus();
          break;
        }

        case 'fermer-suggestions':
          fermerSuggestions();
          break;

        case 'haut':
          e.preventDefault();
          window.scrollTo({ top: 0, behavior: 'smooth' });
          break;
      }
    });

    // Fermeture du voile et touche Échap.
    var voile = document.getElementById('voile');
    if (voile) voile.addEventListener('click', fermerTiroirs);

    document.addEventListener('keydown', function (e) {
      if (e.key === 'Escape') { fermerTiroirs(); fermerSuggestions(); }
    });
  }

  /* Rafraîchissements automatiques sur changement d'état. */
  function initReactions() {
    S.on('panier:maj', function () {
      majPastilles();
      if (document.querySelector('#tiroir-panier.est-ouvert')) rendreTiroirPanier();
      // La page panier et le tunnel se redessinent eux-mêmes.
      if (PERKIS.routeur) PERKIS.routeur.rafraichirSiVue(['panier', 'commande']);
    });

    S.on('favoris:maj', function () {
      majPastilles();
      if (PERKIS.routeur) PERKIS.routeur.rafraichirSiVue(['favoris']);
    });

    S.on('erreur:stockage', function () {
      notif('Espace de stockage saturé : allégez les photos du catalogue.', 'erreur');
    });

    if (window.matchMedia) {
      var mq = window.matchMedia('(prefers-color-scheme: dark)');
      var surChangement = function () { if (S.prefs().theme === 'auto') appliquerTheme('auto'); };
      if (mq.addEventListener) mq.addEventListener('change', surChangement);
      else if (mq.addListener) mq.addListener(surChangement);
    }
  }

  PERKIS.ui = {
    notif: notif,
    ouvrirTiroir: ouvrirTiroir,
    fermerTiroirs: fermerTiroirs,
    etoilesHTML: etoilesHTML,
    prixHTML: prixHTML,
    etiquettesHTML: etiquettesHTML,
    carteProduit: carteProduit,
    grilleProduits: grilleProduits,
    pisteProduits: pisteProduits,
    sectionProduits: sectionProduits,
    vide: vide,
    fil: fil,
    jaugeLivraison: jaugeLivraison,
    lienWhatsApp: lienWhatsApp,
    rendreEntete: rendreEntete,
    rendreBarreMobile: rendreBarreMobile,
    rendrePied: rendrePied,
    rendreMenu: rendreMenu,
    rendreTiroirPanier: rendreTiroirPanier,
    majPastilles: majPastilles,
    appliquerTheme: appliquerTheme,
    basculerTheme: basculerTheme,
    initRecherche: initRecherche,
    initActions: initActions,
    initReactions: initReactions,
    fermerSuggestions: fermerSuggestions
  };
})();
