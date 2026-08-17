/* ============================================================
   Perkis Shop — Vue : boutique (catalogue, filtres, tri)
   ------------------------------------------------------------
   Les filtres vivent dans l'URL (#/boutique?rayon=femme&…) :
   toute sélection est partageable par WhatsApp et restaurable
   au rechargement.
   ============================================================ */

window.PERKIS = window.PERKIS || {};
PERKIS.vues = PERKIS.vues || {};

(function () {
  'use strict';

  var fmt = PERKIS.fmt;
  var ui = PERKIS.ui;
  var S = window.PerkisStore;

  var PAR_PAGE = 24;
  var affiches = PAR_PAGE;   // remis à zéro à chaque nouvelle recherche

  var TRIS = [
    { id: 'populaire', nom: 'Les plus vendus' },
    { id: 'nouveautes', nom: 'Nouveautés' },
    { id: 'prix-croissant', nom: 'Prix croissant' },
    { id: 'prix-decroissant', nom: 'Prix décroissant' },
    { id: 'note', nom: 'Mieux notés' },
    { id: 'promo', nom: 'Meilleures remises' }
  ];

  /* Params d'URL → critères de filtrage. */
  function criteres(params) {
    return {
      q: params.q || '',
      rayon: params.rayon || '',
      sousCategorie: params.cat || '',
      marque: params.marque || '',
      taille: params.taille || '',
      couleur: params.couleur || '',
      prixMin: params.prixMin ? parseInt(params.prixMin, 10) : null,
      prixMax: params.prixMax ? parseInt(params.prixMax, 10) : null,
      noteMin: params.note ? parseFloat(params.note) : null,
      promo: params.promo === '1',
      nouveau: params.nouveau === '1',
      enStock: params.stock === '1',
      tri: params.tri || 'populaire'
    };
  }

  /* Construit un lien en modifiant un seul paramètre. */
  function lienAvec(params, cle, valeur) {
    var p = Object.assign({}, params);
    if (valeur === null || valeur === '' || valeur === undefined) delete p[cle];
    else p[cle] = valeur;
    delete p.page;
    var q = Object.keys(p).filter(function (k) { return p[k] !== '' && p[k] != null; })
      .map(function (k) { return k + '=' + encodeURIComponent(p[k]); }).join('&');
    return '#/boutique' + (q ? '?' + q : '');
  }

  PERKIS.vues.boutique = function (params) {
    var cfg = S.config();
    var c = criteres(params);
    var resultats = S.filtrer(c);
    var rayon = c.rayon ? S.rayon(c.rayon) : null;
    var sousCat = null;
    if (rayon && c.sousCategorie) {
      sousCat = rayon.sousCategories.find(function (sc) { return sc.id === c.sousCategorie; });
    }

    // Nouvelle recherche → on repart de la première page.
    affiches = PAR_PAGE;

    var titrePage = sousCat ? sousCat.nom : (rayon ? rayon.nom : (c.q ? 'Résultats pour « ' + c.q + ' »' : 'Toute la boutique'));

    var ariane = [{ nom: 'Accueil', lien: '#/' }, { nom: 'Boutique', lien: '#/boutique' }];
    if (rayon) ariane.push({ nom: rayon.nom, lien: sousCat ? '#/boutique?rayon=' + rayon.id : null });
    if (sousCat) ariane.push({ nom: sousCat.nom });

    var html = '<div class="conteneur">' +
      ui.fil(ariane) +
      '<h1 style="font-size:22px;margin-bottom:4px">' + fmt.esc(titrePage) + '</h1>' +
      (rayon && !sousCat ? '<p class="texte-doux" style="margin-bottom:14px">' + fmt.esc(rayon.description) + '</p>' : '<div style="height:12px"></div>') +

      /* Sous-catégories du rayon en puces */
      (rayon ? '<div class="puces" style="margin-bottom:16px">' +
        '<a class="puce' + (!sousCat ? ' est-choisie' : '') + '" href="' + lienAvec(params, 'cat', null) + '">Tout le rayon</a>' +
        rayon.sousCategories.map(function (sc) {
          var n = S.filtrer({ rayon: rayon.id, sousCategorie: sc.id }).length;
          if (!n) return '';
          return '<a class="puce' + (c.sousCategorie === sc.id ? ' est-choisie' : '') + '" href="' +
            lienAvec(params, 'cat', sc.id) + '">' + sc.emoji + ' ' + fmt.esc(sc.nom) + ' (' + n + ')</a>';
        }).join('') + '</div>' : '') +

      '<div class="boutique-agencement">' +
      '<aside class="filtres" id="filtres-bureau">' + panneauFiltres(params, c) + '</aside>' +
      '<div>' +
      barreOutils(params, c, resultats.length) +
      puceFiltresActifs(params, c) +
      (resultats.length
        ? '<div id="zone-resultats">' + ui.grilleProduits(resultats.slice(0, affiches)) + '</div>' +
          boutonPlus(resultats.length)
        : ui.vide('🔍', 'Aucun article trouvé',
            'Essayez d\'élargir votre recherche ou de retirer certains filtres.',
            '<a class="btn btn--principal" href="#/boutique">Voir tous les articles</a>')) +
      '</div>' +
      '</div></div>';

    // L'objet de vue est mutable : brancher() y dépose son nettoyeur,
    // que le routeur appellera au moment de quitter la page.
    var vue = {
      titre: titrePage + ' — ' + cfg.nom,
      html: html,
      nettoyer: null
    };
    vue.apres = function () { brancher(params, c, resultats, vue); };
    return vue;
  };

  /* ---------- Barre d'outils : total, tri, filtres mobile ---------- */
  function barreOutils(params, c, total) {
    return '<div class="outils">' +
      '<span class="outils-total"><b>' + total + '</b> article' + (total > 1 ? 's' : '') + '</span>' +
      '<button class="btn btn--contour btn--sm" data-action="ouvrir-filtres" style="display:inline-flex">' +
      '⚙️ Filtrer</button>' +
      '<select class="champ-select" id="select-tri" style="width:auto;padding-top:7px;padding-bottom:7px;font-size:13px" aria-label="Trier">' +
      TRIS.map(function (t) {
        return '<option value="' + t.id + '"' + (c.tri === t.id ? ' selected' : '') + '>' + fmt.esc(t.nom) + '</option>';
      }).join('') +
      '</select></div>';
  }

  /* Le bouton « Filtrer » n'a de sens qu'en dessous de 1000px :
     au-dessus le panneau est déjà affiché en colonne. */
  function puceFiltresActifs(params, c) {
    var actifs = [];
    if (c.q) actifs.push({ nom: '« ' + c.q + ' »', cle: 'q' });
    if (c.marque) actifs.push({ nom: c.marque, cle: 'marque' });
    if (c.taille) actifs.push({ nom: 'Taille ' + c.taille, cle: 'taille' });
    if (c.couleur) actifs.push({ nom: c.couleur, cle: 'couleur' });
    if (c.prixMin != null) actifs.push({ nom: 'dès ' + fmt.prix(c.prixMin), cle: 'prixMin' });
    if (c.prixMax != null) actifs.push({ nom: 'jusqu\'à ' + fmt.prix(c.prixMax), cle: 'prixMax' });
    if (c.noteMin != null) actifs.push({ nom: c.noteMin + '★ et plus', cle: 'note' });
    if (c.promo) actifs.push({ nom: 'En promotion', cle: 'promo' });
    if (c.nouveau) actifs.push({ nom: 'Nouveautés', cle: 'nouveau' });
    if (c.enStock) actifs.push({ nom: 'En stock', cle: 'stock' });

    if (!actifs.length) return '';

    return '<div class="filtres-actifs">' +
      actifs.map(function (a) {
        return '<span class="filtre-actif">' + fmt.esc(a.nom) +
          '<button data-action="aller" data-lien="' + fmt.esc(lienAvec(params, a.cle, null)) + '" aria-label="Retirer ce filtre">✕</button></span>';
      }).join('') +
      '<a class="filtre-actif" href="' + fmt.esc(lienAvec({ rayon: params.rayon, cat: params.cat, tri: params.tri }, 'x', null)) + '" ' +
      'style="background:var(--fond-alt);border-color:var(--bordure);color:var(--texte-doux)">Tout effacer</a>' +
      '</div>';
  }

  /* ---------- Panneau de filtres ---------- */
  function panneauFiltres(params, c) {
    var base = { rayon: c.rayon, sousCategorie: c.sousCategorie };
    var pertinents = S.filtrer(base);

    /* Marques présentes dans la sélection courante */
    var marques = {};
    pertinents.forEach(function (p) { marques[p.marque] = (marques[p.marque] || 0) + 1; });
    var listeMarques = Object.keys(marques).sort().slice(0, 14);

    /* Tailles et couleurs disponibles */
    var tailles = {}, couleurs = {};
    pertinents.forEach(function (p) {
      (p.tailles || []).forEach(function (t) { tailles[t] = true; });
      (p.couleurs || []).forEach(function (co) { couleurs[co] = true; });
    });

    var prixMax = pertinents.reduce(function (m, p) { return Math.max(m, p.prix); }, 0);
    var paliers = [5000, 15000, 30000, 60000, 100000].filter(function (v) { return v < prixMax; });

    var html = '';

    /* Rayons */
    html += '<div class="filtres-groupe">' +
      '<h3 class="filtres-titre">Rayon</h3>' +
      '<label class="filtre-option"><input type="radio" name="f-rayon" value=""' + (!c.rayon ? ' checked' : '') + '>' +
      '<span>Tous les rayons</span><span class="filtre-option-total">' + S.produits().length + '</span></label>' +
      PERKIS.rayons.map(function (r) {
        var n = S.filtrer({ rayon: r.id }).length;
        return '<label class="filtre-option"><input type="radio" name="f-rayon" value="' + r.id + '"' +
          (c.rayon === r.id ? ' checked' : '') + '>' +
          '<span>' + r.emoji + ' ' + fmt.esc(r.nom) + '</span>' +
          '<span class="filtre-option-total">' + n + '</span></label>';
      }).join('') +
      '</div>';

    /* Prix */
    html += '<div class="filtres-groupe">' +
      '<h3 class="filtres-titre">Prix</h3>' +
      '<div class="puces" style="margin-bottom:10px">' +
      paliers.map(function (v, i) {
        var min = i === 0 ? null : paliers[i - 1];
        var libelle = i === 0 ? 'moins de ' + fmt.prix(v, { sansDevise: true }) :
          fmt.prix(min, { sansDevise: true }) + ' – ' + fmt.prix(v, { sansDevise: true });
        var actif = String(c.prixMax) === String(v);
        return '<button class="puce' + (actif ? ' est-choisie' : '') + '" data-action="filtre-prix" ' +
          'data-min="' + (min || '') + '" data-max="' + v + '">' + libelle + '</button>';
      }).join('') +
      (prixMax > (paliers[paliers.length - 1] || 0) ?
        '<button class="puce" data-action="filtre-prix" data-min="' + (paliers[paliers.length - 1] || 0) + '" data-max="">' +
        'plus de ' + fmt.prix(paliers[paliers.length - 1] || 0, { sansDevise: true }) + '</button>' : '') +
      '</div>' +
      '<div class="rangee" style="gap:6px">' +
      '<input class="champ-saisie" type="number" id="f-prix-min" placeholder="Min" value="' + (c.prixMin != null ? c.prixMin : '') + '" style="padding:8px 10px;font-size:13px" min="0">' +
      '<span class="texte-faible">à</span>' +
      '<input class="champ-saisie" type="number" id="f-prix-max" placeholder="Max" value="' + (c.prixMax != null ? c.prixMax : '') + '" style="padding:8px 10px;font-size:13px" min="0">' +
      '<button class="btn btn--principal btn--sm" data-action="filtre-prix-libre">OK</button>' +
      '</div></div>';

    /* Tailles */
    var listeTailles = Object.keys(tailles);
    if (listeTailles.length) {
      html += '<div class="filtres-groupe"><h3 class="filtres-titre">Taille</h3><div class="puces">' +
        listeTailles.map(function (t) {
          return '<button class="puce' + (c.taille === t ? ' est-choisie' : '') + '" data-action="aller" ' +
            'data-lien="' + fmt.esc(lienAvec(params, 'taille', c.taille === t ? null : t)) + '">' + fmt.esc(t) + '</button>';
        }).join('') + '</div></div>';
    }

    /* Couleurs */
    var listeCouleurs = Object.keys(couleurs);
    if (listeCouleurs.length) {
      html += '<div class="filtres-groupe"><h3 class="filtres-titre">Couleur</h3><div class="puces">' +
        listeCouleurs.map(function (co) {
          return '<button class="puce' + (c.couleur === co ? ' est-choisie' : '') + '" data-action="aller" ' +
            'data-lien="' + fmt.esc(lienAvec(params, 'couleur', c.couleur === co ? null : co)) + '">' + fmt.esc(co) + '</button>';
        }).join('') + '</div></div>';
    }

    /* Marques */
    if (listeMarques.length > 1) {
      html += '<div class="filtres-groupe"><h3 class="filtres-titre">Marque</h3>' +
        listeMarques.map(function (m) {
          return '<label class="filtre-option">' +
            '<input type="checkbox" data-action="aller-change" data-lien="' +
            fmt.esc(lienAvec(params, 'marque', c.marque === m ? null : m)) + '"' + (c.marque === m ? ' checked' : '') + '>' +
            '<span>' + fmt.esc(m) + '</span><span class="filtre-option-total">' + marques[m] + '</span></label>';
        }).join('') + '</div>';
    }

    /* Note */
    html += '<div class="filtres-groupe"><h3 class="filtres-titre">Note client</h3><div class="puces">' +
      [4.5, 4, 3.5].map(function (n) {
        return '<button class="puce' + (String(c.noteMin) === String(n) ? ' est-choisie' : '') + '" data-action="aller" ' +
          'data-lien="' + fmt.esc(lienAvec(params, 'note', String(c.noteMin) === String(n) ? null : n)) + '">' +
          '★ ' + n + ' et +</button>';
      }).join('') + '</div></div>';

    /* Divers */
    html += '<div class="filtres-groupe"><h3 class="filtres-titre">Affiner</h3>' +
      '<label class="filtre-option"><input type="checkbox" data-action="aller-change" data-lien="' +
      fmt.esc(lienAvec(params, 'promo', c.promo ? null : '1')) + '"' + (c.promo ? ' checked' : '') + '>' +
      '<span>🔥 En promotion</span></label>' +
      '<label class="filtre-option"><input type="checkbox" data-action="aller-change" data-lien="' +
      fmt.esc(lienAvec(params, 'nouveau', c.nouveau ? null : '1')) + '"' + (c.nouveau ? ' checked' : '') + '>' +
      '<span>✨ Nouveautés</span></label>' +
      '<label class="filtre-option"><input type="checkbox" data-action="aller-change" data-lien="' +
      fmt.esc(lienAvec(params, 'stock', c.enStock ? null : '1')) + '"' + (c.enStock ? ' checked' : '') + '>' +
      '<span>📦 En stock uniquement</span></label>' +
      '</div>';

    return html;
  }

  function boutonPlus(total) {
    if (total <= PAR_PAGE) return '';
    return '<div class="texte-centre" style="margin-top:20px">' +
      '<button class="btn btn--contour btn--lg" id="btn-plus">Afficher plus d\'articles</button>' +
      '<p class="texte-faible" style="margin-top:8px" id="compteur-affiches">' +
      Math.min(PAR_PAGE, total) + ' sur ' + total + ' articles</p></div>';
  }

  /* ---------- Branchements ---------- */
  function brancher(params, c, resultats, vue) {
    /* Tri */
    var selectTri = document.getElementById('select-tri');
    if (selectTri) {
      selectTri.addEventListener('change', function () {
        location.hash = lienAvec(params, 'tri', selectTri.value);
      });
    }

    /* Rayon (boutons radio) */
    document.querySelectorAll('input[name="f-rayon"]').forEach(function (radio) {
      radio.addEventListener('change', function () {
        var p = Object.assign({}, params);
        delete p.cat;          // changer de rayon annule la sous-catégorie
        location.hash = lienAvec(p, 'rayon', radio.value || null);
      });
    });

    /* Prix : paliers et saisie libre */
    document.addEventListener('click', gestionnairePrix);
    function gestionnairePrix(e) {
      var btn = e.target.closest('[data-action="filtre-prix"]');
      if (btn) {
        var p = Object.assign({}, params);
        if (btn.dataset.min) p.prixMin = btn.dataset.min; else delete p.prixMin;
        if (btn.dataset.max) p.prixMax = btn.dataset.max; else delete p.prixMax;
        location.hash = lienAvec(p, 'x', null);
        return;
      }
      var libre = e.target.closest('[data-action="filtre-prix-libre"]');
      if (libre) {
        var min = document.getElementById('f-prix-min');
        var max = document.getElementById('f-prix-max');
        var p2 = Object.assign({}, params);
        if (min && min.value) p2.prixMin = min.value; else delete p2.prixMin;
        if (max && max.value) p2.prixMax = max.value; else delete p2.prixMax;
        location.hash = lienAvec(p2, 'x', null);
      }
    }

    /* Liens portés par des boutons (puces, cases à cocher) */
    document.addEventListener('click', gestionnaireAller);
    function gestionnaireAller(e) {
      var el = e.target.closest('[data-action="aller"]');
      if (el && el.dataset.lien) {
        e.preventDefault();
        location.hash = el.dataset.lien;
      }
    }

    document.addEventListener('change', gestionnaireAllerChange);
    function gestionnaireAllerChange(e) {
      var el = e.target.closest('[data-action="aller-change"]');
      if (el && el.dataset.lien) location.hash = el.dataset.lien;
    }

    /* Filtres en tiroir sur mobile */
    document.addEventListener('click', gestionnaireFiltresMobile);
    function gestionnaireFiltresMobile(e) {
      if (!e.target.closest('[data-action="ouvrir-filtres"]')) return;
      e.preventDefault();
      var corps = document.querySelector('#tiroir-filtres .tiroir-corps');
      if (corps) {
        corps.innerHTML = panneauFiltres(params, c);
        // Les branchements ci-dessus étant délégués au document,
        // le contenu recopié dans le tiroir reste fonctionnel ;
        // seuls les boutons radio nommés doivent être réattachés.
        corps.querySelectorAll('input[name="f-rayon"]').forEach(function (radio) {
          radio.addEventListener('change', function () {
            var p = Object.assign({}, params);
            delete p.cat;
            location.hash = lienAvec(p, 'rayon', radio.value || null);
          });
        });
      }
      ui.ouvrirTiroir('tiroir-filtres');
    }

    /* Pagination progressive */
    var btnPlus = document.getElementById('btn-plus');
    if (btnPlus) {
      btnPlus.addEventListener('click', function () {
        affiches += PAR_PAGE;
        var zone = document.getElementById('zone-resultats');
        if (zone) zone.innerHTML = ui.grilleProduits(resultats.slice(0, affiches));
        var compteur = document.getElementById('compteur-affiches');
        if (compteur) compteur.textContent = Math.min(affiches, resultats.length) + ' sur ' + resultats.length + ' articles';
        if (affiches >= resultats.length) btnPlus.remove();
      });
    }

    /* Nettoyage des écouteurs posés sur document */
    vue.nettoyer = function () {
      document.removeEventListener('click', gestionnairePrix);
      document.removeEventListener('click', gestionnaireAller);
      document.removeEventListener('change', gestionnaireAllerChange);
      document.removeEventListener('click', gestionnaireFiltresMobile);
    };
  }
})();
