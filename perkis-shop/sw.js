/* ============================================================
   Perkis Shop — Service worker
   ------------------------------------------------------------
   Objectif : la boutique s'ouvre même avec une connexion faible
   ou coupée. Les fichiers de l'application sont servis depuis le
   cache, le réseau n'est sollicité que pour les rafraîchir.

   ⚠️ À chaque mise en ligne d'une nouvelle version, incrémenter
   VERSION : c'est ce qui force les téléphones à recharger.
   ============================================================ */

var VERSION = 'perkis-v1';

var FICHIERS = [
  './',
  './index.html',
  './admin.html',
  './manifest.json',
  './assets/css/perkis.css',
  './assets/js/config.js',
  './assets/js/format.js',
  './assets/js/media.js',
  './assets/js/catalogue.js',
  './assets/js/catalogue-perso.js',
  './assets/js/store.js',
  './assets/js/ui.js',
  './assets/js/paiement.js',
  './assets/js/vues-accueil.js',
  './assets/js/vues-catalogue.js',
  './assets/js/vues-produit.js',
  './assets/js/vues-panier.js',
  './assets/js/vues-compte.js',
  './assets/js/app.js'
];

self.addEventListener('install', function (e) {
  e.waitUntil(
    caches.open(VERSION)
      // addAll échoue en bloc si un fichier manque : on tolère les absences.
      .then(function (cache) {
        return Promise.all(FICHIERS.map(function (f) {
          return cache.add(f).catch(function () { return null; });
        }));
      })
      .then(function () { return self.skipWaiting(); })
  );
});

self.addEventListener('activate', function (e) {
  e.waitUntil(
    caches.keys()
      .then(function (cles) {
        return Promise.all(cles.filter(function (c) { return c !== VERSION; })
          .map(function (c) { return caches.delete(c); }));
      })
      .then(function () { return self.clients.claim(); })
  );
});

self.addEventListener('fetch', function (e) {
  var requete = e.request;
  if (requete.method !== 'GET') return;

  var url = new URL(requete.url);

  // Les services de paiement doivent toujours venir du réseau.
  if (url.hostname.indexOf('kkiapay') !== -1 || url.hostname.indexOf('fedapay') !== -1) return;

  // Ressources d'une autre origine : on laisse le navigateur faire.
  if (url.origin !== location.origin) return;

  // Navigation : réseau d'abord (pour recevoir les nouveautés),
  // repli sur le cache si la connexion est absente.
  if (requete.mode === 'navigate') {
    e.respondWith(
      fetch(requete)
        .then(function (reponse) {
          var copie = reponse.clone();
          caches.open(VERSION).then(function (c) { c.put(requete, copie); });
          return reponse;
        })
        .catch(function () {
          return caches.match(requete).then(function (r) { return r || caches.match('./index.html'); });
        })
    );
    return;
  }

  // Fichiers de l'application : cache d'abord, mise à jour en arrière-plan.
  e.respondWith(
    caches.match(requete).then(function (enCache) {
      var reseau = fetch(requete).then(function (reponse) {
        if (reponse && reponse.status === 200 && reponse.type === 'basic') {
          var copie = reponse.clone();
          caches.open(VERSION).then(function (c) { c.put(requete, copie); });
        }
        return reponse;
      }).catch(function () { return enCache; });

      return enCache || reseau;
    })
  );
});
