/* ============================================================
   Perkis Shop — Visuels produits
   ------------------------------------------------------------
   Tant qu'un produit n'a pas de vraie photo, on génère un visuel
   SVG unique (motif inspiré du wax + pictogramme). Avantages :
   aucun fichier à héberger, aucun appel réseau, affichage
   instantané même en 2G. Dès qu'une photo est ajoutée depuis le
   back-office (champ « image »), elle prend le dessus.
   ============================================================ */

window.PERKIS = window.PERKIS || {};

(function () {
  'use strict';

  var hash = PERKIS.fmt.hash;

  /* Palettes par rayon : [couleur haute, couleur basse, couleur du motif] */
  var PALETTES = {
    femme:        [['#f4b8c8', '#c9457a', '#ffe3ec'], ['#f7c6a0', '#b84a2f', '#ffe9d6'], ['#d9b8f4', '#6b3fa0', '#f0e4ff']],
    homme:        [['#8fb4d9', '#1f4e79', '#dbe9f7'], ['#9db89f', '#2f5d43', '#e0efe3'], ['#b0b6bd', '#33414f', '#e6eaee']],
    enfant:       [['#ffd88f', '#e08a1e', '#fff2d6'], ['#9fdcc6', '#1e8f6d', '#dcf5ec'], ['#a8c8f0', '#2f63a8', '#e2eefc']],
    jouets:       [['#ffd166', '#e5580a', '#fff3d1'], ['#8ad4e8', '#0b6f8c', '#dcf3fa'], ['#f9a8c4', '#c02a63', '#ffe4ee']],
    beaute:       [['#f3c9d6', '#a3305c', '#fdeaf1'], ['#e8d4b0', '#8a6a2f', '#faf1de'], ['#cbb8e8', '#57398f', '#eee6fb']],
    maison:       [['#e8c9a0', '#8a5a2b', '#faeddc'], ['#a8ccc4', '#2f6b60', '#e0f0ec'], ['#d6cbb8', '#6b5c45', '#f2ece0']],
    electronique: [['#8fa8c8', '#22364f', '#dde6f2'], ['#9fd4cf', '#14615c', '#dcf1ef'], ['#b8a8d9', '#3f2f70', '#e9e2f7']],
    sport:        [['#a8dba8', '#1f7a34', '#e0f5e0'], ['#f7b787', '#c25412', '#ffeadb'], ['#8fc4e8', '#155b8a', '#dbeefb']],
    scolaire:     [['#f0d68f', '#a8791a', '#fdf3d9'], ['#a8c4e8', '#2b4f8a', '#e2ecfa'], ['#f0a8a8', '#a82f2f', '#fce2e2']],
    alimentaire:  [['#e8c86b', '#96690f', '#fbf0d2'], ['#b8d67f', '#4d7a17', '#eef7db'], ['#e8a37f', '#a34a1c', '#fce7db']],
    defaut:       [['#a8d5c2', '#0e8a63', '#e2f4ec'], ['#f0c88f', '#c07a1e', '#fdf0dc'], ['#b8c4e8', '#3b4f8a', '#e6eafa']]
  };

  /* Cinq motifs géométriques, choisis par le hash du produit. */
  function motif(index, couleur, graine) {
    var o = 0.55;
    switch (index % 5) {
      /* Cercles concentriques */
      case 0:
        return '<g fill="none" stroke="' + couleur + '" stroke-width="7" opacity="' + o + '">' +
          '<circle cx="60" cy="70" r="34"/><circle cx="60" cy="70" r="54"/>' +
          '<circle cx="340" cy="330" r="34"/><circle cx="340" cy="330" r="54"/>' +
          '<circle cx="330" cy="80" r="22"/><circle cx="70" cy="330" r="22"/></g>';
      /* Chevrons */
      case 1:
        var ch = '';
        for (var i = -1; i < 6; i++) {
          ch += '<path d="M' + (i * 80) + ' 400 L' + (i * 80 + 40) + ' 320 L' + (i * 80 + 80) + ' 400" ' +
            'fill="none" stroke="' + couleur + '" stroke-width="10"/>';
          ch += '<path d="M' + (i * 80) + ' 90 L' + (i * 80 + 40) + ' 10 L' + (i * 80 + 80) + ' 90" ' +
            'fill="none" stroke="' + couleur + '" stroke-width="10"/>';
        }
        return '<g opacity="' + o + '">' + ch + '</g>';
      /* Losanges */
      case 2:
        var lo = '';
        for (var x = 0; x < 5; x++) {
          for (var y = 0; y < 5; y++) {
            if ((x + y) % 2) continue;
            var cx = 40 + x * 80, cy = 40 + y * 80;
            lo += '<path d="M' + cx + ' ' + (cy - 22) + ' L' + (cx + 22) + ' ' + cy +
              ' L' + cx + ' ' + (cy + 22) + ' L' + (cx - 22) + ' ' + cy + ' Z" fill="' + couleur + '"/>';
          }
        }
        return '<g opacity="0.4">' + lo + '</g>';
      /* Vagues */
      case 3:
        var va = '';
        for (var v = 0; v < 6; v++) {
          va += '<path d="M0 ' + (30 + v * 70) + ' q 50 -30 100 0 t 100 0 t 100 0 t 100 0" ' +
            'fill="none" stroke="' + couleur + '" stroke-width="8"/>';
        }
        return '<g opacity="' + o + '">' + va + '</g>';
      /* Pois */
      default:
        var po = '';
        for (var p = 0; p < 26; p++) {
          graine = (graine * 9301 + 49297) % 233280;
          var px = 20 + (graine / 233280) * 360;
          graine = (graine * 9301 + 49297) % 233280;
          var py = 20 + (graine / 233280) * 360;
          graine = (graine * 9301 + 49297) % 233280;
          var pr = 6 + (graine / 233280) * 16;
          po += '<circle cx="' + px.toFixed(1) + '" cy="' + py.toFixed(1) + '" r="' + pr.toFixed(1) + '" fill="' + couleur + '"/>';
        }
        return '<g opacity="0.45">' + po + '</g>';
    }
  }

  /* Construit le SVG complet d'un produit. */
  function svgProduit(produit, options) {
    options = options || {};
    var cle = (produit.id || produit.nom || 'perkis');
    var h = hash(cle + (options.variante || ''));
    var famille = PALETTES[produit.rayon] || PALETTES.defaut;
    var pal = famille[h % famille.length];
    var idDeg = 'g' + (h % 99999);

    var pictogramme = produit.emoji || '🛍️';
    var etiquette = options.sansTexte ? '' :
      '<text x="200" y="366" text-anchor="middle" font-family="system-ui,sans-serif" ' +
      'font-size="19" font-weight="600" fill="' + pal[1] + '" opacity="0.85">' +
      PERKIS.fmt.esc(PERKIS.fmt.tronquer(produit.marque || 'Perkis Shop', 24)) + '</text>';

    return '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 400 400" width="400" height="400" role="img">' +
      '<defs><linearGradient id="' + idDeg + '" x1="0" y1="0" x2="1" y2="1">' +
      '<stop offset="0%" stop-color="' + pal[0] + '"/><stop offset="100%" stop-color="' + pal[1] + '"/>' +
      '</linearGradient></defs>' +
      '<rect width="400" height="400" fill="url(#' + idDeg + ')"/>' +
      motif(h, pal[2], h + 7) +
      '<circle cx="200" cy="185" r="96" fill="#ffffff" opacity="0.92"/>' +
      '<text x="200" y="232" text-anchor="middle" font-size="104">' + pictogramme + '</text>' +
      etiquette +
      '</svg>';
  }

  /* SVG → data-URI utilisable dans src="" ou background-image. */
  function versDataUri(svg) {
    return 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(svg);
  }

  /* Point d'entrée : rend l'URL de l'image d'un produit.
     Priorité aux vraies photos (produit.images[] ou produit.image). */
  function visuel(produit, index) {
    if (!produit) return versDataUri(svgProduit({ nom: 'Perkis', emoji: '🛍️' }));
    var photos = produit.images && produit.images.length ? produit.images : (produit.image ? [produit.image] : []);
    if (photos.length) return photos[(index || 0) % photos.length];
    return versDataUri(svgProduit(produit, { variante: index ? 'v' + index : '' }));
  }

  /* Nombre de vues disponibles dans la galerie produit. */
  function nbVisuels(produit) {
    var photos = produit.images && produit.images.length ? produit.images : (produit.image ? [produit.image] : []);
    return photos.length || 4;
  }

  /* Vignette de rayon pour la grille des catégories. */
  function visuelRayon(rayon) {
    var svg = '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 300 200" width="300" height="200">' +
      '<defs><linearGradient id="r' + PERKIS.fmt.hash(rayon.id) % 9999 + '" x1="0" y1="0" x2="1" y2="1">' +
      '<stop offset="0%" stop-color="' + rayon.couleurA + '"/><stop offset="100%" stop-color="' + rayon.couleurB + '"/>' +
      '</linearGradient></defs>' +
      '<rect width="300" height="200" fill="url(#r' + PERKIS.fmt.hash(rayon.id) % 9999 + ')"/>' +
      motif(PERKIS.fmt.hash(rayon.id), '#ffffff', PERKIS.fmt.hash(rayon.nom)) +
      '<text x="150" y="122" text-anchor="middle" font-size="64">' + rayon.emoji + '</text>' +
      '</svg>';
    return versDataUri(svg);
  }

  PERKIS.media = {
    visuel: visuel,
    nbVisuels: nbVisuels,
    visuelRayon: visuelRayon,
    svgProduit: svgProduit,
    versDataUri: versDataUri
  };
})();
