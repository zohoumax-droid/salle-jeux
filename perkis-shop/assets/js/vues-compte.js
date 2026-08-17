/* ============================================================
   Perkis Shop — Vues : favoris, mon compte, suivi de commande
   ============================================================ */

window.PERKIS = window.PERKIS || {};
PERKIS.vues = PERKIS.vues || {};

(function () {
  'use strict';

  var fmt = PERKIS.fmt;
  var ui = PERKIS.ui;
  var media = PERKIS.media;
  var S = window.PerkisStore;

  var LIBELLES_STATUT = {
    attente: 'En attente de confirmation',
    confirmee: 'Confirmée',
    expediee: 'En cours de livraison',
    livree: 'Livrée',
    annulee: 'Annulée'
  };

  /* =========================================================
     FAVORIS
     ========================================================= */
  PERKIS.vues.favoris = function () {
    var cfg = S.config();
    var liste = S.produitsFavoris();

    var html = '<div class="conteneur">' +
      ui.fil([{ nom: 'Accueil', lien: '#/' }, { nom: 'Mes favoris' }]) +
      '<h1 style="font-size:22px;margin-bottom:14px">Mes favoris ' +
      '<small class="texte-faible" style="font-weight:500">(' + liste.length + ')</small></h1>' +
      (liste.length
        ? ui.grilleProduits(liste)
        : ui.vide('♡', 'Aucun favori pour l\'instant',
            'Touchez le cœur sur un article pour le retrouver ici, même après avoir fermé le site.',
            '<a class="btn btn--principal" href="#/boutique">Parcourir la boutique</a>')) +
      '</div>';

    return { titre: 'Mes favoris — ' + cfg.nom, html: html };
  };

  /* =========================================================
     MON COMPTE / MES COMMANDES
     ========================================================= */
  PERKIS.vues.compte = function () {
    var cfg = S.config();
    var commandes = S.commandes();
    var client = S.client();

    var html = '<div class="conteneur">' +
      ui.fil([{ nom: 'Accueil', lien: '#/' }, { nom: 'Mon espace' }]) +
      '<h1 style="font-size:22px;margin-bottom:4px">Mon espace</h1>' +
      '<p class="texte-doux" style="margin-bottom:18px">' +
      'Vos commandes et vos informations sont enregistrées sur cet appareil.</p>';

    /* Résumé chiffré */
    if (commandes.length) {
      var totalDepense = commandes.reduce(function (t, c) { return t + c.total; }, 0);
      var enCours = commandes.filter(function (c) {
        return c.statut !== 'livree' && c.statut !== 'annulee';
      }).length;

      html += '<div class="atouts" style="margin-bottom:18px">' +
        stat('🧾', commandes.length, 'commande' + (commandes.length > 1 ? 's' : '')) +
        stat('🚚', enCours, 'en cours') +
        stat('💰', fmt.prix(totalDepense), 'au total') +
        stat('♥', S.favoris().length, 'favoris') +
        '</div>';
    }

    /* Coordonnées enregistrées */
    if (client.nom) {
      html += '<div class="bloc-formulaire">' +
        '<h2 class="bloc-titre">👤 Mes informations</h2>' +
        '<div class="produit-infos">' +
        infoSimple('Nom', client.nom) +
        infoSimple('Téléphone', client.telephone) +
        (client.ville ? infoSimple('Ville', client.ville + (client.quartier ? ', ' + client.quartier : '')) : '') +
        (client.repere ? infoSimple('Point de repère', client.repere) : '') +
        '</div>' +
        '<p class="texte-faible" style="margin-top:10px">Ces informations sont pré-remplies à votre prochaine commande.</p>' +
        '</div>';
    }

    /* Commandes */
    html += '<h2 class="section-titre" style="margin:20px 0 12px">🧾 Mes commandes</h2>';

    if (!commandes.length) {
      html += ui.vide('📦', 'Aucune commande pour le moment',
        'Vos commandes passées depuis cet appareil apparaîtront ici avec leur suivi.',
        '<a class="btn btn--principal" href="#/boutique">Commencer mes achats</a>');
    } else {
      html += commandes.map(carteCommande).join('');
    }

    html += '</div>';
    return { titre: 'Mon espace — ' + cfg.nom, html: html };
  };

  function stat(icone, valeur, libelle) {
    return '<div class="atout"><div class="atout-icone">' + icone + '</div>' +
      '<div><div class="atout-titre">' + fmt.esc(String(valeur)) + '</div>' +
      '<div class="atout-detail">' + fmt.esc(libelle) + '</div></div></div>';
  }

  function infoSimple(titre, texte) {
    return '<div class="produit-info"><div><b>' + fmt.esc(titre) + '</b>' +
      '<span>' + fmt.esc(texte) + '</span></div></div>';
  }

  function carteCommande(c) {
    var nbArticles = c.articles.reduce(function (t, a) { return t + a.qte; }, 0);

    return '<div class="commande-carte">' +
      '<div class="commande-entete">' +
      '<div>' +
      '<div class="commande-ref">' + fmt.esc(c.reference) + '</div>' +
      '<div class="texte-faible">' + fmt.dateHeure(c.date) + '</div>' +
      '</div>' +
      '<span class="statut statut--' + fmt.esc(c.statut) + '">' +
      fmt.esc(LIBELLES_STATUT[c.statut] || c.statut) + '</span>' +
      '</div>' +

      '<div class="commande-articles">' +
      c.articles.slice(0, 8).map(function (a) {
        var p = S.produit(a.id);
        var src = p ? media.visuel(p) : media.versDataUri(media.svgProduit({ nom: a.nom, emoji: a.emoji, rayon: a.rayon, marque: a.marque }));
        return '<img class="commande-vignette" src="' + fmt.esc(src) + '" alt="' + fmt.esc(a.nom) + '" loading="lazy" title="' + fmt.esc(a.nom) + '">';
      }).join('') +
      (c.articles.length > 8 ? '<span class="texte-faible" style="align-self:center">+' + (c.articles.length - 8) + '</span>' : '') +
      '</div>' +

      '<div class="rangee texte-faible" style="gap:14px">' +
      '<span>' + nbArticles + ' article' + (nbArticles > 1 ? 's' : '') + '</span>' +
      '<span>' + fmt.esc(c.paiement.nom) + '</span>' +
      '<span class="gras pousse" style="color:var(--texte);font-size:14px">' + fmt.prix(c.total) + '</span>' +
      '</div>' +

      '<div class="rangee" style="margin-top:11px">' +
      '<a class="btn btn--contour btn--sm" href="#/commande-suivi/' + fmt.esc(c.reference) + '">Voir le détail</a>' +
      '<a class="btn btn--whatsapp btn--sm" href="' +
      fmt.esc(ui.lienWhatsApp('Bonjour, je souhaite avoir des nouvelles de ma commande ' + c.reference + '.')) +
      '" target="_blank" rel="noopener">💬 Nous écrire</a>' +
      (c.statut === 'attente'
        ? '<button class="btn btn--fantome btn--sm pousse" style="color:var(--danger)" ' +
          'data-action="annuler-commande" data-ref="' + fmt.esc(c.reference) + '">Annuler</button>'
        : '') +
      '</div>' +
      '</div>';
  }

  /* =========================================================
     SUIVI D'UNE COMMANDE
     ========================================================= */
  PERKIS.vues.suiviCommande = function (params) {
    var cfg = S.config();
    var c = S.commande(params.reference);

    if (!c) {
      return {
        titre: 'Suivi de commande — ' + cfg.nom,
        html: '<div class="conteneur">' +
          ui.vide('🔎', 'Commande introuvable',
            'Cette référence n\'existe pas sur cet appareil. Contactez-nous par WhatsApp avec votre numéro de commande.',
            '<a class="btn btn--principal" href="#/compte">Mes commandes</a>') +
          '</div>'
      };
    }

    var etapes = [
      { cle: 'attente', nom: 'Commande reçue', icone: '📝' },
      { cle: 'confirmee', nom: 'Confirmée', icone: '✅' },
      { cle: 'expediee', nom: 'En livraison', icone: '🚚' },
      { cle: 'livree', nom: 'Livrée', icone: '🏠' }
    ];
    var indexActuel = etapes.findIndex(function (e) { return e.cle === c.statut; });

    var html = '<div class="conteneur" style="max-width:820px">' +
      ui.fil([{ nom: 'Accueil', lien: '#/' }, { nom: 'Mon espace', lien: '#/compte' }, { nom: c.reference }]) +

      '<div class="rangee" style="margin-bottom:14px">' +
      '<h1 style="font-size:21px">Commande ' + fmt.esc(c.reference) + '</h1>' +
      '<span class="statut statut--' + fmt.esc(c.statut) + ' pousse">' +
      fmt.esc(LIBELLES_STATUT[c.statut] || c.statut) + '</span>' +
      '</div>' +

      /* Progression */
      (c.statut !== 'annulee'
        ? '<div class="bloc-formulaire"><h2 class="bloc-titre">📍 Suivi</h2>' +
          '<div class="etapes">' +
          etapes.map(function (e, i) {
            var classe = i < indexActuel ? ' est-faite' : (i === indexActuel ? ' est-active' : '');
            return (i > 0 ? '<div class="etape-trait"></div>' : '') +
              '<div class="etape' + classe + '">' +
              '<span class="etape-num">' + (i < indexActuel ? '✓' : e.icone) + '</span>' +
              '<span class="etape-nom">' + fmt.esc(e.nom) + '</span></div>';
          }).join('') +
          '</div>' +
          (c.statut === 'attente'
            ? '<p class="texte-faible" style="margin-top:10px">Envoyez-nous le récapitulatif sur WhatsApp ' +
              'pour accélérer la confirmation.</p>'
            : '') +
          '</div>'
        : '<div class="bloc-formulaire"><p>Cette commande a été annulée.</p></div>') +

      /* Articles */
      '<div class="bloc-formulaire">' +
      '<h2 class="bloc-titre">🛍️ Articles</h2>' +
      c.articles.map(function (a) {
        var p = S.produit(a.id);
        var src = p ? media.visuel(p) : media.versDataUri(media.svgProduit({ nom: a.nom, emoji: a.emoji, rayon: a.rayon, marque: a.marque }));
        return '<div class="ligne-panier">' +
          (p ? '<a href="#/produit/' + fmt.esc(p.id) + '">' : '<span>') +
          '<img class="ligne-panier-image" src="' + fmt.esc(src) + '" alt="' + fmt.esc(a.nom) + '" loading="lazy">' +
          (p ? '</a>' : '</span>') +
          '<div class="ligne-panier-corps">' +
          '<div class="ligne-panier-nom">' + fmt.esc(a.nom) + '</div>' +
          '<div class="ligne-panier-variante">' +
          [a.taille ? 'Taille ' + fmt.esc(a.taille) : '', a.couleur ? fmt.esc(a.couleur) : '', 'Quantité ' + a.qte]
            .filter(Boolean).join(' • ') + '</div>' +
          '<div class="ligne-panier-bas"><span></span>' +
          '<span class="ligne-panier-prix">' + fmt.prix(a.prix * a.qte) + '</span></div>' +
          '</div></div>';
      }).join('') +
      '<div class="recap-ligne" style="margin-top:10px"><span>Sous-total</span><b>' + fmt.prix(c.sousTotal) + '</b></div>' +
      '<div class="recap-ligne"><span>Livraison</span><b>' +
      (c.livraison === 0 ? 'Offerte' : fmt.prix(c.livraison)) + '</b></div>' +
      '<div class="recap-total"><span>Total</span><span>' + fmt.prix(c.total) + '</span></div>' +
      '</div>' +

      /* Livraison et paiement */
      '<div class="bloc-formulaire">' +
      '<h2 class="bloc-titre">🚚 Livraison et paiement</h2>' +
      '<div class="produit-infos">' +
      infoSimple('Destinataire', c.client.nom + ' — ' + c.client.telephone) +
      infoSimple('Adresse', c.client.ville + (c.client.quartier ? ', ' + c.client.quartier : '') + ' — ' + c.client.repere) +
      infoSimple('Moyen de paiement', c.paiement.nom + ' (' + c.paiement.statut + ')') +
      (c.client.note ? infoSimple('Note', c.client.note) : '') +
      '</div></div>' +

      '<div class="rangee">' +
      '<a class="btn btn--whatsapp" href="' +
      fmt.esc(ui.lienWhatsApp(PERKIS.messageCommandeWhatsApp(c, cfg))) + '" target="_blank" rel="noopener">' +
      '💬 Renvoyer sur WhatsApp</a>' +
      '<a class="btn btn--contour" href="#/compte">← Mes commandes</a>' +
      '<button class="btn btn--fantome pousse" onclick="window.print()">🖨️ Imprimer</button>' +
      '</div>' +

      '</div>';

    return { titre: 'Commande ' + c.reference + ' — ' + cfg.nom, html: html };
  };

  /* Annulation depuis la liste des commandes. */
  document.addEventListener('click', function (e) {
    var btn = e.target.closest('[data-action="annuler-commande"]');
    if (!btn) return;
    e.preventDefault();
    if (!confirm('Annuler la commande ' + btn.dataset.ref + ' ?')) return;
    S.majStatutCommande(btn.dataset.ref, 'annulee');
    ui.notif('Commande annulée. Prévenez-nous par WhatsApp si elle était déjà confirmée.', 'succes');
    if (PERKIS.routeur) PERKIS.routeur.rafraichir();
  });
})();
