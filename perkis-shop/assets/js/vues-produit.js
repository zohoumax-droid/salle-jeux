/* ============================================================
   Perkis Shop — Vue : fiche produit
   ============================================================ */

window.PERKIS = window.PERKIS || {};
PERKIS.vues = PERKIS.vues || {};

(function () {
  'use strict';

  var fmt = PERKIS.fmt;
  var ui = PERKIS.ui;
  var media = PERKIS.media;
  var S = window.PerkisStore;

  /* Prénoms utilisés pour les avis de démonstration. */
  var PRENOMS = [
    'Mariam', 'Koffi', 'Adjoa', 'Rachidath', 'Yannick', 'Bénédicte', 'Sègla', 'Nadège',
    'Ismaël', 'Chantal', 'Roland', 'Fatima', 'Éric', 'Sylvie', 'Abdoul', 'Perpétue',
    'Gaston', 'Léonie', 'Serge', 'Bertine'
  ];

  var COMMENTAIRES = [
    'Très bonne qualité, conforme à la description. Livraison rapide sur Cotonou.',
    'J\'ai reçu ma commande en une journée. Je recommande vivement.',
    'Le produit correspond bien aux photos. Merci pour le sérieux.',
    'Bon rapport qualité-prix. Le livreur a appelé avant de passer.',
    'Article conforme, emballage soigné. Je commanderai encore.',
    'Satisfaite de mon achat. Le paiement Mobile Money a été simple.',
    'Livraison à Calavi sans souci. Produit solide.',
    'Bien reçu, la taille correspond. Service client réactif sur WhatsApp.',
    'Bonne finition, je ne m\'attendais pas à mieux pour ce prix.',
    'Commande arrivée à Parakou en 3 jours, tout est en ordre.'
  ];

  /* Avis reproductibles : même produit → mêmes avis. */
  function genererAvis(p) {
    var n = Math.min(6, 2 + (fmt.hash(p.id) % 5));
    var out = [];
    for (var i = 0; i < n; i++) {
      var h = fmt.hash(p.id + 'avis' + i);
      out.push({
        auteur: PRENOMS[h % PRENOMS.length],
        note: Math.min(5, Math.max(3, Math.round(p.note) + ((h % 3) - 1))),
        texte: COMMENTAIRES[h % COMMENTAIRES.length],
        date: new Date(Date.now() - (h % 90) * 86400000).toISOString()
      });
    }
    return out;
  }

  PERKIS.vues.produit = function (params) {
    var p = S.produit(params.id);
    if (!p) return PERKIS.vues.introuvable();

    var cfg = S.config();
    S.noterVue(p.id);

    var rayon = S.rayon(p.rayon);
    var similaires = S.similaires(p, 10);
    var avis = genererAvis(p);
    var nbVues = media.nbVisuels(p);
    var rupture = p.stock <= 0;
    var pourcent = fmt.remise(p.prix, p.prixBarre);

    /* Sélection courante, mémorisée dans la vue. */
    var choix = {
      taille: (p.tailles && p.tailles.length) ? '' : null,
      couleur: (p.couleurs && p.couleurs.length) ? '' : null,
      qte: 1
    };

    var ariane = [
      { nom: 'Accueil', lien: '#/' },
      { nom: rayon ? rayon.nom : 'Boutique', lien: '#/boutique?rayon=' + p.rayon },
      { nom: p.sousCategorieNom, lien: '#/boutique?rayon=' + p.rayon + '&cat=' + p.sousCategorie },
      { nom: fmt.tronquer(p.nom, 34) }
    ];

    var html = '<div class="conteneur">' + ui.fil(ariane) +
      '<div class="produit-agencement">' +

      /* ---- Galerie ---- */
      '<div>' +
      '<img class="galerie-principale" id="galerie-principale" src="' + fmt.esc(media.visuel(p, 0)) + '" ' +
      'alt="' + fmt.esc(p.nom) + '" width="600" height="600">' +
      '<div class="galerie-vignettes">' +
      Array.from({ length: nbVues }, function (_, i) {
        return '<img class="galerie-vignette' + (i === 0 ? ' est-active' : '') + '" ' +
          'src="' + fmt.esc(media.visuel(p, i)) + '" alt="Vue ' + (i + 1) + '" ' +
          'data-vue="' + i + '" loading="lazy">';
      }).join('') +
      '</div>' +
      '</div>' +

      /* ---- Informations et achat ---- */
      '<div>' +
      '<div class="carte-marque" style="font-size:12px">' + fmt.esc(p.marque) + '</div>' +
      '<h1 class="produit-titre">' + fmt.esc(p.nom) + '</h1>' +

      '<div class="produit-meta">' +
      ui.etoilesHTML(p.note) +
      '<span>' + p.note + '/5 · ' + p.avis + ' avis</span>' +
      '<span>·</span>' +
      '<span>' + p.ventes + ' vendus</span>' +
      '</div>' +

      '<div class="produit-prix-bloc">' +
      '<div class="produit-prix-ligne">' +
      '<span class="produit-prix">' + fmt.prix(p.prix) + '</span>' +
      (p.prixBarre > p.prix ? '<span class="produit-prix-barre">' + fmt.prix(p.prixBarre) + '</span>' : '') +
      (pourcent > 0 ? '<span class="badge badge--promo">-' + pourcent + '%</span>' : '') +
      '</div>' +
      (pourcent > 0 ? '<div class="produit-economie">Vous économisez ' + fmt.prix(p.prixBarre - p.prix) + '</div>' : '') +
      '<div class="texte-faible" style="margin-top:6px">' +
      (rupture ? '❌ Article momentanément indisponible' :
        (p.stock <= cfg.commande.stockFaible ? '⚠️ Plus que ' + p.stock + ' en stock' : '✅ En stock (' + p.stock + ' disponibles)')) +
      '</div>' +
      '</div>' +

      /* Variantes */
      (p.tailles && p.tailles.length ? blocVariantes('Taille', 'taille', p.tailles) : '') +
      (p.couleurs && p.couleurs.length ? blocVariantes('Couleur', 'couleur', p.couleurs) : '') +

      /* Quantité */
      '<div class="qte-bloc">' +
      '<span style="font-size:13px;font-weight:700">Quantité</span>' +
      '<div class="qte-controle">' +
      '<button class="qte-btn" id="qte-moins" aria-label="Diminuer">−</button>' +
      '<span class="qte-valeur" id="qte-valeur">1</span>' +
      '<button class="qte-btn" id="qte-plus" aria-label="Augmenter">+</button>' +
      '</div>' +
      '<span class="texte-faible" id="qte-total">' + fmt.prix(p.prix) + '</span>' +
      '</div>' +

      /* Actions */
      '<div class="produit-actions">' +
      '<button class="btn btn--principal btn--lg btn--bloc" id="btn-ajouter"' + (rupture ? ' disabled' : '') + '>' +
      '🛒 Ajouter au panier</button>' +
      '<button class="btn btn--accent btn--bloc" id="btn-acheter"' + (rupture ? ' disabled' : '') + '>⚡ Acheter maintenant</button>' +
      '<a class="btn btn--whatsapp btn--bloc" id="btn-whatsapp" href="#" target="_blank" rel="noopener">💬 Demander sur WhatsApp</a>' +
      '</div>' +

      '<button class="btn btn--contour btn--bloc" data-action="favori" data-id="' + fmt.esc(p.id) + '" style="margin-bottom:18px">' +
      (S.estFavori(p.id) ? '♥ Retirer des favoris' : '♡ Ajouter aux favoris') + '</button>' +

      /* Réassurance */
      '<div class="produit-infos">' +
      infoLigne('🚚', 'Livraison', cfg.livraison.zones[0].nom + ' : ' + fmt.prix(cfg.livraison.zones[0].frais) +
        ' · ' + cfg.livraison.zones[0].delai + (cfg.livraison.zones[0].seuilGratuit != null ?
          ' · offerte dès ' + fmt.prix(cfg.livraison.zones[0].seuilGratuit) : '')) +
      infoLigne('📱', 'Paiement', 'Mobile Money (MTN, Moov, Celtiis), en ligne ou à la livraison') +
      infoLigne('🔄', 'Échange', 'Possible sous ' + cfg.commande.delaiRetour + ' jours après réception') +
      '</div>' +

      '</div></div>';

    /* ---- Onglets ---- */
    html += '<section class="section">' +
      '<div class="onglets" role="tablist">' +
      '<button class="onglet est-actif" data-onglet="description" role="tab">Description</button>' +
      '<button class="onglet" data-onglet="details" role="tab">Caractéristiques</button>' +
      '<button class="onglet" data-onglet="avis" role="tab">Avis (' + p.avis + ')</button>' +
      '<button class="onglet" data-onglet="livraison" role="tab">Livraison</button>' +
      '</div>' +
      '<div id="onglet-contenu">' + contenuOnglet('description', p, avis, cfg) + '</div>' +
      '</section>';

    html += ui.sectionProduits('Vous aimerez aussi', similaires, '#/boutique?rayon=' + p.rayon);
    html += '</div>';

    var vue = {
      titre: p.nom + ' — ' + fmt.prix(p.prix) + ' — ' + cfg.nom,
      html: html
    };

    vue.apres = function () { brancher(p, choix, avis, cfg); };
    return vue;
  };

  function blocVariantes(titre, cle, valeurs) {
    return '<div class="produit-variantes">' +
      '<div class="produit-variante-titre">' + titre + ' <span id="choix-' + cle + '">— à choisir</span></div>' +
      '<div class="puces" data-variante="' + cle + '">' +
      valeurs.map(function (v) {
        return '<button class="puce" data-valeur="' + fmt.esc(v) + '">' + fmt.esc(v) + '</button>';
      }).join('') +
      '</div></div>';
  }

  function infoLigne(icone, titre, texte) {
    return '<div class="produit-info"><span class="produit-info-icone">' + icone + '</span>' +
      '<div><b>' + fmt.esc(titre) + '</b><span>' + fmt.esc(texte) + '</span></div></div>';
  }

  function contenuOnglet(onglet, p, avis, cfg) {
    switch (onglet) {
      case 'details':
        return '<ul class="liste-details">' +
          (p.details || []).map(function (d) { return '<li>' + fmt.esc(d) + '</li>'; }).join('') +
          '</ul>' +
          '<div class="produit-infos" style="margin-top:14px">' +
          infoLigne('🏷️', 'Référence', p.id) +
          infoLigne('🏭', 'Marque', p.marque) +
          infoLigne('📚', 'Rayon', p.rayonNom + ' › ' + p.sousCategorieNom) +
          ((p.tags || []).length ? infoLigne('🔖', 'Mots-clés', p.tags.join(', ')) : '') +
          '</div>';

      case 'avis': {
        var repartition = [5, 4, 3, 2, 1].map(function (n) {
          var c = avis.filter(function (a) { return a.note === n; }).length;
          return { note: n, total: c, pct: avis.length ? (c / avis.length) * 100 : 0 };
        });

        return '<div class="avis-resume">' +
          '<div class="texte-centre">' +
          '<div class="avis-note-globale">' + p.note + '</div>' +
          ui.etoilesHTML(p.note) +
          '<div class="texte-faible">' + p.avis + ' avis</div>' +
          '</div>' +
          '<div style="flex:1;min-width:180px">' +
          repartition.map(function (r) {
            return '<div class="avis-barre"><span>' + r.note + '★</span>' +
              '<span class="avis-barre-piste"><span class="avis-barre-remplie" style="width:' + r.pct + '%"></span></span>' +
              '<span class="texte-faible">' + r.total + '</span></div>';
          }).join('') +
          '</div></div>' +
          avis.map(function (a) {
            return '<div class="avis-item">' +
              '<div class="rangee" style="gap:8px">' +
              '<span class="avis-auteur">' + fmt.esc(a.auteur) + '</span>' +
              ui.etoilesHTML(a.note) +
              '<span class="avis-date pousse">' + fmt.depuis(a.date) + '</span>' +
              '</div>' +
              '<p style="margin-top:5px;font-size:13.5px" class="texte-doux">' + fmt.esc(a.texte) + '</p>' +
              '</div>';
          }).join('');
      }

      case 'livraison':
        return '<div class="pile">' +
          cfg.livraison.zones.map(function (z) {
            return '<div class="option-carte">' +
              '<span class="option-carte-icone">📍</span>' +
              '<span class="option-carte-corps">' +
              '<span class="option-carte-titre">' + fmt.esc(z.nom) + '</span>' +
              '<span class="option-carte-detail">' + fmt.esc(z.delai) + '</span></span>' +
              '<span class="option-carte-prix">' + fmt.prix(z.frais) + '</span>' +
              '</div>';
          }).join('') +
          '</div>';

      default:
        return '<p class="texte-doux" style="font-size:14.5px;max-width:70ch">' + fmt.esc(p.description) + '</p>' +
          '<ul class="liste-details" style="margin-top:14px">' +
          (p.details || []).slice(0, 3).map(function (d) { return '<li>' + fmt.esc(d) + '</li>'; }).join('') +
          '</ul>';
    }
  }

  /* ---------- Branchements de la fiche ---------- */
  function brancher(p, choix, avis, cfg) {
    /* Galerie */
    document.querySelectorAll('.galerie-vignette').forEach(function (vignette) {
      vignette.addEventListener('click', function () {
        var principale = document.getElementById('galerie-principale');
        if (principale) principale.src = vignette.src;
        document.querySelectorAll('.galerie-vignette').forEach(function (v) { v.classList.remove('est-active'); });
        vignette.classList.add('est-active');
      });
    });

    /* Variantes */
    document.querySelectorAll('[data-variante]').forEach(function (groupe) {
      var cle = groupe.dataset.variante;
      groupe.addEventListener('click', function (e) {
        var btn = e.target.closest('.puce');
        if (!btn) return;
        groupe.querySelectorAll('.puce').forEach(function (b) { b.classList.remove('est-choisie'); });
        btn.classList.add('est-choisie');
        choix[cle] = btn.dataset.valeur;
        var libelle = document.getElementById('choix-' + cle);
        if (libelle) libelle.textContent = '· ' + btn.dataset.valeur;
        majLienWhatsApp(p, choix, cfg);
      });
    });

    /* Quantité */
    function majQte(delta) {
      choix.qte = fmt.clamp(choix.qte + delta, 1, Math.max(1, p.stock));
      var valeur = document.getElementById('qte-valeur');
      var total = document.getElementById('qte-total');
      if (valeur) valeur.textContent = choix.qte;
      if (total) total.textContent = fmt.prix(p.prix * choix.qte);
      majLienWhatsApp(p, choix, cfg);
    }

    var moins = document.getElementById('qte-moins');
    var plus = document.getElementById('qte-plus');
    if (moins) moins.addEventListener('click', function () { majQte(-1); });
    if (plus) plus.addEventListener('click', function () { majQte(1); });

    /* Ajout au panier — refuse tant qu'une variante requise manque. */
    function verifierChoix() {
      if (choix.taille === '') {
        ui.notif('Choisissez d\'abord une taille.', 'erreur');
        return false;
      }
      if (choix.couleur === '') {
        ui.notif('Choisissez d\'abord une couleur.', 'erreur');
        return false;
      }
      return true;
    }

    var btnAjouter = document.getElementById('btn-ajouter');
    if (btnAjouter) {
      btnAjouter.addEventListener('click', function () {
        if (!verifierChoix()) return;
        var res = S.ajouterAuPanier(p.id, {
          qte: choix.qte, taille: choix.taille || '', couleur: choix.couleur || ''
        });
        ui.notif(res.message, res.ok ? 'succes' : 'erreur',
          res.ok ? { libelle: 'Voir le panier', lien: '#/panier' } : null);
      });
    }

    var btnAcheter = document.getElementById('btn-acheter');
    if (btnAcheter) {
      btnAcheter.addEventListener('click', function () {
        if (!verifierChoix()) return;
        var res = S.ajouterAuPanier(p.id, {
          qte: choix.qte, taille: choix.taille || '', couleur: choix.couleur || ''
        });
        if (res.ok) location.hash = '#/commande';
        else ui.notif(res.message, 'erreur');
      });
    }

    majLienWhatsApp(p, choix, cfg);

    /* Onglets */
    document.querySelectorAll('.onglet').forEach(function (onglet) {
      onglet.addEventListener('click', function () {
        document.querySelectorAll('.onglet').forEach(function (o) { o.classList.remove('est-actif'); });
        onglet.classList.add('est-actif');
        var zone = document.getElementById('onglet-contenu');
        if (zone) zone.innerHTML = contenuOnglet(onglet.dataset.onglet, p, avis, cfg);
      });
    });
  }

  function majLienWhatsApp(p, choix, cfg) {
    var lien = document.getElementById('btn-whatsapp');
    if (!lien) return;
    var details = [];
    if (choix.taille) details.push('taille ' + choix.taille);
    if (choix.couleur) details.push('couleur ' + choix.couleur);

    var message = 'Bonjour ' + cfg.nom + ', je suis intéressé(e) par cet article :\n\n' +
      '• ' + p.nom + '\n' +
      '• Prix : ' + fmt.prix(p.prix) + '\n' +
      (details.length ? '• Options : ' + details.join(', ') + '\n' : '') +
      '• Quantité : ' + choix.qte + '\n' +
      '• Référence : ' + p.id + '\n\n' +
      'Est-il disponible ?';

    lien.href = ui.lienWhatsApp(message);
  }
})();
