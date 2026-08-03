# Logo MAFOYA Ong — version vectorielle

Le logo d'origine (scan) retracé en vectoriel. **La disposition n'a pas été
modifiée** : l'étoile filante, le mot MAFOYA, « Ong » et la signature
« Tout en espoir ! » gardent leurs positions, leurs proportions et leurs
couleurs. Seuls les contours changent : des courbes au lieu de pixels.

Ouvrir **[`index.html`](index.html)** dans un navigateur : déclinaisons,
couleurs, typographie, zone de protection, usages à éviter.

## Comment le tracé a été obtenu

1. Le scan est redressé (il était incliné de 0,66°).
2. Chaque encre est isolée par sa couleur : jaune, rouge, vert, bleu, gris.
3. L'étoile est retracée en prolongeant ses arêtes jusqu'aux pointes que
   l'impression avait émoussées ; les deux traînes sont ajustées par leur
   ligne médiane et leur largeur, coupe par coupe.
4. Le lettrage est reposé **lettre par lettre aux positions mesurées**, avec
   l'étirement horizontal du lettrage d'origine (×1,38), puis converti en
   courbes.
5. Vérification : le tracé est superposé au scan (recouvrement des encres
   mesuré à 0,74 — le reste, c'est le flou du papier).

Le lettrage d'origine a été restitué avec **Poppins** (SIL Open Font
License), linéale géométrique dont le dessin est très proche de l'original.
Dans les fichiers de logo, le texte est **converti en courbes** : aucune
police à installer, aucun risque de substitution chez l'imprimeur.

## Fichiers

### Logos (SVG — source de référence)

| Fichier | Usage |
| --- | --- |
| `mafoya-logo.svg` | Logo couleur — **usage par défaut** |
| `mafoya-logo-blanc.svg` | Fond sombre, photo, vidéo |
| `mafoya-logo-monochrome.svg` | Une seule couleur (bleu profond) — tampon, gravure, sérigraphie |
| `mafoya-logo-noir.svg` | Une seule couleur noire — photocopie, fax, petites annonces |
| `mafoya-symbole.svg` | Étoile filante seule, fond transparent |
| `mafoya-avatar.svg` | Étoile filante sur pastille ronde bleue — WhatsApp, Facebook |
| `mafoya-favicon.svg` | Étoile filante sur carré blanc arrondi — onglet, application |
| `mafoya-zone-protection.svg` | Schéma de la marge minimale |

### Exports PNG (`png/`)

Pour Word, WhatsApp, l'imprimeur ou tout outil qui ne lit pas le vectoriel.
Fonds transparents (sauf avatar et favicon).

`mafoya-logo-1200.png` · `mafoya-logo-2400.png` · `mafoya-logo-blanc-2400.png` ·
`mafoya-logo-monochrome-2400.png` · `mafoya-symbole-1024.png` ·
`mafoya-avatar-1024.png` · `mafoya-icone-512.png` · `mafoya-icone-192.png` ·
`mafoya-icone-180.png` · `mafoya-icone-32.png`

## Couleurs

Relevées sur le scan, après correction de la teinte du papier. Ce sont des
valeurs de travail : **si l'ONG possède les couleurs officielles, elles
priment** — il suffit de les changer en tête de `src/build_logo.py`.

| Nom | Hex | RVB | Usage |
| --- | --- | --- | --- |
| Bleu MAFOYA | `#1A7CC4` | 26, 124, 196 | Mot-symbole |
| Bleu profond | `#0F4C7A` | 15, 76, 122 | Fonds sombres, monochrome |
| Jaune | `#F8CE2B` | 248, 206, 43 | Étoile et « Ong » |
| Vert | `#17845F` | 23, 132, 95 | Traîne de la comète |
| Rouge | `#DC3B36` | 220, 59, 54 | Traîne de la comète |
| Encre | `#474D5E` | 71, 77, 94 | Signature |

Équivalences Pantone approximatives, à confirmer avec l'imprimeur :
285 C (bleu) · 116 C (jaune) · 341 C (vert) · 179 C (rouge).

## Règles d'usage

- **Zone de protection** : une marge libre égale à la hauteur du « M » tout autour.
- **Taille minimale** : 180 px de large à l'écran, 40 mm à l'impression.
  En dessous, utiliser `mafoya-symbole.svg` seul.
- Ne pas déformer, incliner, recolorer, ni poser le logo couleur sur un fond
  chargé — dans ce cas, utiliser `mafoya-logo-blanc.svg`.

## Régénérer les fichiers

```sh
cd brand/src
npm pack @fontsource/poppins && tar xzf fontsource-poppins-*.tgz   # polices
pip install fonttools cairosvg pillow numpy scipy scikit-image
python3 tracer.py         # scan -> formes.json (étoile et traînes)
python3 build_logo.py     # -> les SVG
python3 export_png.py     # -> png/
python3 build_charte.py   # -> index.html
```

- `logo-origine.jpg` : le scan de départ, conservé comme référence.
- `formes.json` : le tracé de l'étoile et des deux traînes.
- Couleurs, hauteur de capitale, positions des lettres : en tête de
  `build_logo.py`, toutes commentées.
