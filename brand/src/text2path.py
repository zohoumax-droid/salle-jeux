"""Conversion du lettrage en courbes, avec placement au relevé.

Le logo d'origine est composé à la main : les lettres n'ont pas l'approche
régulière d'une police. On repose donc chaque lettre à la position mesurée
sur le scan, avec l'étirement horizontal du lettrage d'origine.
"""
import os

from fontTools.misc.transform import Transform
from fontTools.pens.boundsPen import BoundsPen
from fontTools.pens.svgPathPen import SVGPathPen
from fontTools.pens.transformPen import TransformPen
from fontTools.ttLib import TTFont

ICI = os.path.dirname(os.path.abspath(__file__))
FONTS = os.path.join(ICI, "package", "files")   # cf. README : npm pack @fontsource/poppins

_CACHE = {}


def _police(graisse, italique):
    cle = (graisse, italique)
    if cle not in _CACHE:
        style = "italic" if italique else "normal"
        f = TTFont(os.path.join(FONTS, f"poppins-latin-{graisse}-{style}.woff"))
        _CACHE[cle] = (f, f["head"].unitsPerEm, f.getBestCmap(), f.getGlyphSet(),
                       f["OS/2"].sCapHeight / f["head"].unitsPerEm)
    return _CACHE[cle]


def _boite(gs, nom):
    bp = BoundsPen(gs)
    gs[nom].draw(bp)
    return bp.bounds            # None pour l'espace


def _mesures(txt, graisse, italique):
    """(avances, lsb du premier signe, rsb du dernier) en em."""
    f, upm, cmap, gs, cap = _police(graisse, italique)
    avances, lsb, rsb = [], 0.0, 0.0
    for i, ch in enumerate(txt):
        g = cmap[ord(ch)]
        adv = f["hmtx"][g][0] / upm
        avances.append(adv)
        b = _boite(gs, g)
        if i == 0:
            lsb = (b[0] / upm) if b else 0.0
        if i == len(txt) - 1:
            rsb = (adv - b[2] / upm) if b else 0.0
    return avances, lsb, rsb


def largeur_texte(txt, graisse, cap_cible, kx=1.0, approche=0.0, italique=False):
    """Largeur d'encre du texte, à la hauteur de capitale demandée."""
    f, upm, cmap, gs, cap = _police(graisse, italique)
    s = cap_cible / cap
    avances, lsb, rsb = _mesures(txt, graisse, italique)
    em = sum(avances) + approche * (len(txt) - 1) - lsb - rsb
    return kx * s * em


def _approche_pour(txt, graisse, cap_cible, kx, largeur_cible, italique):
    f, upm, cmap, gs, cap = _police(graisse, italique)
    s = cap_cible / cap
    avances, lsb, rsb = _mesures(txt, graisse, italique)
    nat = sum(avances) - lsb - rsb
    n = len(txt) - 1
    return (largeur_cible / (kx * s) - nat) / n if n else 0.0


def glyphes_places(elements, graisse, cap_cible, ligne_base, kx, couleur,
                   italique=False, largeur_cible=None, approche=0.0):
    """Un <path> unique regroupant tous les signes.

    `elements` : liste de (texte, x du début d'encre). Chaque texte est posé
    pour que son encre commence exactement à ce x.
    """
    f, upm, cmap, gs, cap = _police(graisse, italique)
    s = cap_cible / cap
    stylo = SVGPathPen(gs, ntos=lambda v: f"{v:.2f}")
    for txt, x_encre in elements:
        tr = approche
        if largeur_cible is not None and len(txt) > 1:
            tr = _approche_pour(txt, graisse, cap_cible, kx, largeur_cible, italique)
        avances, lsb, _ = _mesures(txt, graisse, italique)
        stylo_x = x_encre - kx * s * lsb
        for ch, adv in zip(txt, avances):
            g = cmap[ord(ch)]
            t = Transform(kx * s / upm, 0, 0, -s / upm, stylo_x, ligne_base)
            gs[g].draw(TransformPen(stylo, t))
            stylo_x += kx * s * (adv + tr)
    return f'<path d="{stylo.getCommands()}" fill="{couleur}"/>'


def boite_glyphes(elements, graisse, cap_cible, ligne_base, kx,
                  italique=False, largeur_cible=None, approche=0.0):
    """Boîte d'encre (x0, y0, x1, y1) d'un bloc posé par glyphes_places."""
    f, upm, cmap, gs, cap = _police(graisse, italique)
    s = cap_cible / cap
    x0 = y0 = 1e9
    x1 = y1 = -1e9
    for txt, x_encre in elements:
        tr = approche
        if largeur_cible is not None and len(txt) > 1:
            tr = _approche_pour(txt, graisse, cap_cible, kx, largeur_cible, italique)
        avances, lsb, _ = _mesures(txt, graisse, italique)
        stylo_x = x_encre - kx * s * lsb
        for ch, adv in zip(txt, avances):
            b = _boite(gs, cmap[ord(ch)])
            if b:
                x0 = min(x0, stylo_x + kx * s * b[0] / upm)
                x1 = max(x1, stylo_x + kx * s * b[2] / upm)
                y0 = min(y0, ligne_base - s * b[3] / upm)
                y1 = max(y1, ligne_base - s * b[1] / upm)
            stylo_x += kx * s * (adv + tr)
    return x0, y0, x1, y1


if __name__ == "__main__":
    print("largeur MAFOYA :", round(largeur_texte("MAFOYA", 700, 113, 1.382), 1))
    print("largeur M      :", round(largeur_texte("M", 700, 113, 1.382), 1))
