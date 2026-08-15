# Affiches — Complexe Hôtelier GPS

## Affiche de l'Assomption — 15 août 2026

Reprend la maquette de l'affiche du 1er août (photo de façade, badge enseigne,
badge date, message de vœux, cartes de services, contact, bandeau tricolore).

| Fichier | Usage |
|---|---|
| `affiche-assomption-gps-2026-web.png` | **WhatsApp, Facebook, statut.** 1080 × 1524 px, 0,7 Mo — se charge vite. |
| `affiche-assomption-gps-2026.png` | **Grand format écran / impression A5-A4.** 2160 × 3048 px. |
| `affiche-assomption-gps-2026.pdf` | **Impression A4** (210 × 297 mm), sans marge blanche. |

### La photo

La photo de façade a été extraite de l'affiche du 1er août, qui n'existait
qu'en capture d'écran de 726 px de large. Elle a été détourée sous les badges,
son ciel prolongé, puis agrandie (LANCZOS + accentuation).

**Résultat : très bien à l'écran et jusqu'en A4, un peu douce au-delà.**
Pour un tirage A3 ou une bâche, fournir la photo d'origine de l'établissement
et régénérer : le reste de l'affiche est vectoriel, donc net à toute taille.

### Textes de l'affiche

- Enseigne : COMPLEXE HÔTELIER GPS
- Vœux : « Une bonne fête de l'Assomption » — Solennité de l'Assomption de Marie
- Services : Chambres, suites et terrasses · Cuisine locale et internationale, grands vins
- Contact : +229 01 60 28 10 10 — Cotonou · Bénin
- Signature : « Donnons du plaisir au corps et à l'âme »

> L'adresse précise (quartier, rue) reste à compléter : l'affiche du 1er août
> portait encore un texte de remplacement à cet endroit.

## Variante artistique

Une seconde proposition, sans photo : une planche d'observation céleste
(le soleil, douze étoiles, le limbe lunaire) en bleu nuit et or.

| Fichier | Usage |
|---|---|
| `variante-affiche-celeste.pdf` | A3 vectoriel, net à n'importe quel agrandissement (67 Ko). |
| `variante-affiche-celeste.png` | 3500 × 4950 px (≈ 300 dpi en A3). |
| `variante-philosophie-silence-ascendant.md` | Le manifeste esthétique de cette variante. |

## Régénérer

```bash
cd src
python3 generer-flyer.py && node rendre-flyer.js                    # affiche principale
python3 generer-variante-celeste.py && node rendre-variante-celeste.js   # variante
```

Les textes, la palette et les proportions sont en haut de chaque script.
Polices utilisées, toutes sous licence OFL : **Outfit** et **Work Sans**
pour l'affiche principale, **Italiana**, **Geist Mono** et **Crimson Pro**
pour la variante.
