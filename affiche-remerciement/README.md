# Remerciements — *Maison d'honneur de Akouai Santai*

Deux pièces, une même identité : une **carte** paysage fleurie (la pièce
principale) et une **affiche** portrait sobre.

## La carte — `carte.py`

| Fichier | Usage |
|---|---|
| `carte-remerciement.pdf` | A4 paysage (297 × 210 mm), vectoriel — **impression** |
| `carte-remerciement.png` | 300 dpi — archivage |
| `carte-remerciement-partage.jpg` | 1,6 Mo — **WhatsApp, Facebook, e-mail** |

Bouquet à gauche ; à droite, le logo en tête, « Remerciement » à l'anglaise, la
lettre, puis le nom du pasteur en grand.

Le patronyme **AGO** quitte l'anglaise et passe en capitales droites : dans
Great Vibes, le « A » capital est une forme à boucle qui se confond avec un
« U », et un nom de famille ne se devine pas. Son corps est calé sur la
*hauteur de capitale* de l'anglaise, non sur son corps — sans quoi les deux
écritures ne se tiendraient pas sur la même ligne.
Tout est dessiné en vectoriel : il n'y a aucune image de fleur dans le fichier.

### Comment on dessine une rose

Trois constructions ont échoué avant la bonne, et chacune disait pourquoi :

| Construction | Ce qu'on obtient |
|---|---|
| Secteurs partant du centre | Une marguerite |
| Bandes concentriques | Une cible |
| Bandes effilées aux deux bouts | Des lames |
| **Spirale d'angle d'or, pétales arrondis** | **Une rose** |

Ce qui fait lire une rose n'est pas le pétale, c'est l'**enroulement** :
quatorze pétales arrondis qui tournent en resserrant leur rayon, chacun
recouvrant le précédent, et dont le ton descend sans marche du bord clair au
cœur. L'angle d'avance est l'angle d'or (137,5°), celui des vraies fleurs :
il garantit qu'aucun pétale ne vienne se ranger derrière un autre.

Le reste du bouquet suit la même règle — chaque feuille d'un rameau est posée
sur la **tangente réelle** de la tige, et décroît vers la pointe.

### La composition du texte

La colonne de droite mesure 169 mm et le corps est fixé à 12,4 pt : ce couple
n'est pas choisi à vue. En simulant l'ajustement automatique pour chaque
combinaison de hauteur de boîte et de mesure, c'est celui qui donne le plus
grand corps sans qu'aucune ligne ne retombe en drapeau (pire gouttière de
justification : 0,246 em).

### Les lavis

Cinq lavis très dilués, posés au pinceau large dans le fond matriciel, puis le
grain par-dessus : le bouquet vectoriel et le fond partagent ainsi une matière,
au lieu que l'un soit collé sur l'autre.

---

# L'affiche — `affiche.py`

 — *Lumière Gravée*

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

## Le logo, remanié

La mention d'origine du logo — « Assemblée Bienveillance Divine » — est retirée
**à la source**, et remplacée par *Maison d'honneur de Akouai Santai* composée en
vectoriel, dans le bleu pétrole de la charte.

La coupe n'est pas faite à vue : les bandes d'encre du logo sont nettement
séparées (le monogramme court de la ligne 29 à la 621, puis les deux lignes de
texte), et l'on tranche dans le vide qui les sépare, sans entamer le dessin.
Restait l'accent aigu du « É » d'ASSEMBLÉE, qui remonte au-dessus de la ligne de
coupe : sous cette hauteur le logo n'a plus d'encre bleue légitime, on l'y retire
donc par classe d'encre. La nouvelle mention étant vectorielle, elle reste nette
à n'importe quelle taille d'impression.

Le détourage du blanc, lui, se calcule : un aplat posé sur blanc vérifie
`C = a·I + (1−a)·1`, donc `1−C = a·(1−I)`. La *direction* de l'absorption d'encre
ne dépend pas du fondu — c'est elle qui classe chaque pixel, antialiasing compris,
et sa norme donne l'opacité. Ni frange blanche, ni contour dur. Les trois encres
de la charte sont conservées telles quelles : or `#C4A33F`, bleu pétrole
`#0F3138`, rouge `#7C342C`.

## Les ornements

Un vocabulaire botanique gravé, entièrement construit — jamais dessiné à vue :

| Élément | Construction |
|---|---|
| Feuille | Deux courbes de Bézier symétriques sur une nervure, creusée par un trait clair |
| Fleur | Cinq pétales sur un cercle, cœur ponctué |
| Rameau | Tige de Bézier ; **chaque feuille est posée sur la tangente réelle de la tige**, et décroît vers la pointe |
| Cœur | Six courbes, l'unité valant la demi-hauteur |

Ils apparaissent quatre fois, et pas une de plus : deux rameaux fleuris encadrent
le MERCI, un cœur rouge tient le centre du séparateur, une fleur ponctue le filet
de signature, et quatre rinceaux tiennent les angles de la page.

## Le parti pris

**Une marque, un mot, une lettre.** Le logo occupe seul le haut de la page et ne
partage ce rang avec rien. Un filet gradué — un repère d'instrument, interrompu et
agrafé en son centre — le sépare du mot **MERCI**, dont la largeur et la hauteur de
capitale sont fixées au dixième. Puis la lettre, puis la signature. Le décor reste subordonné : il ponctue, il n'occupe pas.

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
python3 carte.py      # la carte paysage
python3 affiche.py    # l'affiche portrait
```

L'anglaise du « Merci » (Great Vibes, licence OFL) est dans `fonts/`.

Le script recalcule tout : le corps et l'interligne de la lettre s'ajustent
automatiquement pour remplir exactement la boîte qui leur est réservée, de sorte
qu'un texte modifié ne débordera jamais de la page.
