/* ============================================================
   Perkis Shop — Paiement en ligne (KkiaPay / FedaPay)
   ------------------------------------------------------------
   Les deux agrégateurs béninois exposent un widget JavaScript
   qui fonctionne sans serveur : on l'ouvre avec la clé PUBLIQUE,
   le client paie (Mobile Money ou carte), le widget nous rappelle.

   ⚠️ IMPORTANT — sécurité
   Un encaissement confirmé uniquement côté navigateur peut être
   simulé par un client malintentionné. Tant qu'aucun serveur ne
   vérifie la transaction, traitez le statut « payé » comme une
   indication : vérifiez l'encaissement dans votre tableau de bord
   KkiaPay/FedaPay avant d'expédier une commande importante.
   La vérification serveur (webhook) est décrite dans le README.

   Ne jamais placer une clé PRIVÉE dans ces fichiers : ils sont
   publics. Seule la clé publique va dans le back-office.
   ============================================================ */

window.PERKIS = window.PERKIS || {};

(function () {
  'use strict';

  var fmt = PERKIS.fmt;
  var S = window.PerkisStore;

  var SDK = {
    kkiapay: { url: 'https://cdn.kkiapay.me/k.js', pret: function () { return typeof window.openKkiapayWidget === 'function'; } },
    fedapay: { url: 'https://cdn.fedapay.com/checkout.js?v=1.1.7', pret: function () { return typeof window.FedaPay !== 'undefined'; } }
  };

  var chargements = {};

  /* Charge un SDK une seule fois, renvoie une promesse. */
  function chargerSdk(nom) {
    var def = SDK[nom];
    if (!def) return Promise.reject(new Error('Agrégateur inconnu : ' + nom));
    if (def.pret()) return Promise.resolve();
    if (chargements[nom]) return chargements[nom];

    chargements[nom] = new Promise(function (resoudre, rejeter) {
      var script = document.createElement('script');
      script.src = def.url;
      script.async = true;

      var minuteur = setTimeout(function () {
        rejeter(new Error('Le service de paiement met trop de temps à répondre.'));
      }, 15000);

      script.onload = function () {
        clearTimeout(minuteur);
        def.pret() ? resoudre() : rejeter(new Error('Service de paiement indisponible.'));
      };

      script.onerror = function () {
        clearTimeout(minuteur);
        chargements[nom] = null;   // permet une nouvelle tentative
        rejeter(new Error('Impossible de joindre le service de paiement. Vérifiez votre connexion.'));
      };

      document.head.appendChild(script);
    });

    return chargements[nom];
  }

  /* Point d'entrée unique appelé par le tunnel de commande. */
  function lancer(moyen, commande, rappels) {
    var cfg = S.config();
    var reglage = cfg.paiement[moyen];

    if (!reglage || !reglage.clePublique) {
      rappels.echec('Le paiement en ligne n\'est pas encore configuré. Choisissez un autre moyen.');
      return;
    }

    PERKIS.ui.notif('Ouverture du paiement sécurisé…');

    chargerSdk(moyen)
      .then(function () {
        if (moyen === 'kkiapay') ouvrirKkiapay(reglage, commande, rappels, cfg);
        else ouvrirFedapay(reglage, commande, rappels, cfg);
      })
      .catch(function (err) {
        rappels.echec(err.message);
      });
  }

  /* ---------------- KkiaPay ---------------- */
  function ouvrirKkiapay(reglage, commande, rappels, cfg) {
    var client = commande.client;

    // Les écouteurs KkiaPay sont globaux : on se désabonne après usage
    // pour ne pas traiter deux fois une commande lors d'un second essai.
    var termine = false;

    function surSucces(reponse) {
      if (termine) return;
      termine = true;
      nettoyer();
      rappels.succes({
        agregateur: 'kkiapay',
        identifiant: (reponse && (reponse.transactionId || reponse.transaction_id)) || '',
        brut: reponse
      });
    }

    function surEchec(reponse) {
      if (termine) return;
      termine = true;
      nettoyer();
      rappels.echec('Paiement non abouti' + (reponse && reponse.reason ? ' : ' + reponse.reason : '.'));
    }

    function nettoyer() {
      if (typeof window.removeSuccessListener === 'function') window.removeSuccessListener(surSucces);
      if (typeof window.removeFailedListener === 'function') window.removeFailedListener(surEchec);
    }

    if (typeof window.addSuccessListener === 'function') window.addSuccessListener(surSucces);
    if (typeof window.addFailedListener === 'function') window.addFailedListener(surEchec);

    window.openKkiapayWidget({
      amount: commande.total,
      position: 'center',
      callback: '',
      data: JSON.stringify({ reference: commande.reference, boutique: cfg.nom }),
      theme: '#0e7a5a',
      key: reglage.clePublique,
      api_key: reglage.clePublique,
      sandbox: !!reglage.sandbox,
      name: client.nom,
      phone: fmt.telephoneInternational(client.telephone),
      email: client.email || ''
    });
  }

  /* ---------------- FedaPay ---------------- */
  function ouvrirFedapay(reglage, commande, rappels, cfg) {
    var client = commande.client;
    var nomComplet = String(client.nom || '').trim().split(/\s+/);

    var widget = window.FedaPay.init({
      public_key: reglage.clePublique,
      environment: reglage.sandbox ? 'sandbox' : 'live',
      transaction: {
        amount: commande.total,
        description: 'Commande ' + commande.reference + ' — ' + cfg.nom
      },
      currency: { iso: cfg.codeDevise || 'XOF' },
      customer: {
        lastname: nomComplet.length > 1 ? nomComplet.slice(1).join(' ') : nomComplet[0],
        firstname: nomComplet[0],
        email: client.email || 'client@' + (cfg.email.split('@')[1] || 'perkisshop.com'),
        phone_number: {
          number: fmt.telephoneInternational(client.telephone),
          country: 'bj'
        }
      },
      onComplete: function (resultat) {
        var statuts = window.FedaPay.CHECKOUT_COMPLETED;
        if (resultat && resultat.reason === statuts) {
          rappels.succes({
            agregateur: 'fedapay',
            identifiant: (resultat.transaction && resultat.transaction.id) || '',
            brut: resultat.transaction || resultat
          });
        } else {
          rappels.echec('Paiement annulé ou non abouti.');
        }
      }
    });

    widget.open();
  }

  PERKIS.paiement = {
    lancer: lancer,
    chargerSdk: chargerSdk,
    /* Utilisé par le back-office pour prévenir si rien n'est configuré. */
    estConfigure: function (moyen) {
      var m = S.config().paiement[moyen];
      return !!(m && m.actif && m.clePublique);
    }
  };
})();
