# -*- coding: utf-8 -*-
"""
CARTE DE REMERCIEMENT — format paysage, bouquet aquarellé
Maison d'honneur de Akouai Santai · Fête de migration

Fond lavé (PIL/numpy) + bouquet et typographie entièrement vectoriels (reportlab).
Sortie : PDF A4 paysage prêt à imprimer, PNG 300 dpi, JPEG allégé.
"""
import math, os, random
import numpy as np
from PIL import Image, ImageFilter
from reportlab.pdfgen import canvas as rl_canvas
from reportlab.lib.units import mm
from reportlab.pdfbase import pdfmetrics
from reportlab.pdfbase.ttfonts import TTFont

random.seed(20260902)
np.random.seed(20260902)

HERE = os.path.dirname(os.path.abspath(__file__))
FONTS = "/root/.claude/skills/synced/70f021c6-8e9b-42f9-bdc1-e50699ea425e_e8680282-a0bc-486c-ac28-e65ed2bb9a7d/canvas-design/canvas-fonts"

# ─────────────────────────────────────────────────────────── page (A4 paysage)
W, H = 297.0, 210.0
def X(x):  return x * mm
def Y(y):  return (H - y) * mm
def P(x, y): return X(x), Y(y)

# ─────────────────────────────────────────────────────────── palette
PAPER_TOP = (0xFF, 0xFE, 0xFD)
PAPER_BOT = (0xFB, 0xF7, 0xF1)

ROSE_L  = (0.945, 0.851, 0.824)      # pétale extérieur
ROSE_M  = (0.875, 0.667, 0.620)
ROSE_D  = (0.757, 0.475, 0.424)
ROSE_C  = (0.612, 0.325, 0.259)      # cœur de rose, terre cuite
CREAM_L = (0.980, 0.957, 0.914)
CREAM_M = (0.929, 0.882, 0.804)
CREAM_D = (0.792, 0.706, 0.580)
SAGE_L  = (0.706, 0.761, 0.659)
SAGE_M  = (0.541, 0.624, 0.506)
SAGE_D  = (0.384, 0.467, 0.361)
OLIVE   = (0.549, 0.533, 0.357)      # le pont entre le feuillage et l'or de la charte

GOLD    = (0.769, 0.641, 0.248)      # charte
INK     = (0.0572, 0.1929, 0.2211)   # charte
RED     = (0.4881, 0.2023, 0.1708)   # charte
INK_SOFT = (0.263, 0.353, 0.376)

# ─────────────────────────────────────────────────────────── polices
def reg(name, path):
    pdfmetrics.registerFont(TTFont(name, path))

for n, f in (("Body", "CrimsonPro-Regular.ttf"), ("BodyIt", "CrimsonPro-Italic.ttf"),
             ("Caps", "ArsenalSC-Regular.ttf"), ("Sans", "InstrumentSans-Regular.ttf"),
             ("SansBd", "InstrumentSans-Bold.ttf")):
    reg(n, os.path.join(FONTS, f))
reg("Script", os.path.join(HERE, "fonts", "GreatVibes-Regular.ttf"))

# ═══════════════════════════════════════════════════════════ 1. LE LOGO
LOGO = os.path.join(HERE, "logo-vases-dhonneur.jpg")
LOGO_CUT, LOGO_TEAL_CUT = 623, 520
LOGO_ASPECT = 1172.0 / (LOGO_CUT - 29)
LOGO_LINES = ("MAISON D'HONNEUR", "DE AKOUAI SANTAI")

def logo_layers(target_w_px):
    """Détoure le logo du blanc et retire sa mention d'origine.

    Un aplat posé sur blanc vérifie C = a·I + (1-a)·1, donc (1-C) = a·(1-I) : la
    direction de l'absorption d'encre ne dépend pas du fondu. On classe chaque
    pixel par cette direction — antialiasing compris — et l'opacité se lit dans
    la norme. Les couleurs de la charte sont conservées telles quelles.
    """
    a = np.asarray(Image.open(LOGO).convert("RGB"), np.float32) / 255.0
    mag = np.linalg.norm(1.0 - a, axis=2)
    ys, xs = np.where(mag > 0.25)
    a = a[ys.min():min(ys.max() + 1, LOGO_CUT), xs.min():xs.max() + 1]

    d = 1.0 - a
    mag = np.linalg.norm(d, axis=2)
    src = np.array([(0.7697, 0.6407, 0.2482), (0.0572, 0.1929, 0.2211),
                    (0.4881, 0.2023, 0.1708)], np.float32)
    sd = 1.0 - src
    sdn = sd / np.linalg.norm(sd, axis=1)[:, None]
    lab = np.argmax((d / np.maximum(mag, 1e-6)[..., None]) @ sdn.T, axis=2)
    alpha = np.clip(mag / np.linalg.norm(sd, axis=1)[lab], 0.0, 1.0)
    alpha[mag < 0.055] = 0.0
    r0 = max(0, LOGO_TEAL_CUT - int(ys.min()))       # l'accent du « É » survit à la coupe
    alpha[r0:][lab[r0:] == 1] = 0.0
    premul = src[lab] * alpha[..., None]

    h, w = alpha.shape
    th = max(1, int(round(target_w_px * h / w)))
    def rs(arr, mode):
        buf = (np.clip(arr, 0.0, 1.0) * 255.0 + 0.5).astype(np.uint8)
        return np.asarray(Image.fromarray(buf, mode).resize((target_w_px, th),
                                                            Image.LANCZOS), np.float32) / 255.0
    return rs(premul, "RGB"), rs(alpha, "L")

# ═══════════════════════════════════════════════════════════ 2. LE FOND LAVÉ
# Des lavis très dilués, posés au pinceau large : ils ne dessinent rien, ils
# réchauffent. Le grain passe par-dessus, si bien que tout partage une matière.
WASHES = (
    #  x,    y,   rx,   ry, rot,  teinte,               force
    ( 34,  70,  64,  80,  0.30, (0.973, 0.882, 0.835), 0.72),
    ( 20, 150,  56,  64, -0.25, (0.969, 0.906, 0.867), 0.62),
    ( 74, 118,  48,  56,  0.55, (0.965, 0.925, 0.871), 0.46),
    (262,  40,  56,  38, -0.35, (0.973, 0.898, 0.847), 0.52),
    (252, 190,  50,  30,  0.20, (0.973, 0.918, 0.878), 0.36),
)

def build_ground(path, dpi=300):
    px_w, px_h = int(round(W / 25.4 * dpi)), int(round(H / 25.4 * dpi))
    yy, xx = np.mgrid[0:px_h, 0:px_w].astype(np.float32)
    u, v = xx / px_w, yy / px_h

    t = np.clip(v * 1.04 - 0.02, 0, 1) ** 0.95
    img = np.zeros((px_h, px_w, 3), np.float32)
    for c in range(3):
        img[..., c] = PAPER_TOP[c] + (PAPER_BOT[c] - PAPER_TOP[c]) * t

    for cx, cy, rx, ry, rot, tint, k in WASHES:
        dx, dy = (u - cx / W) * W, (v - cy / H) * H
        ca, sa = math.cos(rot), math.sin(rot)
        e = np.sqrt(((dx * ca + dy * sa) / rx) ** 2 + ((-dx * sa + dy * ca) / ry) ** 2)
        m = np.clip(1.0 - e, 0, 1) ** 1.5
        m = m * k * (0.80 + 0.20 * np.clip(1.4 - e, 0, 1))
        tgt = np.array(tint, np.float32) * 255.0
        img = img * (1.0 - m[..., None]) + tgt * m[..., None]

    fine = np.random.normal(0, 1.6, (px_h, px_w, 1)).astype(np.float32)
    coarse = np.asarray(Image.fromarray(
        np.clip(np.random.normal(0, 1.0, (px_h // 5, px_w // 5)) * 24 + 128, 0, 255)
        .astype(np.uint8)).resize((px_w, px_h), Image.BICUBIC), np.float32)[..., None]
    img += fine + (coarse - 128.0) / 24.0 * 2.0

    Image.fromarray(np.clip(img, 0, 255).astype(np.uint8), "RGB") \
         .filter(ImageFilter.UnsharpMask(radius=1.4, percent=14, threshold=2)) \
         .save(path, "PNG", optimize=True)
    return path

# ═══════════════════════════════════════════════════════════ 3. LE BOUQUET
def _bez(p0, p1, p2, p3, t):
    mt = 1 - t
    return (mt**3*p0[0] + 3*mt*mt*t*p1[0] + 3*mt*t*t*p2[0] + t**3*p3[0],
            mt**3*p0[1] + 3*mt*mt*t*p1[1] + 3*mt*t*t*p2[1] + t**3*p3[1])

def _ang(p0, p1, p2, p3, t):
    mt = 1 - t
    return math.atan2(3*mt*mt*(p1[1]-p0[1]) + 6*mt*t*(p2[1]-p1[1]) + 3*t*t*(p3[1]-p2[1]),
                      3*mt*mt*(p1[0]-p0[0]) + 6*mt*t*(p2[0]-p1[0]) + 3*t*t*(p3[0]-p2[0]))

def _ctrl(p0, p3, bow):
    dx, dy = p3[0]-p0[0], p3[1]-p0[1]
    n = math.hypot(dx, dy) or 1.0
    nx, ny = -dy/n, dx/n
    return ((p0[0]+dx*0.32+nx*bow, p0[1]+dy*0.32+ny*bow),
            (p0[0]+dx*0.68+nx*bow, p0[1]+dy*0.68+ny*bow))

def leaf(c, x, y, ang, L, Wd, col, alpha=1.0, edge=None, vein=0.0):
    """Feuille en amande, posée sur sa nervure."""
    ca, sa = math.cos(ang), math.sin(ang)
    loc = lambda u, w: (x + u*ca - w*sa, y + u*sa + w*ca)
    p = c.beginPath()
    p.moveTo(*P(*loc(0, 0)))
    p.curveTo(*P(*loc(L*0.26,  Wd)), *P(*loc(L*0.74,  Wd)), *P(*loc(L, 0)))
    p.curveTo(*P(*loc(L*0.74, -Wd)), *P(*loc(L*0.26, -Wd)), *P(*loc(0, 0)))
    p.close()
    c.setFillColorRGB(*col, alpha=alpha)
    if edge:
        c.setStrokeColorRGB(*edge, alpha=alpha * 0.85); c.setLineWidth(0.28)
    c.drawPath(p, stroke=1 if edge else 0, fill=1)
    if vein:
        c.setStrokeColorRGB(*edge, alpha=vein); c.setLineWidth(0.26)
        c.line(*P(*loc(L*0.12, 0)), *P(*loc(L*0.88, 0)))

def eucalyptus(c, x0, y0, x1, y1, bow, n=7, scale=1.0, tone=0, alpha=1.0):
    """Rameau d'eucalyptus : feuilles rondes alternées sur une tige souple."""
    p0, p3 = (x0, y0), (x1, y1)
    p1, p2 = _ctrl(p0, p3, bow)
    pth = c.beginPath(); pth.moveTo(*P(*p0)); pth.curveTo(*P(*p1), *P(*p2), *P(*p3))
    c.setStrokeColorRGB(*SAGE_D, alpha=alpha * 0.75); c.setLineWidth(0.55 * scale)
    c.drawPath(pth, stroke=1, fill=0)
    cols = ((SAGE_L, SAGE_M), (SAGE_M, SAGE_D), (SAGE_L, SAGE_D))[tone % 3]
    for i in range(n):
        t = 0.06 + 0.90 * i / max(n - 1, 1)
        px, py = _bez(p0, p1, p2, p3, t)
        ta = _ang(p0, p1, p2, p3, t)
        side = 1 if i % 2 == 0 else -1
        taper = 1.0 - 0.42 * t
        L = 7.4 * scale * taper
        leaf(c, px, py, ta + side * 1.16, L, L * 0.46,
             cols[i % 2], alpha, edge=SAGE_D, vein=alpha * 0.35)

def olive_sprig(c, x0, y0, x1, y1, bow, n=9, scale=1.0, alpha=1.0):
    """Rameau fin à feuilles lancéolées."""
    p0, p3 = (x0, y0), (x1, y1)
    p1, p2 = _ctrl(p0, p3, bow)
    pth = c.beginPath(); pth.moveTo(*P(*p0)); pth.curveTo(*P(*p1), *P(*p2), *P(*p3))
    c.setStrokeColorRGB(*SAGE_D, alpha=alpha * 0.7); c.setLineWidth(0.42 * scale)
    c.drawPath(pth, stroke=1, fill=0)
    for i in range(n):
        t = 0.08 + 0.88 * i / max(n - 1, 1)
        px, py = _bez(p0, p1, p2, p3, t)
        ta = _ang(p0, p1, p2, p3, t)
        taper = 1.0 - 0.5 * t
        for side in (1, -1):
            leaf(c, px, py, ta + side * 0.92, 6.2*scale*taper, 1.15*scale*taper,
                 SAGE_M if side > 0 else SAGE_D, alpha)

K_ARC = 0.5522847498            # le quart de cercle en Bézier cubique

def ellipse(c, cx, cy, rx, ry, rot):
    ca, sa = math.cos(rot), math.sin(rot)
    loc = lambda x, y: (cx + x*ca - y*sa, cy + x*sa + y*ca)
    p = c.beginPath()
    p.moveTo(*P(*loc(rx, 0)))
    p.curveTo(*P(*loc(rx, ry*K_ARC)),  *P(*loc(rx*K_ARC, ry)),  *P(*loc(0, ry)))
    p.curveTo(*P(*loc(-rx*K_ARC, ry)), *P(*loc(-rx, ry*K_ARC)), *P(*loc(-rx, 0)))
    p.curveTo(*P(*loc(-rx, -ry*K_ARC)),*P(*loc(-rx*K_ARC, -ry)),*P(*loc(0, -ry)))
    p.curveTo(*P(*loc(rx*K_ARC, -ry)), *P(*loc(rx, -ry*K_ARC)), *P(*loc(rx, 0)))
    p.close()
    return p

def _mix(stops, f):
    """Interpole une couleur sur une suite d'arrêts régulièrement espacés."""
    f = min(max(f, 0.0), 1.0) * (len(stops) - 1)
    i = min(int(f), len(stops) - 2)
    u = f - i
    return tuple(stops[i][k] * (1 - u) + stops[i + 1][k] * u for k in range(3))

def rose(c, x, y, r, rot=0.0, tones=None, alpha=1.0):
    """Rose épanouie vue de dessus.

    Trois essais ont échoué avant celui-ci, et chacun disait pourquoi : des
    secteurs partant du centre ne donnent qu'une marguerite ; des bandes
    concentriques, une cible ; des bandes effilées, des lames.

    Ce qui fait lire une rose, c'est l'*enroulement continu* — des pétales
    arrondis qui tournent en se resserrant, chacun recouvrant le précédent, et
    dont le ton descend sans marche du bord clair au cœur. L'angle d'avance est
    l'angle d'or (137,5°) : c'est celui des vraies fleurs, et il garantit qu'aucun
    pétale ne vienne se ranger derrière un autre.
    """
    L, M, D, C = tones or (ROSE_L, ROSE_M, ROSE_D, ROSE_C)
    stops = (L, L, M, D, C)
    PHI = 2.39996323                                      # l'angle d'or, en radians

    for i in range(7):                                    # la corolle extérieure
        a = rot + 2*math.pi/7 * i + 0.3
        c.setFillColorRGB(*L, alpha=alpha)
        c.setStrokeColorRGB(*D, alpha=alpha*0.42); c.setLineWidth(0.28)
        c.drawPath(ellipse(c, x + 0.58*r*math.cos(a), y + 0.58*r*math.sin(a),
                           r*0.46, r*0.39, a), stroke=1, fill=1)

    N = 14
    for j in range(N):
        f = j / (N - 1.0)
        d = r * (0.60 - 0.545 * f)                        # la spirale se resserre
        pr = r * (0.45 - 0.315 * f)
        a = rot + 0.8 + j * PHI
        col = _mix(stops, f ** 0.88)
        c.setFillColorRGB(*col, alpha=alpha)
        c.setStrokeColorRGB(*_mix(stops, min(1.0, f**0.88 + 0.26)), alpha=alpha*0.52)
        c.setLineWidth(max(0.22, 0.32 - 0.10*f))
        c.drawPath(ellipse(c, x + d*math.cos(a), y + d*math.sin(a), pr, pr*0.84, a),
                   stroke=1, fill=1)

    c.setStrokeColorRGB(*C, alpha=alpha*0.85); c.setLineWidth(max(0.30, r*0.036))
    p = c.beginPath()
    for j in range(22):                                   # le cœur, à peine noué
        th = rot + 1.2 + j*0.34
        rr = r * (0.020 + 0.0036*j)
        (p.moveTo if j == 0 else p.lineTo)(*P(x + rr*math.cos(th), y + rr*math.sin(th)))
    c.drawPath(p, stroke=1, fill=0)

def boll(c, x, y, r, rot=0.0, alpha=1.0):
    """Capsule de coton : quatre lobes crème."""
    for i in range(4):
        a = rot + math.pi/2 * i
        c.setFillColorRGB(*(CREAM_L if i % 2 == 0 else CREAM_M), alpha=alpha)
        c.setStrokeColorRGB(*CREAM_D, alpha=alpha*0.6); c.setLineWidth(0.28)
        c.drawPath(ellipse(c, x + 0.44*r*math.cos(a), y + 0.44*r*math.sin(a),
                           r*0.60, r*0.50, a), stroke=1, fill=1)
    c.setFillColorRGB(*CREAM_D, alpha=alpha*0.75)
    c.drawPath(ellipse(c, x, y, r*0.22, r*0.22, 0), stroke=0, fill=1)

def berries(c, x, y, n=5, r=0.85, spread=4.0, col=None, alpha=1.0):
    col = col or OLIVE
    for i in range(n):
        a = i * 2.399
        d = spread * math.sqrt((i + 0.6) / n)
        bx, by = x + d*math.cos(a), y + d*math.sin(a)
        c.setStrokeColorRGB(*SAGE_D, alpha=alpha*0.6); c.setLineWidth(0.26)
        c.line(X(x), Y(y), X(bx), Y(by))
        c.setFillColorRGB(*col, alpha=alpha)
        c.setStrokeColorRGB(*SAGE_D, alpha=alpha*0.5); c.setLineWidth(0.22)
        c.circle(X(bx), Y(by), r*mm, stroke=1, fill=1)

def bouquet(c):
    """La colonne fleurie.

    Le modèle tient sa densité d'un principe simple : une masse serrée contre le
    bord, dont seuls quelques rameaux s'échappent. Les fleurs se chevauchent ;
    l'espace entre elles est comblé par le feuillage, jamais laissé vide.
    """
    # ── feuillage de fond : court, dense, incliné vers la droite
    for x0, y0, x1, y1, bow, n, sc, tone in (
            (30,  52,  76,   2, -11, 6, 1.00, 0), (26,  74,  84,  40,  13, 7, 0.96, 1),
            (24,  96,  88,  84, -12, 7, 1.00, 0), (30, 120,  86, 106,  12, 7, 0.94, 2),
            (28, 142,  80, 148, -11, 6, 0.98, 1), (26, 162,  72, 196,  12, 6, 0.94, 0),
            (16,  30, -12,  -8,   8, 5, 0.92, 2), (12, 176, -14, 208,  -8, 5, 0.90, 1),
            (44,  64,  74,  26,  -8, 5, 0.86, 1), (46, 112,  82, 132,   9, 5, 0.86, 2)):
        eucalyptus(c, x0, y0, x1, y1, bow, n=n, scale=sc, tone=tone, alpha=0.96)
    for x0, y0, x1, y1, bow, n, sc in (
            (36,  60,  90,  22,  -9, 7, 0.95), (32, 100,  92,  70,  11, 8, 0.92),
            (38, 132,  90, 160, -10, 7, 0.92), (10,  86, -18,  56,   9, 5, 0.86),
            (14, 146, -16, 178,  -9, 5, 0.86), (48,  88,  86, 100,  -7, 5, 0.82)):
        olive_sprig(c, x0, y0, x1, y1, bow, n=n, scale=sc, alpha=0.94)

    berries(c, 70, 26, 6, 0.85, 5.0)
    berries(c, 78, 92, 5, 0.78, 4.4, CREAM_D)
    berries(c, 66, 150, 6, 0.82, 4.8)
    berries(c, 52,  6, 5, 0.75, 4.0, CREAM_D)
    berries(c, 60, 188, 5, 0.78, 4.2)

    # ── capsules crème, glissées dans les creux
    for x, y, r, rot in ((58, 44, 5.4, 0.30), (62, 96, 4.8, 0.75), (16, 196, 5.6, 0.15),
                         (50, 146, 4.6, 0.50), (40, 12, 4.4, 0.9), (6, 66, 5.0, 0.4)):
        boll(c, x, y, r, rot, 0.98)

    # ── les roses, du fond vers l'avant ; elles se chevauchent
    rose(c, 52,  26, 13.0, 0.55, (CREAM_L, CREAM_M, CREAM_D, OLIVE), 0.99)
    rose(c, 30, 168, 15.0, 1.10, (CREAM_L, CREAM_M, CREAM_D, OLIVE), 0.99)
    rose(c,  6,  96, 17.0, 2.05, (CREAM_L, CREAM_M, CREAM_D, OLIVE), 0.99)
    rose(c, 26,  58, 24.0, 0.20)
    rose(c, 12, 122, 19.0, 1.35)
    rose(c, 47, 108, 14.5, 2.20)
    rose(c, 38, 196, 13.0, 0.80)

    berries(c, 34, 118, 5, 0.72, 3.8, CREAM_D)
    boll(c, 72, 128, 4.2, 0.6, 0.96)
    boll(c, 30, 84, 4.0, 0.2, 0.96)

    # ── feuilles de premier plan, pour l'aplomb
    for x, y, a, L in ((56, 60, -0.72, 15.0), (60, 122, 0.32, 13.0), (44, 88, -1.50, 12.0),
                       (34, 146, 0.95, 13.5), (20, 10, 1.25, 12.0), (30, 208, -1.10, 12.5),
                       (2, 44, -0.35, 13.0), (2, 150, 0.40, 12.5), (64, 168, 0.15, 11.5)):
        leaf(c, x, y, a, L, L*0.30, SAGE_M, 0.98, edge=SAGE_D, vein=0.42)

# ═══════════════════════════════════════════════════════════ 4. LE TEXTE
BODY = [
    [("Au lendemain de cette magnifique fête de migration, ", "Body"),
     ("la Maison d'honneur de Akouai Santai", "BodyIt"),
     (" vous adresse ses sincères et profonds remerciements pour votre présence, "
      "votre disponibilité et votre participation.", "Body")],
    [("Votre présence a largement contribué à faire de cette célébration un moment "
      "exceptionnel de joie, de partage, de fraternité et de convivialité. Chacun de vous, "
      "par sa présence, ses sourires, ses encouragements et sa bonne humeur, a apporté "
      "une touche particulière à cette belle rencontre.", "Body")],
    [("Nous sommes profondément reconnaissants envers vous : votre générosité et votre "
      "esprit d'unité sont dignes d'admiration.", "Body")],
    [("Que Dieu vous rende au centuple tous vos efforts, qu'Il vous bénisse abondamment, "
      "vous accompagne dans vos projets et fasse de cette nouvelle saison une saison de "
      "grâce, de faveur, de réussite et de distinction.", "Body")],
]

def adv(s, f, sz, cs=0.0): return pdfmetrics.stringWidth(s, f, sz) + cs * len(s)
def vis(s, f, sz, cs=0.0): return pdfmetrics.stringWidth(s, f, sz) + cs * max(len(s)-1, 0)

def draw_tracked(c, s, font, size, cx, y, track, rgb, alpha=1.0, align="c"):
    w = vis(s, font, size, track)
    x = X(cx) - w/2.0 if align == "c" else (X(cx) if align == "l" else X(cx) - w)
    t = c.beginText(); t.setTextOrigin(x, Y(y)); t.setFont(font, size)
    t.setCharSpace(track); t.setFillColorRGB(*rgb, alpha=alpha); t.textOut(s)
    t.setCharSpace(0); c.drawText(t)
    return w

def tokenize(runs):
    words, frag = [], []
    for txt, fnt in runs:
        for ch in txt:
            if ch == " ":
                if frag: words.append(frag); frag = []
            elif frag and frag[-1][1] == fnt: frag[-1][0] += ch
            else: frag.append([ch, fnt])
    if frag: words.append(frag)
    return [[t, f, False, j > 0] for w in words for j, (t, f) in enumerate(w)]

def group_words(tokens):
    units = []
    for tok in tokens:
        if tok[3] and units: units[-1].append(tok)
        else: units.append([tok])
    return units

def layout_paragraph(tokens, size, measure):
    target, sp = measure * mm, pdfmetrics.stringWidth(" ", "Body", size)
    lines, cur, w = [], [], 0.0
    for unit in group_words(tokens):
        uw = sum(pdfmetrics.stringWidth(t[0], t[1], size) for t in unit)
        gap = 0.0 if not cur else sp
        if cur and w + gap + uw > target:
            lines.append(cur); cur, w = list(unit), uw
        else:
            cur.extend(unit); w += gap + uw
    if cur: lines.append(cur)
    return lines

def line_metrics(line, size):
    w, gaps = 0.0, 0
    for i, tok in enumerate(line):
        w += pdfmetrics.stringWidth(tok[0], tok[1], size)
        if i and not tok[3]:
            w += pdfmetrics.stringWidth(" ", "Body", size); gaps += 1
    return w, gaps

def draw_body(c, x0, top, bottom, measure, lo=900, hi=1500):
    """Le corps se calcule d'après la boîte qui l'accueille, jamais l'inverse."""
    box, best = bottom - top, None
    for st in range(hi, lo, -5):
        size = st / 100.0
        lead = size * 1.545 / mm
        paras = [layout_paragraph(tokenize(p), size, measure) for p in BODY]
        n = sum(len(p) for p in paras)
        need = (n-1)*lead + lead*0.60*(len(paras)-1) + size/mm*0.72
        if need <= box:
            best = (size, lead, lead*0.60, paras, need); break
    if best is None:
        raise SystemExit("Le corps de lettre ne tient pas dans la boite impartie.")
    size, lead, pgap, paras, need = best
    y = top + size/mm*0.72 + (box - need)/2.0
    sp = pdfmetrics.stringWidth(" ", "Body", size)
    for lines in paras:
        for li, line in enumerate(lines):
            nat, gaps = line_metrics(line, size)
            ws = 0.0
            if li != len(lines)-1 and gaps:
                cand = (measure*mm - nat) / gaps
                ws = cand if 0 < cand <= size*0.34 else 0.0
            t = c.beginText(); t.setCharSpace(0)
            t.setTextOrigin(X(x0), Y(y)); t.setFillColorRGB(*INK, alpha=0.95)
            cur_font, cx = None, X(x0)
            for i, tok in enumerate(line):
                if i and not tok[3]:
                    cx += sp + ws; t.setTextOrigin(cx, Y(y)); cur_font = None
                if tok[1] != cur_font:
                    t.setFont(tok[1], size); cur_font = tok[1]
                t.textOut(tok[0]); cx += pdfmetrics.stringWidth(tok[0], tok[1], size)
            c.drawText(t)
            y += lead
        y += pgap
    return size

# ═══════════════════════════════════════════════════════════ 5. LA CARTE
COL_X0, COL_X1 = 116.0, 285.0            # colonne de texte
COL_CX = (COL_X0 + COL_X1) / 2.0
COL_W = COL_X1 - COL_X0

def build(pdf_path):
    ground = os.path.join(HERE, "_fond_carte.png")
    build_ground(ground)

    c = rl_canvas.Canvas(pdf_path, pagesize=(W*mm, H*mm), pageCompression=1)
    c.setTitle("Carte de remerciement — Maison d'honneur de Akouai Santai")
    c.setAuthor("Maison d'honneur de Akouai Santai")
    c.setSubject("Remerciements — Fête de migration")
    c.drawImage(ground, 0, 0, width=W*mm, height=H*mm, mask=None)

    bouquet(c)

    # ── le logo, en tête : la ligne d'appel ayant disparu, la marque prend le haut
    LW = 26.0
    lp, la = logo_layers(int(round(LW / W * 2400)))
    tmp = os.path.join(HERE, "_logo_carte.png")
    rgba = np.dstack([np.where(la[..., None] > 1e-4, lp / np.maximum(la[..., None], 1e-4), 0.0),
                      la[..., None]])
    Image.fromarray((np.clip(rgba, 0, 1)*255 + 0.5).astype(np.uint8), "RGBA").save(tmp)
    lh = LW / LOGO_ASPECT
    c.drawImage(tmp, X(COL_CX - LW/2), Y(10.0 + lh), width=LW*mm, height=lh*mm, mask='auto')
    draw_tracked(c, "MAISON D'HONNEUR DE AKOUAI SANTAI", "SansBd", 8.0, COL_CX,
                 10.0 + lh + 5.4, 1.5, INK, 1.0)

    # ── Remerciement, à l'anglaise
    k = pdfmetrics.stringWidth("Remerciement", "Script", 1000.0) / 1000.0
    ssize = 148.0 * mm / k
    c.setFont("Script", ssize); c.setFillColorRGB(*INK, alpha=1.0)
    c.drawString(X(COL_CX) - ssize*k/2.0, Y(61.5), "Remerciement")

    # ── le cœur, entre deux filets
    hy = 73.0
    c.setStrokeColorRGB(*GOLD, alpha=0.6); c.setLineWidth(0.34)
    c.line(X(COL_CX - 52), Y(hy), X(COL_CX - 8.0), Y(hy))
    c.line(X(COL_CX + 8.0), Y(hy), X(COL_CX + 52), Y(hy))
    u = 2.3
    q = lambda ax, ay: P(COL_CX + ax*u*1.02, hy - ay*u)
    p = c.beginPath(); p.moveTo(*q(0, -1.0))
    p.curveTo(*q(-0.58, -0.42), *q(-1.06, 0.00), *q(-1.06, 0.34))
    p.curveTo(*q(-1.06,  0.74), *q(-0.70, 1.00), *q(-0.38, 1.00))
    p.curveTo(*q(-0.15,  1.00), *q(-0.03, 0.88), *q( 0.00, 0.72))
    p.curveTo(*q( 0.03,  0.88), *q( 0.15, 1.00), *q( 0.38, 1.00))
    p.curveTo(*q( 0.70,  1.00), *q( 1.06, 0.74), *q( 1.06, 0.34))
    p.curveTo(*q( 1.06,  0.00), *q( 0.58, -0.42), *q( 0.00, -1.00))
    p.close(); c.setFillColorRGB(*RED, alpha=0.92); c.drawPath(p, stroke=0, fill=1)
    for sgn in (-1, 1):
        leaf(c, COL_CX + sgn*4.2, hy, 0.0 if sgn > 0 else math.pi, 3.2, 0.9, SAGE_M, 0.95)

    # ── la lettre
    draw_body(c, COL_X0, 79.0, 162.0, COL_W)

    # ── la signature : la qualité au filet, le nom en grand
    c.setStrokeColorRGB(*GOLD, alpha=0.55); c.setLineWidth(0.32)
    tw = draw_tracked(c, "PASTEUR", "Sans", 10.5, COL_CX, 173.0, 3.4, INK_SOFT, 0.95)
    for sgn in (-1, 1):
        x1 = COL_CX + sgn * (tw/mm/2.0 + 6.0)
        c.line(X(x1), Y(171.0), X(COL_CX + sgn * 62.0), Y(171.0))

    # Le nom de famille quitte l'anglaise : son « A » à boucle se confond avec un
    # « U », et un patronyme ne se devine pas. Capitales droites, donc — et leur
    # corps est calé sur la hauteur de capitale de l'anglaise, non sur son corps,
    # faute de quoi les deux écritures ne se tiendraient pas sur la même ligne.
    GIVEN, FAMILY = "Philippe Kouadio", "AGO"
    cap_s = pdfmetrics.getFont("Script").face.capHeight / 1000.0
    cap_f = pdfmetrics.getFont("SansBd").face.capHeight / 1000.0
    ratio = 0.62 * cap_s / cap_f
    ks = pdfmetrics.stringWidth(GIVEN, "Script", 1000.0) / 1000.0
    kf = pdfmetrics.stringWidth(FAMILY, "SansBd", 1000.0) / 1000.0
    GAP, TRACK = 0.24, 0.13   # la lettre de sortie de l'anglaise réclame de l'air
    nsize = 140.0 * mm / (ks + GAP + ratio * (kf + TRACK * (len(FAMILY) - 1)))
    fsize = nsize * ratio
    w_given = nsize * ks
    w_family = fsize * kf + fsize * TRACK * (len(FAMILY) - 1)
    x0 = X(COL_CX) - (w_given + nsize * GAP + w_family) / 2.0

    c.setFont("Script", nsize); c.setFillColorRGB(*INK, alpha=1.0)
    c.drawString(x0, Y(194.0), GIVEN)
    t = c.beginText()
    t.setTextOrigin(x0 + w_given + nsize * GAP, Y(194.0))
    t.setFont("SansBd", fsize); t.setCharSpace(fsize * TRACK)
    t.setFillColorRGB(*INK, alpha=1.0); t.textOut(FAMILY)
    t.setCharSpace(0); c.drawText(t)

    c.showPage(); c.save()
    os.remove(ground); os.remove(tmp)
    return pdf_path

if __name__ == "__main__":
    out = build(os.path.join(HERE, "carte-remerciement.pdf"))
    import pymupdf
    d = pymupdf.open(out)
    d[0].get_pixmap(dpi=300).save(os.path.join(HERE, "carte-remerciement.png"))
    Image.open(os.path.join(HERE, "carte-remerciement.png")).convert("RGB").save(
        os.path.join(HERE, "carte-remerciement-partage.jpg"),
        "JPEG", quality=93, subsampling=0, optimize=True, progressive=True)
    for f in ("carte-remerciement.pdf", "carte-remerciement.png", "carte-remerciement-partage.jpg"):
        print(f"  {f:36} {os.path.getsize(os.path.join(HERE, f))/1e6:6.1f} Mo")
