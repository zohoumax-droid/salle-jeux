"""Relève la géométrie du logo d'origine (scan redressé) et en tire des tracés propres.

Sortie : formes.json — étoile (polygone à sommets aiguisés), traînes rouge et
verte (contours lissés en courbes de Bézier), le tout dans le repère du scan
redressé (1 unité = 1 px du scan).
"""
import json
import math
import os

import numpy as np
from PIL import Image
from scipy import ndimage
from skimage import measure

ICI = os.path.dirname(os.path.abspath(__file__))
SCAN = os.path.join(ICI, "logo-origine.jpg")
INCLINAISON = 0.66      # degrés : redressement du scan (le logo est horizontal)
PAPIER = (155, 156, 161)


def masques():
    """Scan redressé -> un masque binaire par couleur d'encre."""
    im = Image.open(SCAN).convert("RGB").rotate(
        INCLINAISON, resample=Image.BICUBIC, fillcolor=PAPIER)
    a = np.asarray(im).astype(int)
    R, G, B = a[:, :, 0], a[:, :, 1], a[:, :, 2]
    encre = np.abs(a - np.array(PAPIER)).sum(2) > 75
    jaune = encre & (R > 110) & (G > 95) & (R - B > 55)
    rouge = encre & (R - G > 45) & (R - B > 40)
    bleu = encre & (B - R > 40) & (B > 95) & (B - G > 25)
    vert = encre & (G - R > 18) & (G - B > -8) & (R < 120) & (~rouge) & (~bleu)
    return dict(jaune=jaune, rouge=rouge, vert=vert, bleu=bleu), im


# --------------------------------------------------------------- utilitaires
def plus_grande_composante(mask):
    lab, n = ndimage.label(mask)
    if n <= 1:
        return mask
    tailles = ndimage.sum(mask, lab, range(1, n + 1))
    return lab == (1 + int(np.argmax(tailles)))


def contour_net(mask, fermeture=5):
    mk = plus_grande_composante(mask)
    if fermeture:
        mk = ndimage.binary_closing(mk, np.ones((fermeture, fermeture)))
    mk = ndimage.binary_fill_holes(mk)
    cs = measure.find_contours(mk.astype(float), 0.5)
    c = max(cs, key=len)                      # (y, x)
    return np.column_stack([c[:, 1], c[:, 0]])  # -> (x, y)


def simplifier(pts, tol):
    p = measure.approximate_polygon(np.column_stack([pts[:, 1], pts[:, 0]]), tol)
    return np.column_stack([p[:, 1], p[:, 0]])


def ajuste_droite(pts):
    """Droite des moindres carrés -> (point, direction unitaire)."""
    c = pts.mean(0)
    u, s, vt = np.linalg.svd(pts - c)
    d = vt[0]
    return c, d / np.linalg.norm(d)


def intersection(p1, d1, p2, d2):
    a = np.array([[d1[0], -d2[0]], [d1[1], -d2[1]]])
    if abs(np.linalg.det(a)) < 1e-9:
        return None
    t = np.linalg.solve(a, p2 - p1)
    return p1 + t[0] * d1


FRANCHISE = 0.55        # part de la pointe théorique restituée (0 = contour brut)


# ------------------------------------------------------------------- étoile
def etoile_aiguisee(mask):
    """Sommets de l'étoile : les arêtes du scan sont prolongées jusqu'à leur
    intersection, ce qui restitue des pointes franches malgré le flou."""
    c = contour_net(mask)
    cx, cy = c[:, 0].mean(), c[:, 1].mean()
    ang = np.degrees(np.arctan2(-(c[:, 1] - cy), c[:, 0] - cx)) % 360
    rad = np.hypot(c[:, 0] - cx, c[:, 1] - cy)

    # rayon max/min par secteur -> 5 pointes, 5 creux
    prof = np.full(360, np.nan)
    for a, r in zip(ang, rad):
        i = int(a) % 360
        if np.isnan(prof[i]) or r > prof[i]:
            prof[i] = r
    idx = np.arange(360)
    ok = ~np.isnan(prof)
    prof = np.interp(idx, idx[ok], prof[ok], period=360)

    def extremes(f, cmp):
        res = [i for i in range(360)
               if cmp(f[i], [f[(i + d) % 360] for d in range(-14, 15)])]
        grp = []
        cur = [res[0]]
        for a, b in zip(res, res[1:]):
            if b - a <= 4:
                cur.append(b)
            else:
                grp.append(cur)
                cur = [b]
        grp.append(cur)
        if len(grp) > 1 and (grp[0][0] + 360 - grp[-1][-1]) <= 4:
            grp[0] = [v - 360 for v in grp[-1]] + grp[0]
            grp.pop()
        return [np.mean(g) % 360 for g in grp]

    pics = extremes(prof, lambda v, f: v >= max(f) - 1e-9)
    creux = extremes(prof, lambda v, f: v <= min(f) + 1e-9)
    assert len(pics) == 5 and len(creux) == 5, (pics, creux)

    # index du contour le plus proche d'un angle donné
    def idx_angle(a):
        d = np.abs((ang - a + 180) % 360 - 180)
        return int(np.argmin(d))

    ipics = sorted(idx_angle(a) for a in pics)
    icreux = sorted(idx_angle(a) for a in creux)

    n = len(c)

    def bord(a, b):
        """Points du contour entre deux repères, extrémités écartées."""
        ids = [k % n for k in range(a, b)]
        m = len(ids)
        return c[[ids[k] for k in range(int(m * 0.18), int(m * 0.82))]]

    def aiguise(i, avant, apres):
        """Prolonge les deux bords adjacents jusqu'à leur intersection.
        L'impression émousse les pointes et comble les creux : on restitue
        une part `FRANCHISE` de l'angle théorique."""
        e1, e2 = bord(avant, i), bord(i, apres)
        if len(e1) < 4 or len(e2) < 4:
            return c[i]
        p1, d1 = ajuste_droite(e1)
        p2, d2 = ajuste_droite(e2)
        x = intersection(p1, d1, p2, d2)
        if x is None or np.linalg.norm(x - c[i]) > 30:
            return c[i]
        return c[i] + FRANCHISE * (x - c[i])

    sommets = []
    for ip in ipics:            # pointes : encadrées par deux creux
        av = max([j for j in icreux if j < ip], default=max(icreux) - n)
        ap = min([j for j in icreux if j > ip], default=min(icreux) + n)
        sommets.append((ip, aiguise(ip, av, ap)))

    creux_pts = []
    for ic in icreux:           # creux : encadrés par deux pointes
        av = max([j for j in ipics if j < ic], default=max(ipics) - n)
        ap = min([j for j in ipics if j > ic], default=min(ipics) + n)
        creux_pts.append((ic, aiguise(ic, av, ap)))
    tous = sorted(sommets + creux_pts, key=lambda t: t[0])
    return [[round(float(p[0]), 1), round(float(p[1]), 1)] for _, p in tous]


# --------------------------------------------------------- traînes (rubans)
def coin_indices(poly):
    """Les deux sommets les plus « pointus » d'un ruban : ses extrémités."""
    n = len(poly)
    angles = []
    for i in range(n):
        a, b, c_ = poly[(i - 1) % n], poly[i], poly[(i + 1) % n]
        v1, v2 = a - b, c_ - b
        cos = np.dot(v1, v2) / (np.linalg.norm(v1) * np.linalg.norm(v2) + 1e-9)
        angles.append(math.degrees(math.acos(max(-1, min(1, cos)))))
    return sorted(sorted(range(n), key=lambda i: angles[i])[:2])


def bezier_lisse(poly, coins, ferme=True, tension=0.42):
    """Catmull-Rom -> cubiques, avec angles vifs conservés aux coins."""
    n = len(poly)
    d = [f"M {poly[0][0]:.1f},{poly[0][1]:.1f}"]
    for i in range(n if ferme else n - 1):
        p0, p1 = poly[(i - 1) % n], poly[i]
        p2, p3 = poly[(i + 1) % n], poly[(i + 2) % n]
        c1 = p1 + (p2 - p0) * tension / 3 * (0 if i in coins else 1)
        c2 = p2 - (p3 - p1) * tension / 3 * (0 if (i + 1) % n in coins else 1)
        d.append(f"C {c1[0]:.1f},{c1[1]:.1f} {c2[0]:.1f},{c2[1]:.1f} "
                 f"{p2[0]:.1f},{p2[1]:.1f}")
    return " ".join(d) + (" Z" if ferme else "")


def profil(mask, axe):
    """Ligne médiane et demi-largeur du ruban, coupe par coupe."""
    idx, cen, dem = [], [], []
    n = mask.shape[0] if axe == "y" else mask.shape[1]
    for i in range(n):
        ligne = mask[i] if axe == "y" else mask[:, i]
        w = np.nonzero(ligne)[0]
        if len(w) == 0:
            continue
        idx.append(i)
        cen.append((w.min() + w.max()) / 2)
        dem.append((w.max() - w.min() + 1) / 2)
    return np.array(idx, float), np.array(cen), np.array(dem)


def ruban(mask, axe, deg_centre=3, deg_larg=3, pointe_debut=False,
          pointe_fin=True, marge=0.0, marge_fin=None, n=28):
    """Ruban lissé : médiane et largeur ajustées par polynômes, extrémités
    effilées. Restitue la traîne sans les tremblements du scan."""
    t, c, d = profil(mask, axe)
    # bords bruités sur 2 coupes : on les écarte de l'ajustement
    t, c, d = t[2:-2], c[2:-2], d[2:-2]
    pc = np.polyfit(t, c, deg_centre)
    pd = np.polyfit(t, d, deg_larg)
    t0, t1 = t[0] - marge, t[-1] + (marge if marge_fin is None else marge_fin)
    ts = np.linspace(t0, t1, n)
    cs, ds = np.polyval(pc, ts), np.clip(np.polyval(pd, ts), 0.4, None)
    # effilage des extrémités
    u = (ts - t0) / (t1 - t0)
    if pointe_debut:
        ds *= np.clip(u / 0.10, 0, 1)
    if pointe_fin:
        ds *= np.clip((1 - u) / 0.10, 0, 1)
    if axe == "y":
        g = np.column_stack([cs - ds, ts])
        dte = np.column_stack([cs + ds, ts])
    else:
        g = np.column_stack([ts, cs - ds])
        dte = np.column_stack([ts, cs + ds])
    poly = np.vstack([g, dte[::-1]])
    coins = [0, len(g) - 1, len(g), len(poly) - 1]
    return bezier_lisse(poly, coins, tension=0.30)


def aiguiser(poly, i, portee=3, franchise=0.7):
    """Prolonge les deux bords qui se rejoignent en poly[i] jusqu'à leur
    intersection : restitue une pointe fine là où le scan est émoussé."""
    n = len(poly)
    av = np.array([poly[(i - k) % n] for k in range(1, portee + 1)])
    ap = np.array([poly[(i + k) % n] for k in range(1, portee + 1)])
    p1, d1 = ajuste_droite(np.vstack([av, [poly[i]]]))
    p2, d2 = ajuste_droite(np.vstack([[poly[i]], ap]))
    x = intersection(p1, d1, p2, d2)
    if x is None or np.linalg.norm(x - poly[i]) > 25:
        return poly[i]
    return poly[i] + franchise * (x - poly[i])


def traine(mask, tol=1.2):
    poly = simplifier(contour_net(mask, fermeture=3), tol)
    if np.allclose(poly[0], poly[-1]):
        poly = poly[:-1]
    coins = coin_indices(poly)
    for i in coins:
        poly[i] = aiguiser(poly, i)
    return bezier_lisse(poly, coins)


if __name__ == "__main__":
    m, scan = masques()
    scan.save(os.path.join(ICI, "scan-redresse.png"))
    etoile_mask = m["jaune"].copy()
    etoile_mask[:, 320:] = False

    formes = {
        "etoile": etoile_aiguisee(etoile_mask),
        # la traîne rouge naît sous l'étoile (pointe fine) et s'efface à droite
        "rouge": ruban(m["rouge"], "x", pointe_debut=True, pointe_fin=True,
                       marge=2, marge_fin=6),
        # la traîne verte part de dessous l'étoile et s'effile vers le bas
        "vert": ruban(m["vert"], "y", pointe_debut=False, pointe_fin=True,
                      marge=2, marge_fin=9),
    }
    with open(os.path.join(ICI, "formes.json"), "w") as f:
        json.dump(formes, f, indent=1)
    print("étoile :", formes["etoile"])
    print("\nrouge :", formes["rouge"][:120], "...")
    print("\nvert  :", formes["vert"][:120], "...")
