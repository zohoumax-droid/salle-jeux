# Affiche — Assomption · Complexe Hôtelier GPS

Affiche de vœux pour la fête de l'Assomption, 15 août 2026.

## Fichiers

| Fichier | Usage |
|---|---|
| `affiche-assomption-gps.pdf` | **Impression.** A3 (297 × 420 mm), vectoriel pur, net à n'importe quelle échelle — l'imprimeur peut l'agrandir en A2 ou A1 sans perte. 67 Ko. |
| `affiche-assomption-gps.png` | **Écran.** 3500 × 4950 px (≈ 300 dpi en A3), avec le grain de papier. À envoyer sur WhatsApp, en story, ou à afficher sur un écran de hall. |
| `PHILOSOPHIE-SILENCE-ASCENDANT.md` | Le manifeste esthétique dont l'affiche est l'expression. |
| `src/` | La source. Toute la géométrie est calculée, rien n'est placé à la main. |

## Conseils d'impression

- Format conseillé : **A3 sur papier mat 250 g**, ou A2 pour le hall.
- Fond bleu nuit à fond perdu : demander une impression **sans marge blanche**.
- Le PDF est déjà au bon format, ne pas cocher « ajuster à la page ».

## Ce que dit l'image

Une planche d'observation : la lumière naît au centre, les strates se
raréfient en montant vers elle, douze étoiles couronnent l'arc supérieur et
un mince limbe lunaire épouse le bord inférieur. Le lecteur pressé y voit
une composition calme ; qui connaît la fête y reconnaîtra la femme de
l'Apocalypse, « couronnée de douze étoiles, la lune sous ses pieds ».

## Régénérer (autre date, autre texte)

Les textes et la palette sont en haut de `src/generer-affiche.py`.

```bash
cd src
AFFICHE_FONTS=/chemin/vers/polices python3 generer-affiche.py   # écrit affiche.html
node rendre.js                                                  # écrit le PNG et le PDF
```

Polices utilisées (toutes sous licence OFL) : **Italiana** pour le titre,
**Geist Mono** pour les indications, **Crimson Pro Italic** pour la ligne de vœux.
