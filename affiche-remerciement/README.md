# Affiche de remerciement — *Lumière Gravée*

**Maison d'honneur de Akouai Santai** · Au lendemain de la fête de migration
Signée Pasteur Philippe Kouadio AGO.

## Fichiers

| Fichier | Usage |
|---|---|
| `affiche-remerciement.pdf` | A4 (210 × 297 mm), texte vectoriel, polices intégrées — **pour l'impression** |
| `affiche-remerciement.png` | 2481 × 3508 px (300 dpi) — archivage, retouche |
| `affiche-remerciement-partage.jpg` | 2 Mo — **WhatsApp, Facebook, e-mail** |
| `PHILOSOPHIE-DESIGN.md` | Le parti pris esthétique qui gouverne la composition |
| `affiche.py` | Le programme qui produit l'affiche |
| `logo-vases-dhonneur.jpg` | Le logo source (Vases d'Honneur — Assemblée Bienveillance Divine) |

## Le logo

Le logo est détouré du blanc par calcul, sans masque tracé à la main : un aplat
posé sur blanc vérifie `C = a·I + (1−a)·1`, donc `1−C = a·(1−I)`. La *direction*
de l'absorption d'encre ne dépend pas du fondu — c'est elle qui classe chaque
pixel, antialiasing compris, et sa norme donne l'opacité. Ni frange blanche,
ni contour dur.

Sur fond de papier, **les trois encres de la charte sont conservées telles
quelles** — or `#C4A33F`, bleu pétrole `#0F3138`, rouge `#7C342C`. Seul le blanc
est retiré, pour que le grain du fond passe à travers : le logo est incrusté
*avant* le grain, il reçoit donc la même matière que le reste de la page au lieu
d'y être collé.

Ces mêmes couleurs gouvernent toute l'affiche : le bleu pétrole du logo est
l'encre du texte et du mot MERCI, son or est celui de la gravure, et son rouge
revient une seule fois, sur le losange central sous la salutation.

## Le parti pris

**Une marque, un mot, une lettre.** Le logo occupe seul le haut de la page et ne
partage ce rang avec rien. Un filet gradué — un repère d'instrument, interrompu et
agrafé en son centre — le sépare du mot **MERCI**, dont la largeur et la hauteur de
capitale sont fixées au dixième. Puis la lettre, puis la signature. Aucun autre
ornement : trois filets, six losanges, deux colonnes de graduations.

Trois couleurs seulement, toutes tirées du logo — papier blanc, or mat, bleu pétrole.

**Le texte prime sur le décor.** Le corps de la lettre n'est pas ce qui reste une
fois la page décorée : il se calcule d'après la boîte qui lui est réservée, et le
décor cède quand les deux se disputent l'espace. La mesure de 159,5 mm est elle-même
le fruit d'une recherche — en simulant l'ajustement pour chaque mesure de 148 à
175 mm, c'est celle dont la pire gouttière de justification est la plus faible
(0,254 em). Aucune ligne ne retombe en drapeau faute de place.

## Régénérer

```bash
pip install reportlab pillow numpy pymupdf
python3 affiche.py
```

Le script recalcule tout : le corps et l'interligne de la lettre s'ajustent
automatiquement pour remplir exactement la boîte qui leur est réservée, de sorte
qu'un texte modifié ne débordera jamais de la page.
