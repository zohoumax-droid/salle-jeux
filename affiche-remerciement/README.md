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

## Le logo sur fond nuit

Le logo est détouré du blanc par calcul, sans masque tracé à la main : un aplat
posé sur blanc vérifie `C = a·I + (1−a)·1`, donc `1−C = a·(1−I)`. La *direction*
de l'absorption d'encre ne dépend pas du fondu — c'est elle qui classe chaque
pixel, antialiasing compris, et sa norme donne l'opacité.

Les trois encres de la charte sont alors réécrites pour la nuit :

| Encre | Charte | Sur l'affiche | Pourquoi |
|---|---|---|---|
| Or | `#C4A33F` | `#C4A33F` — inchangé | Coïncide déjà avec l'or de la gravure |
| Bleu pétrole | `#0F3138` | Ivoire `#F0EADD` | Illisible sur fond sombre |
| Rouge | `#7C342C` | `#BE4A3C` | Avivé juste assez pour tenir sur la nuit |

Le logo est incrusté **avant** le grain de papier : il reçoit la même matière
que le reste de la page, au lieu d'y être collé.

## Le parti pris

Un **portail** — la maison, le passage — et, en son cœur, un **soleil levant** gravé :
361 rayons de longueurs alternées, cinq arcs concentriques gradués, un semis de
4 200 points qui s'épaissit vers l'horizon. *Au lendemain* de la fête : l'aube.
Rien n'est peint, tout est hachuré, à la manière des tailles-douces anciennes.

Trois couleurs seulement — nuit d'encre, or mat, ivoire. Le mot **MERCI** est calé au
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
