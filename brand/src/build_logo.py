"""Vectorisation fidèle du logo MAFOYA ONG.

Toutes les positions sont relevées sur le scan d'origine redressé
(cf. tracer.py) : 1 unité SVG = 1 pixel du scan. La disposition, les
proportions et les couleurs sont celles du logo d'origine ; seuls les
contours sont retracés proprement.
"""
import json
import os

import re

from text2path import boite_glyphes, glyphes_places, largeur_texte

ICI = os.path.dirname(os.path.abspath(__file__))
OUT = os.path.dirname(ICI)          # dossier brand/

with open(os.path.join(ICI, "formes.json")) as f:
    FORMES = json.load(f)

# ---------------------------------------------------------------- couleurs
# relevées sur le scan (balance des blancs faite sur le papier), puis nettoyées
BLEU = "#1A7CC4"      # bleu MAFOYA
JAUNE = "#F8CE2B"     # jaune de l'étoile et de « Ong »
VERT = "#17845F"      # traîne verte
ROUGE = "#DC3B36"     # traîne rouge
ENCRE = "#474D5E"     # signature « Tout en espoir ! »
BLEU_F = "#0F4C7A"    # bleu profond (fonds, monochrome)

# ------------------------------------------------- relevé du scan redressé
CAP = 113.0                     # hauteur de capitale de MAFOYA
BASE = 283.0                    # ligne de base de MAFOYA
ETIRE = 1.382                   # étirement horizontal du lettrage d'origine
LETTRES = [("M", 211.0), ("A", 404.0), ("F", 582.0), ("O", 704.0),
           ("Y", 859.0), ("A", None)]   # départ d'encre ; None = calé à droite
FIN_MOT = 1131.0                # fin d'encre du dernier A

ONG_CAP = 57.7
ONG_BASE = 353.5
ONG_ETIRE = 1.42
ONG_LETTRES = [("O", 882.0), ("n", 999.0), ("g", 1090.0)]

SIG_TEXTE = "Tout en espoir !"
SIG_CAP = 43.0
SIG_BASE = 352.0
SIG_X = 213.0
SIG_LARGEUR = 542.0

def _boite_chemin(d):
    """Boîte englobante d'un chemin (les points de contrôle bornent la courbe)."""
    v = [float(n) for n in re.findall(r"-?\d+\.?\d*", d)]
    xs, ys = v[0::2], v[1::2]
    return min(xs), min(ys), max(xs), max(ys)


def _union(*boites):
    return (min(b[0] for b in boites), min(b[1] for b in boites),
            max(b[2] for b in boites), max(b[3] for b in boites))


def _boite_comete():
    et = FORMES["etoile"]
    b_et = (min(p[0] for p in et), min(p[1] for p in et),
            max(p[0] for p in et), max(p[1] for p in et))
    return _union(b_et, _boite_chemin(FORMES["rouge"]), _boite_chemin(FORMES["vert"]))


def _boite_logo():
    lettres = list(LETTRES)
    lettres[-1] = (lettres[-1][0],
                   FIN_MOT - largeur_texte(lettres[-1][0], 700, CAP, ETIRE))
    return _union(
        _boite_comete(),
        boite_glyphes(lettres, 700, CAP, BASE, ETIRE),
        boite_glyphes(ONG_LETTRES, 700, ONG_CAP, ONG_BASE, ONG_ETIRE),
        boite_glyphes([(SIG_TEXTE, SIG_X)], 300, SIG_CAP, SIG_BASE, 1.0,
                      italique=True, largeur_cible=SIG_LARGEUR),
    )


def _arrondi(b, pas=0.5):
    import math
    return (math.floor(b[0] / pas) * pas, math.floor(b[1] / pas) * pas,
            math.ceil(b[2] / pas) * pas, math.ceil(b[3] / pas) * pas)


BOITE = _arrondi(_boite_logo())            # boîte d'encre du logo entier
BOITE_COMETE = _arrondi(_boite_comete())   # boîte d'encre de la comète seule


# ------------------------------------------------------------- composition
def comete(couleurs=(VERT, ROUGE, JAUNE), sep=None):
    """Étoile filante : traîne verte, traîne rouge, étoile par-dessus."""
    vert, rouge, jaune = couleurs
    etoile = "M " + " L ".join(f"{x},{y}" for x, y in FORMES["etoile"]) + " Z"
    liseré = ""
    if sep:
        liseré = (f' stroke="{sep}" stroke-width="7" stroke-linejoin="miter"'
                  ' stroke-miterlimit="8" paint-order="stroke fill"')
    return (f'<path d="{FORMES["vert"]}" fill="{vert}"/>\n'
            f'  <path d="{FORMES["rouge"]}" fill="{rouge}"/>\n'
            f'  <path d="{etoile}" fill="{jaune}"{liseré}/>')


def mot(couleur):
    """MAFOYA : chaque lettre à la position relevée sur l'original."""
    lettres = list(LETTRES)
    dernier = lettres[-1][0]
    lettres[-1] = (dernier, FIN_MOT - largeur_texte(dernier, 700, CAP, ETIRE))
    return glyphes_places(lettres, 700, CAP, BASE, ETIRE, couleur)


def ong(couleur):
    return glyphes_places(ONG_LETTRES, 700, ONG_CAP, ONG_BASE, ONG_ETIRE, couleur)


def signature(couleur):
    return glyphes_places([(SIG_TEXTE, SIG_X)], 300, SIG_CAP, SIG_BASE, 1.0,
                          couleur, italique=True, largeur_cible=SIG_LARGEUR)


# ------------------------------------------------------------------ sortie
def entete(w, h, alt, vb=None):
    return (f'<svg xmlns="http://www.w3.org/2000/svg" '
            f'viewBox="{vb or f"0 0 {w:g} {h:g}"}" '
            f'width="{round(w)}" height="{round(h)}" role="img" aria-label="{alt}">\n'
            f'  <title>{alt}</title>\n')


ALT = "MAFOYA Ong — Tout en espoir !"


def ecrire(nom, contenu):
    with open(os.path.join(OUT, nom), "w") as f:
        f.write(contenu)
    print(f"  {nom:32s} {max(1, len(contenu) // 1024)} ko")


def logo(nom, c_mot, c_ong, c_sig, couleurs_comete=(VERT, ROUGE, JAUNE),
         sep=None, fond=None, marge=0.0):
    x0, y0, x1, y1 = BOITE
    w, h = x1 - x0 + 2 * marge, y1 - y0 + 2 * marge
    out = entete(w, h, ALT, vb=f"{x0 - marge:g} {y0 - marge:g} {w:g} {h:g}")
    if fond:
        out += (f'  <rect x="{x0 - marge:g}" y="{y0 - marge:g}" width="{w:g}" '
                f'height="{h:g}" fill="{fond}"/>\n')
    out += "  " + comete(couleurs_comete, sep) + "\n"
    out += "  " + mot(c_mot) + "\n"
    out += "  " + ong(c_ong) + "\n"
    out += "  " + signature(c_sig) + "\n</svg>\n"
    ecrire(nom, out)


def symbole(nom, fond=None, forme="carre", couleurs=(VERT, ROUGE, JAUNE)):
    """La comète seule (étoile + traînes), recadrée au plus juste."""
    x0, y0, x1, y1 = BOITE_COMETE
    cw, ch = x1 - x0, y1 - y0
    cote = 240.0
    marge = 30.0 if fond else 6.0
    s = (cote - 2 * marge) / max(cw, ch)
    tx = (cote - cw * s) / 2 - x0 * s
    ty = (cote - ch * s) / 2 - y0 * s
    out = entete(cote, cote, "MAFOYA Ong")
    if fond:
        if forme == "rond":
            out += f'  <circle cx="120" cy="120" r="120" fill="{fond}"/>\n'
        else:
            out += f'  <rect width="240" height="240" rx="54" fill="{fond}"/>\n'
    out += (f'  <g transform="translate({tx:.2f},{ty:.2f}) scale({s:.4f})">\n'
            f'  {comete(couleurs)}\n  </g>\n</svg>\n')
    ecrire(nom, out)


def zone_protection(nom):
    """Schéma : marge libre égale à la hauteur du M."""
    x0, y0, x1, y1 = BOITE
    m = CAP
    w, h = (x1 - x0) + 2 * m, (y1 - y0) + 2 * m
    out = entete(w, h, "MAFOYA Ong — zone de protection")
    out += f'  <rect width="{w:g}" height="{h:g}" fill="#F3F6FA"/>\n'
    out += (f'  <rect x="1" y="1" width="{w - 2:g}" height="{h - 2:g}" fill="none" '
            f'stroke="{BLEU}" stroke-width="2" stroke-dasharray="9 7" opacity="0.55"/>\n')
    out += (f'  <rect x="{m:g}" y="{m:g}" width="{x1 - x0:g}" height="{y1 - y0:g}" '
            f'fill="#FFFFFF" stroke="{BLEU}" stroke-width="2" opacity="0.9"/>\n')
    fl = m / 2
    out += (f'  <g stroke="{ROUGE}" stroke-width="2" fill="none">'
            f'<path d="M {fl:g},{m * 0.14:.1f} V {m * 0.86:.1f}"/>'
            f'<path d="M {fl - 6:g},{m * 0.26:.1f} L {fl:g},{m * 0.12:.1f} L {fl + 6:g},{m * 0.26:.1f}"/>'
            f'<path d="M {fl - 6:g},{m * 0.74:.1f} L {fl:g},{m * 0.88:.1f} L {fl + 6:g},{m * 0.74:.1f}"/>'
            f'</g>\n')
    out += "  " + glyphes_places([("= hauteur du M", m + 14)], 600, 26,
                                 m * 0.62, 1.0, ROUGE) + "\n"
    out += (f'  <g transform="translate({m - x0:g},{m - y0:g})">\n'
            f'  {comete()}\n  {mot(BLEU)}\n  {ong(JAUNE)}\n  {signature(ENCRE)}\n'
            f'  </g>\n</svg>\n')
    ecrire(nom, out)


if __name__ == "__main__":
    print("Génération :")
    logo("mafoya-logo.svg", BLEU, JAUNE, ENCRE)
    logo("mafoya-logo-blanc.svg", "#FFFFFF", JAUNE, "#D5DEEA")
    logo("mafoya-logo-monochrome.svg", BLEU_F, BLEU_F, BLEU_F,
         couleurs_comete=(BLEU_F,) * 3, sep="#FFFFFF")
    logo("mafoya-logo-noir.svg", "#111111", "#111111", "#111111",
         couleurs_comete=("#111111",) * 3, sep="#FFFFFF")
    symbole("mafoya-symbole.svg")
    symbole("mafoya-avatar.svg", fond=BLEU_F, forme="rond")
    symbole("mafoya-favicon.svg", fond="#FFFFFF", forme="carre")
    zone_protection("mafoya-zone-protection.svg")
