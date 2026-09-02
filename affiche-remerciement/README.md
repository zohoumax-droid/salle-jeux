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

Un **portail** — la maison, le passage — et, en son cœur, un **soleil levant** gravé :
361 rayons de longueurs alternées, cinq arcs concentriques gradués, un semis de
4 200 points qui s'épaissit vers l'horizon. *Au lendemain* de la fête : l'aube.
Rien n'est peint, tout est hachuré, à la manière des tailles-douces anciennes.

Trois couleurs seulement, toutes tirées du logo — papier blanc, or mat, bleu pétrole. Le mot **MERCI** est calé au
millimètre sur la largeur du portail. Le corps de lettre est justifié, avec un
garde-fou qui repasse une ligne en drapeau plutôt que de laisser se creuser une rivière.

## Régénérer

```bash
pip install reportlab pillow numpy pymupdf
python3 affiche.py
```

Le script recalcule tout : le corps et l'interligne de la lettre s'ajustent
automatiquement pour remplir exactement la boîte qui leur est réservée, de sorte
qu'un texte modifié ne débordera jamais de la page.
