/* ============================================================
   Perkis Shop — Vues : panier, commande, confirmation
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
     PANIER
     ========================================================= */
  PERKIS.vues.panier = function () {
    var cfg = S.config();
    var t = S.totaux();

    if (!t.lignes.length) {
      return {
        titre: 'Mon panier — ' + cfg.nom,
        html: '<div class="conteneur">' +
          ui.fil([{ nom: 'Accueil', lien: '#/' }, { nom: 'Panier' }]) +
          ui.vide('🛒', 'Votre panier est vide',
            'Ajoutez des articles depuis nos rayons, ils vous attendront ici.',
            '<a class="btn btn--principal btn--lg" href="#/boutique">Découvrir la boutique</a>') +
          ui.sectionProduits('🔥 Les plus vendus', S.filtrer({ tri: 'populaire' }).slice(0, 10), '#/boutique') +
          '</div>'
      };
    }

    var html = '<div class="conteneur">' +
      ui.fil([{ nom: 'Accueil', lien: '#/' }, { nom: 'Panier' }]) +
      '<h1 style="font-size:22px;margin-bottom:14px">Mon panier ' +
      '<small class="texte-faible" style="font-weight:500">(' + t.articles + ' article' + (t.articles > 1 ? 's' : '') + ')</small></h1>' +
      '<div class="tunnel">' +

      '<div>' + ui.jaugeLivraison(t.sousTotal) +
      '<div class="bloc-formulaire">' +
      t.lignes.map(ligneDetaillee).join('') +
      '<div class="rangee" style="margin-top:14px">' +
      '<a class="btn btn--fantome btn--sm" href="#/boutique">← Continuer mes achats</a>' +
      '<button class="btn btn--fantome btn--sm pousse" data-action="vider-panier" style="color:var(--danger)">Vider le panier</button>' +
      '</div></div></div>' +

      '<div>' + recapitulatif(t) +
      '<a class="btn btn--principal btn--bloc btn--lg" href="#/commande" style="margin-top:12px">Passer la commande</a>' +
      '<a class="btn btn--whatsapp btn--bloc" href="' + fmt.esc(lienPanierWhatsApp(t, cfg)) + '" target="_blank" rel="noopener" style="margin-top:8px">' +
      '💬 Commander par WhatsApp</a>' +
      '<p class="texte-faible texte-centre" style="margin-top:10px">Paiement Mobile Money, en ligne ou à la livraison.</p>' +
      '</div>' +

      '</div>' +
      ui.sectionProduits('Complétez votre commande', S.produitsRecents(10).filter(function (p) {
        return !t.lignes.some(function (l) { return l.produit.id === p.id; });
      }), null) +
      '</div>';

    return { titre: 'Mon panier (' + t.articles + ') — ' + cfg.nom, html: html };
  };

  function ligneDetaillee(l) {
    return '<div class="ligne-panier">' +
      '<a href="#/produit/' + fmt.esc(l.produit.id) + '">' +
      '<img class="ligne-panier-image" src="' + fmt.esc(media.visuel(l.produit)) + '" alt="' + fmt.esc(l.produit.nom) + '" loading="lazy">' +
      '</a>' +
      '<div class="ligne-panier-corps">' +
      '<a class="ligne-panier-nom" href="#/produit/' + fmt.esc(l.produit.id) + '">' + fmt.esc(l.produit.nom) + '</a>' +
      '<div class="ligne-panier-variante">' +
      fmt.esc(l.produit.marque) +
      (l.taille ? ' • Taille ' + fmt.esc(l.taille) : '') +
      (l.couleur ? ' • ' + fmt.esc(l.couleur) : '') +
      '</div>' +
      '<div class="texte-faible" style="margin-top:2px">' + fmt.prix(l.produit.prix) + ' l\'unité</div>' +
      '<div class="ligne-panier-bas">' +
      '<div class="qte-mini">' +
      '<button data-action="qte-moins" data-cle="' + fmt.esc(l.cle) + '" aria-label="Diminuer">−</button>' +
      '<span>' + l.qte + '</span>' +
      '<button data-action="qte-plus" data-cle="' + fmt.esc(l.cle) + '" aria-label="Augmenter">+</button>' +
      '</div>' +
      '<span class="ligne-panier-prix">' + fmt.prix(l.sousTotal) + '</span>' +
      '</div></div>' +
      '<button class="icone-btn" data-action="retirer-ligne" data-cle="' + fmt.esc(l.cle) + '" ' +
      'aria-label="Retirer" style="align-self:flex-start;width:30px;height:30px;font-size:15px">🗑</button>' +
      '</div>';
  }

  function recapitulatif(t, avecLivraison) {
    return '<div class="recap">' +
      '<h2 class="bloc-titre">Récapitulatif</h2>' +
      '<div class="recap-ligne"><span>Sous-total</span><b>' + fmt.prix(t.sousTotal) + '</b></div>' +
      (avecLivraison
        ? '<div class="recap-ligne' + (t.livraisonOfferte ? ' recap-ligne--offert' : '') + '">' +
          '<span>Livraison' + (t.zoneLivraison ? ' — ' + fmt.esc(t.zoneLivraison.nom) : '') + '</span>' +
          '<b>' + (t.livraisonOfferte ? 'Offerte' : fmt.prix(t.livraison)) + '</b></div>'
        : '<div class="recap-ligne"><span>Livraison</span><b class="texte-faible">à l\'étape suivante</b></div>') +
      '<div class="recap-total"><span>Total</span><span>' + fmt.prix(avecLivraison ? t.total : t.sousTotal) + '</span></div>' +
      (t.economie > 0 ? '<div class="recap-economie">🎉 Vous économisez ' + fmt.prix(t.economie) + ' sur cette commande</div>' : '') +
      '</div>';
  }

  /* Message WhatsApp reprenant tout le panier. */
  function lienPanierWhatsApp(t, cfg) {
    var lignes = t.lignes.map(function (l) {
      return '• ' + l.produit.nom +
        (l.taille ? ' (taille ' + l.taille + ')' : '') +
        (l.couleur ? ' (' + l.couleur + ')' : '') +
        ' × ' + l.qte + ' = ' + fmt.prix(l.sousTotal);
    }).join('\n');

    var message = 'Bonjour ' + cfg.nom + ', je souhaite commander :\n\n' + lignes +
      '\n\nSous-total : ' + fmt.prix(t.sousTotal) +
      '\n\nMerci de me confirmer la disponibilité et les frais de livraison.';

    return ui.lienWhatsApp(message);
  }

  /* =========================================================
     TUNNEL DE COMMANDE
     ========================================================= */
  PERKIS.vues.commande = function () {
    var cfg = S.config();
    var client = S.client();
    var panier = S.totaux();

    if (!panier.lignes.length) {
      return {
        titre: 'Commande — ' + cfg.nom,
        html: '<div class="conteneur">' +
          ui.vide('🛒', 'Aucun article à commander',
            'Votre panier est vide : ajoutez des articles avant de passer commande.',
            '<a class="btn btn--principal" href="#/boutique">Voir la boutique</a>') +
          '</div>'
      };
    }

    var zoneChoisie = client.zone || cfg.livraison.zones[0].id;
    var t = S.totaux(zoneChoisie);

    var moyens = Object.keys(cfg.paiement)
      .map(function (k) { return Object.assign({ cle: k }, cfg.paiement[k]); })
      .filter(function (m) {
        if (!m.actif) return false;
        // Un agrégateur sans clé publique ne peut pas encaisser : on le masque.
        if ((m.cle === 'kkiapay' || m.cle === 'fedapay') && !m.clePublique) return false;
        return true;
      });

    var html = '<div class="conteneur">' +
      ui.fil([{ nom: 'Accueil', lien: '#/' }, { nom: 'Panier', lien: '#/panier' }, { nom: 'Commande' }]) +

      '<div class="etapes">' +
      '<div class="etape est-faite"><span class="etape-num">✓</span><span class="etape-nom">Panier</span></div>' +
      '<div class="etape-trait"></div>' +
      '<div class="etape est-active"><span class="etape-num">2</span><span class="etape-nom">Livraison et paiement</span></div>' +
      '<div class="etape-trait"></div>' +
      '<div class="etape"><span class="etape-num">3</span><span class="etape-nom">Confirmation</span></div>' +
      '</div>' +

      '<form id="form-commande" class="tunnel" novalidate>' +

      '<div>' +

      /* --- Coordonnées --- */
      '<div class="bloc-formulaire">' +
      '<h2 class="bloc-titre">👤 Vos coordonnées</h2>' +
      '<div class="champ-ligne champ-ligne--2">' +
      champ('nom', 'Nom et prénom', 'text', client.nom || '', true, 'Ex : Adjovi Mireille') +
      champ('telephone', 'Téléphone', 'tel', client.telephone || '', true, 'Ex : 01 97 00 00 00') +
      '</div>' +
      champ('whatsapp', 'Numéro WhatsApp (si différent)', 'tel', client.whatsapp || '', false, 'Pour le suivi de commande') +
      '</div>' +

      /* --- Livraison --- */
      '<div class="bloc-formulaire">' +
      '<h2 class="bloc-titre">🚚 Livraison</h2>' +
      '<div class="champ">' +
      '<label class="champ-label" for="zone">Zone de livraison <span class="requis">*</span></label>' +
      '<select class="champ-select" id="zone" name="zone">' +
      cfg.livraison.zones.map(function (z) {
        return '<option value="' + z.id + '"' + (z.id === zoneChoisie ? ' selected' : '') + '>' +
          fmt.esc(z.nom) + ' — ' + fmt.prix(z.frais) + ' · ' + fmt.esc(z.delai) + '</option>';
      }).join('') +
      '</select></div>' +
      '<div class="champ-ligne champ-ligne--2">' +
      champ('ville', 'Ville', 'text', client.ville || '', true, 'Ex : Cotonou') +
      champListe('quartier', 'Quartier', client.quartier || '', 'liste-quartiers', cfg.livraison.quartiers) +
      '</div>' +
      champ('repere', 'Point de repère', 'text', client.repere || '', true, 'Ex : derrière la pharmacie Sainte-Rita') +
      '<div class="champ">' +
      '<label class="champ-label" for="note">Note pour le livreur</label>' +
      '<textarea class="champ-zone" id="note" name="note" placeholder="Horaire de passage souhaité, étage, précisions…"></textarea>' +
      '</div>' +
      '</div>' +

      /* --- Paiement --- */
      '<div class="bloc-formulaire">' +
      '<h2 class="bloc-titre">💳 Moyen de paiement</h2>' +
      '<div class="pile" id="liste-paiements">' +
      moyens.map(function (m, i) {
        return '<button type="button" class="option-carte' + (i === 0 ? ' est-choisie' : '') + '" data-paiement="' + fmt.esc(m.cle) + '">' +
          '<span class="option-carte-icone">' + m.icone + '</span>' +
          '<span class="option-carte-corps">' +
          '<span class="option-carte-titre">' + fmt.esc(m.nom) + '</span>' +
          '<span class="option-carte-detail">' + fmt.esc(m.instructions) + '</span>' +
          '</span></button>';
      }).join('') +
      '</div>' +
      '<div id="paiement-details"></div>' +
      '</div>' +

      '</div>' +

      /* --- Colonne récapitulative --- */
      '<div>' +
      '<div id="zone-recap">' + recapCommande(t) + '</div>' +
      '<button type="submit" class="btn btn--principal btn--bloc btn--lg" style="margin-top:12px">' +
      'Valider ma commande</button>' +
      '<p class="texte-faible texte-centre" style="margin-top:10px">' +
      'En validant, votre commande nous est transmise. Aucun paiement n\'est prélevé automatiquement ' +
      'sauf si vous choisissez le paiement en ligne.</p>' +
      '</div>' +

      '</form></div>';

    var vue = { titre: 'Ma commande — ' + cfg.nom, html: html };
    vue.apres = function () { brancherCommande(cfg, moyens); };
    return vue;
  };

  function champ(id, libelle, type, valeur, requis, aide) {
    return '<div class="champ">' +
      '<label class="champ-label" for="' + id + '">' + fmt.esc(libelle) +
      (requis ? ' <span class="requis">*</span>' : '') + '</label>' +
      '<input class="champ-saisie" type="' + type + '" id="' + id + '" name="' + id + '" ' +
      'value="' + fmt.esc(valeur) + '"' + (requis ? ' required' : '') +
      (aide ? ' placeholder="' + fmt.esc(aide) + '"' : '') + '>' +
      '<div class="champ-erreur est-cache" data-erreur="' + id + '"></div>' +
      '</div>';
  }

  function champListe(id, libelle, valeur, listeId, options) {
    return '<div class="champ">' +
      '<label class="champ-label" for="' + id + '">' + fmt.esc(libelle) + '</label>' +
      '<input class="champ-saisie" type="text" id="' + id + '" name="' + id + '" list="' + listeId + '" value="' + fmt.esc(valeur) + '">' +
      '<datalist id="' + listeId + '">' +
      options.map(function (o) { return '<option value="' + fmt.esc(o) + '">'; }).join('') +
      '</datalist></div>';
  }

  function recapCommande(t) {
    return '<div class="recap">' +
      '<h2 class="bloc-titre">🧾 Votre commande</h2>' +
      t.lignes.map(function (l) {
        return '<div class="recap-ligne">' +
          '<span>' + fmt.esc(fmt.tronquer(l.produit.nom, 30)) + ' × ' + l.qte + '</span>' +
          '<b>' + fmt.prix(l.sousTotal) + '</b></div>';
      }).join('') +
      '<div style="height:8px"></div>' +
      '<div class="recap-ligne"><span>Sous-total</span><b>' + fmt.prix(t.sousTotal) + '</b></div>' +
      '<div class="recap-ligne' + (t.livraisonOfferte ? ' recap-ligne--offert' : '') + '">' +
      '<span>Livraison' + (t.zoneLivraison ? ' — ' + fmt.esc(t.zoneLivraison.nom) : '') + '</span>' +
      '<b>' + (t.livraisonOfferte ? 'Offerte 🎉' : fmt.prix(t.livraison)) + '</b></div>' +
      '<div class="recap-total"><span>Total à payer</span><span>' + fmt.prix(t.total) + '</span></div>' +
      (t.economie > 0 ? '<div class="recap-economie">Vous économisez ' + fmt.prix(t.economie) + '</div>' : '') +
      '</div>';
  }

  function brancherCommande(cfg, moyens) {
    var form = document.getElementById('form-commande');
    if (!form) return;

    var etat = { paiement: moyens.length ? moyens[0].cle : 'livraison' };

    /* Zone → recalcul des frais */
    var selectZone = document.getElementById('zone');
    function rafraichirRecap() {
      var zone = document.getElementById('zone-recap');
      if (zone) zone.innerHTML = recapCommande(S.totaux(selectZone.value));
    }
    if (selectZone) selectZone.addEventListener('change', rafraichirRecap);

    /* Choix du moyen de paiement */
    var liste = document.getElementById('liste-paiements');
    function afficherDetailsPaiement() {
      var zone = document.getElementById('paiement-details');
      if (!zone) return;
      var m = cfg.paiement[etat.paiement];
      if (!m) { zone.innerHTML = ''; return; }

      if (m.numero) {
        zone.innerHTML = '<div class="paiement-details">' +
          '<div>Envoyez le montant à ce numéro :</div>' +
          '<div class="paiement-numero">' + fmt.esc(fmt.telephoneLisible(m.numero)) + '</div>' +
          (m.titulaire ? '<div class="texte-faible">Titulaire : ' + fmt.esc(m.titulaire) + '</div>' : '') +
          '<div style="margin-top:6px">' + fmt.esc(m.instructions) + '</div>' +
          '</div>';
      } else if (etat.paiement === 'kkiapay' || etat.paiement === 'fedapay') {
        zone.innerHTML = '<div class="paiement-details">🔒 Vous serez redirigé vers la page de paiement sécurisée ' +
          'après validation de la commande.</div>';
      } else if (etat.paiement === 'livraison') {
        zone.innerHTML = '<div class="paiement-details">💵 Préparez l\'appoint : le livreur encaisse à la remise du colis.</div>';
      } else {
        zone.innerHTML = '<div class="paiement-details">' + fmt.esc(m.instructions) +
          '<div class="texte-faible" style="margin-top:6px">Le numéro de paiement vous sera communiqué ' +
          'par WhatsApp juste après validation.</div></div>';
      }
    }

    if (liste) {
      liste.addEventListener('click', function (e) {
        var carte = e.target.closest('[data-paiement]');
        if (!carte) return;
        liste.querySelectorAll('.option-carte').forEach(function (c) { c.classList.remove('est-choisie'); });
        carte.classList.add('est-choisie');
        etat.paiement = carte.dataset.paiement;
        afficherDetailsPaiement();
      });
    }
    afficherDetailsPaiement();

    /* Validation et soumission */
    form.addEventListener('submit', function (e) {
      e.preventDefault();

      var donnees = {
        nom: valeur('nom'),
        telephone: valeur('telephone'),
        whatsapp: valeur('whatsapp'),
        zone: valeur('zone'),
        ville: valeur('ville'),
        quartier: valeur('quartier'),
        repere: valeur('repere'),
        note: valeur('note')
      };

      var erreurs = validerFormulaire(donnees);
      afficherErreurs(erreurs);

      if (Object.keys(erreurs).length) {
        ui.notif('Merci de compléter les champs en rouge.', 'erreur');
        var premier = document.getElementById(Object.keys(erreurs)[0]);
        if (premier) { premier.focus(); premier.scrollIntoView({ block: 'center', behavior: 'smooth' }); }
        return;
      }

      S.majClient(donnees);

      var t = S.totaux(donnees.zone);
      var commande = {
        reference: fmt.reference(),
        date: new Date().toISOString(),
        statut: 'attente',
        client: donnees,
        paiement: {
          moyen: etat.paiement,
          nom: (cfg.paiement[etat.paiement] || {}).nom || etat.paiement,
          statut: 'en attente'
        },
        articles: t.lignes.map(function (l) {
          return {
            id: l.produit.id, nom: l.produit.nom, prix: l.produit.prix,
            qte: l.qte, taille: l.taille, couleur: l.couleur,
            emoji: l.produit.emoji, rayon: l.produit.rayon, marque: l.produit.marque
          };
        }),
        sousTotal: t.sousTotal,
        livraison: t.livraison,
        total: t.total,
        historique: [{ statut: 'attente', date: new Date().toISOString() }]
      };

      // Paiement en ligne : on laisse l'agrégateur confirmer avant d'enregistrer.
      if (etat.paiement === 'kkiapay' || etat.paiement === 'fedapay') {
        PERKIS.paiement.lancer(etat.paiement, commande, {
          succes: function (transaction) {
            commande.paiement.statut = 'payé';
            commande.paiement.transaction = transaction;
            commande.statut = 'confirmee';
            S.enregistrerCommande(commande);
            S.viderPanier();
            location.hash = '#/confirmation/' + commande.reference;
          },
          echec: function (message) {
            ui.notif(message || 'Paiement non abouti. Vous pouvez réessayer ou choisir un autre moyen.', 'erreur');
          }
        });
        return;
      }

      S.enregistrerCommande(commande);
      S.viderPanier();
      location.hash = '#/confirmation/' + commande.reference;
    });

    function valeur(id) {
      var el = document.getElementById(id);
      return el ? el.value.trim() : '';
    }
  }

  function validerFormulaire(d) {
    var erreurs = {};
    if (d.nom.length < 3) erreurs.nom = 'Indiquez votre nom complet.';
    if (!fmt.telephoneValide(d.telephone)) erreurs.telephone = 'Numéro invalide (8 ou 10 chiffres).';
    if (d.whatsapp && !fmt.telephoneValide(d.whatsapp)) erreurs.whatsapp = 'Numéro WhatsApp invalide.';
    if (!d.ville) erreurs.ville = 'Indiquez votre ville.';
    if (d.repere.length < 4) erreurs.repere = 'Un point de repère aide le livreur à vous trouver.';
    return erreurs;
  }

  function afficherErreurs(erreurs) {
    document.querySelectorAll('[data-erreur]').forEach(function (el) {
      var id = el.dataset.erreur;
      var champ = document.getElementById(id);
      if (erreurs[id]) {
        el.textContent = erreurs[id];
        el.classList.remove('est-cache');
        if (champ) champ.classList.add('est-invalide');
      } else {
        el.classList.add('est-cache');
        if (champ) champ.classList.remove('est-invalide');
      }
    });
  }

  /* =========================================================
     CONFIRMATION
     ========================================================= */
  PERKIS.vues.confirmation = function (params) {
    var cfg = S.config();
    var commande = S.commande(params.reference);

    if (!commande) {
      return {
        titre: 'Commande — ' + cfg.nom,
        html: '<div class="conteneur">' +
          ui.vide('🧾', 'Commande introuvable',
            'Cette référence n\'existe pas ou a été effacée de cet appareil.',
            '<a class="btn btn--principal" href="#/compte">Voir mes commandes</a>') +
          '</div>'
      };
    }

    var message = messageCommandeWhatsApp(commande, cfg);
    var payeEnLigne = commande.paiement.statut === 'payé';

    var html = '<div class="conteneur"><div class="confirmation">' +
      '<div class="confirmation-icone">' + (payeEnLigne ? '✅' : '🎉') + '</div>' +
      '<h1 style="font-size:23px">Merci ' + fmt.esc(commande.client.nom.split(' ')[0]) + ' !</h1>' +
      '<p class="texte-doux">Votre commande est enregistrée.</p>' +
      '<div class="confirmation-ref">' + fmt.esc(commande.reference) + '</div>' +

      (payeEnLigne
        ? '<p class="texte-doux">Paiement reçu. Nous préparons votre colis.</p>'
        : '<div class="bloc-formulaire" style="text-align:left;margin:16px 0">' +
          '<h2 class="bloc-titre">⚠️ Dernière étape</h2>' +
          '<p style="font-size:14px">Envoyez-nous le récapitulatif sur WhatsApp pour que nous confirmions ' +
          'votre commande et la préparions immédiatement.</p>' +
          '<a class="btn btn--whatsapp btn--bloc btn--lg" href="' + fmt.esc(ui.lienWhatsApp(message)) + '" ' +
          'target="_blank" rel="noopener" style="margin-top:10px">💬 Envoyer sur WhatsApp</a>' +
          '</div>') +

      '<div class="recap" style="text-align:left;margin:16px 0">' +
      '<h2 class="bloc-titre">🧾 Détail</h2>' +
      commande.articles.map(function (a) {
        return '<div class="recap-ligne"><span>' + fmt.esc(a.nom) +
          (a.taille ? ' (' + fmt.esc(a.taille) + ')' : '') + ' × ' + a.qte + '</span>' +
          '<b>' + fmt.prix(a.prix * a.qte) + '</b></div>';
      }).join('') +
      '<div class="recap-ligne"><span>Livraison</span><b>' +
      (commande.livraison === 0 ? 'Offerte' : fmt.prix(commande.livraison)) + '</b></div>' +
      '<div class="recap-total"><span>Total</span><span>' + fmt.prix(commande.total) + '</span></div>' +
      '<div style="margin-top:12px;font-size:13px" class="texte-doux">' +
      '<div><b>Paiement :</b> ' + fmt.esc(commande.paiement.nom) + '</div>' +
      '<div><b>Livraison :</b> ' + fmt.esc(commande.client.ville) +
      (commande.client.quartier ? ', ' + fmt.esc(commande.client.quartier) : '') + '</div>' +
      '<div><b>Repère :</b> ' + fmt.esc(commande.client.repere) + '</div>' +
      '<div><b>Téléphone :</b> ' + fmt.esc(commande.client.telephone) + '</div>' +
      '</div></div>' +

      '<div class="rangee" style="justify-content:center">' +
      '<a class="btn btn--contour" href="#/compte">Suivre mes commandes</a>' +
      '<a class="btn btn--principal" href="#/boutique">Continuer mes achats</a>' +
      '</div>' +

      '</div></div>';

    return { titre: 'Commande ' + commande.reference + ' — ' + cfg.nom, html: html };
  };

  /* Récapitulatif texte envoyé au vendeur. */
  function messageCommandeWhatsApp(c, cfg) {
    var lignes = c.articles.map(function (a) {
      return '• ' + a.nom +
        (a.taille ? ' (taille ' + a.taille + ')' : '') +
        (a.couleur ? ' (' + a.couleur + ')' : '') +
        ' × ' + a.qte + ' = ' + fmt.prix(a.prix * a.qte);
    }).join('\n');

    return '🛍️ NOUVELLE COMMANDE ' + cfg.nom + '\n' +
      'Référence : ' + c.reference + '\n' +
      '───────────────\n' +
      lignes + '\n' +
      '───────────────\n' +
      'Sous-total : ' + fmt.prix(c.sousTotal) + '\n' +
      'Livraison : ' + (c.livraison === 0 ? 'Offerte' : fmt.prix(c.livraison)) + '\n' +
      'TOTAL : ' + fmt.prix(c.total) + '\n' +
      '───────────────\n' +
      'Client : ' + c.client.nom + '\n' +
      'Téléphone : ' + c.client.telephone + '\n' +
      (c.client.whatsapp ? 'WhatsApp : ' + c.client.whatsapp + '\n' : '') +
      'Livraison : ' + c.client.ville +
      (c.client.quartier ? ', ' + c.client.quartier : '') + '\n' +
      'Repère : ' + c.client.repere + '\n' +
      (c.client.note ? 'Note : ' + c.client.note + '\n' : '') +
      'Paiement : ' + c.paiement.nom;
  }

  PERKIS.messageCommandeWhatsApp = messageCommandeWhatsApp;
})();
