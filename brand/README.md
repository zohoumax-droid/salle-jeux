# Identité MAFOYA ONG

Refonte du logo MAFOYA ONG : la comète, le mot-symbole et la signature
« Tout en espoir ! » redessinés en vectoriel, avec les déclinaisons
nécessaires à l'impression, au web et aux réseaux sociaux.

Ouvrir **[`index.html`](index.html)** dans un navigateur : c'est la charte
complète (avant/après, déclinaisons, couleurs, typographie, zone de
protection, usages à éviter).

## Ce qui a changé

| Avant (scan) | Après |
| --- | --- |
| Image pixellisée, contours irréguliers | Tracé vectoriel : net à toutes les tailles |
| Étoile et traîne dessinées à main levée | Étoile à 5 branches régulière, traîne sur un arc de cercle unique |
| Lettrage étiré, approches inégales | Poppins Bold vectorisé, approches ajustées à la main |
| « Ong » flottant sous le A | « ONG » posé sur la ligne de base, à un pas constant |
| Couleurs non fixées | Palette codifiée en 6 valeurs |
| Une seule version | 10 déclinaisons + exports PNG |

## Fichiers

### Logos (SVG — source de référence)

| Fichier | Usage |
| --- | --- |
| `mafoya-logo.svg` | Logo horizontal couleur — **usage par défaut** |
| `mafoya-logo-blanc.svg` | Fond sombre, photo, vidéo |
| `mafoya-logo-monochrome.svg` | Une seule couleur (bleu profond) — tampon, gravure, sérigraphie |
| `mafoya-logo-noir.svg` | Une seule couleur noire — photocopie, fax, petites annonces |
| `mafoya-logo-vertical.svg` | Version empilée — formats étroits ou carrés |
| `mafoya-logo-vertical-blanc.svg` | Version empilée pour fond sombre |
| `mafoya-symbole.svg` | Comète seule, fond transparent |
| `mafoya-avatar.svg` | Comète sur pastille ronde bleue — WhatsApp, Facebook |
| `mafoya-favicon.svg` | Comète sur carré blanc arrondi — onglet, application |
| `mafoya-zone-protection.svg` | Schéma de la marge minimale |

### Exports PNG (`png/`)

Pour Word, WhatsApp, l'imprimeur ou tout outil qui ne lit pas le vectoriel.
Fonds transparents (sauf avatar et favicon).

`mafoya-logo-1200.png` · `mafoya-logo-2400.png` · `mafoya-logo-blanc-2400.png` ·
`mafoya-logo-monochrome-2400.png` · `mafoya-logo-vertical-1600.png` ·
`mafoya-symbole-1024.png` · `mafoya-avatar-1024.png` ·
`mafoya-icone-512.png` · `mafoya-icone-192.png` · `mafoya-icone-180.png` ·
`mafoya-icone-32.png`

## Couleurs

| Nom | Hex | RVB | Usage |
| --- | --- | --- | --- |
| Bleu MAFOYA | `#12609E` | 18, 96, 158 | Mot-symbole, titres, liens |
| Bleu profond | `#0C4370` | 12, 67, 112 | Fonds sombres, monochrome |
| Jaune espoir | `#F4C01B` | 244, 192, 27 | Étoile, « ONG », accents |
| Vert | `#0E9A5B` | 14, 154, 91 | Traîne de la comète |
| Rouge | `#E0342B` | 224, 52, 43 | Traîne de la comète |
| Encre | `#1E3A5C` | 30, 58, 92 | Signature, texte courant |

Équivalences Pantone approximatives, à confirmer avec l'imprimeur :
3005 C (bleu) · 116 C (jaune) · 348 C (vert) · 485 C (rouge).

## Règles d'usage

- **Zone de protection** : une marge libre égale à la hauteur du « M » tout autour.
- **Taille minimale** : 180 px de large à l'écran, 40 mm à l'impression.
  En dessous, utiliser `mafoya-symbole.svg` seul.
- Ne pas déformer, incliner, recolorer, ni poser le logo couleur sur un fond
  chargé — dans ce cas, utiliser `mafoya-logo-blanc.svg`.

## Typographie

**Poppins** (SIL Open Font License), linéale géométrique proche du lettrage
d'origine. Dans les fichiers de logo, le texte est **converti en courbes** :
aucune police à installer, aucun risque de substitution.

Pour les documents : Poppins en titres, Calibri ou Arial en remplacement.

## Régénérer les fichiers

Les logos sont produits par script, ce qui permet de les retoucher
proprement (géométrie de la comète, approches, couleurs) plutôt que de
redessiner à la main.

```sh
cd brand/src
npm pack @fontsource/poppins && tar xzf fontsource-poppins-*.tgz   # polices
pip install fonttools cairosvg
python3 build_logo.py     # -> les SVG
python3 export_png.py     # -> png/
python3 build_charte.py   # -> index.html
```

Les couleurs, la géométrie de la comète et les réglages typographiques sont
en tête de `src/build_logo.py`.
