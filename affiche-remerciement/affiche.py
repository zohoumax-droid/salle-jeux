# -*- coding: utf-8 -*-
"""
LUMIÈRE GRAVÉE — Affiche de remerciement
Maison d'honneur de Akouai Santai · Fête de migration

Rendu : fond texturé (PIL/numpy) + gravure et typographie vectorielles (reportlab).
Sortie : PDF A4 (vectoriel, prêt pour l'impression) + PNG 300 dpi.
"""
import math, os, random
import numpy as np
from PIL import Image, ImageFilter
from reportlab.pdfgen import canvas as rl_canvas
from reportlab.lib.units import mm
from reportlab.pdfbase import pdfmetrics
from reportlab.pdfbase.ttfonts import TTFont

random.seed(1771)
np.random.seed(1771)

HERE = os.path.dirname(os.path.abspath(__file__))
FONTS = "/root/.claude/skills/synced/70f021c6-8e9b-42f9-bdc1-e50699ea425e_e8680282-a0bc-486c-ac28-e65ed2bb9a7d/canvas-design/canvas-fonts"

# ─────────────────────────────────────────────────────────── page
W, H = 210.0, 297.0            # mm
ML, MR = 17.0, 17.0            # marges latérales
CW = W - ML - MR               # largeur de composition = 176 mm
CX = W / 2.0

def X(x_mm):  return x_mm * mm
def Y(y_mm):  return (H - y_mm) * mm      # repère « depuis le haut »

# ─────────────────────────────────────────────────────────── palette
# Fond de papier chaud. L'échelle d'or est *inversée* par rapport à une version
# sur fond sombre : ce qui portait le plus de contraste (GOLD_PALE) devient l'or
# le plus dense, ce qui en portait le moins (GOLD_DIM) devient le plus léger.
# La hiérarchie de contraste du dessin est ainsi conservée telle quelle.
PAPER_TOP   = (0xFF, 0xFE, 0xFC)
PAPER_BOT   = (0xF8, 0xF4, 0xEC)
GOLD        = (0.663, 0.510, 0.149)   # #A98226  structure, filets
GOLD_LIGHT  = (0.541, 0.400, 0.082)   # #8A6615  accents appuyés
GOLD_PALE   = (0.443, 0.318, 0.051)   # #71510D  le plus dense
GOLD_DIM    = (0.839, 0.741, 0.510)   # #D6BD82  le plus léger
INK         = (0.0572, 0.1929, 0.2211)  # #0F3138 — le bleu pétrole de la charte
INK_DIM     = (0.353, 0.447, 0.467)
RED         = (0.4881, 0.2023, 0.1708)  # #7C342C — le rouge de la charte

def A(a):
    """Relève les opacités faibles : le papier blanc est moins indulgent que la nuit."""
    return min(1.0, max(0.0, a) ** 0.72)

# ─────────────────────────────────────────────────────────── polices
def reg(name, file):
    pdfmetrics.registerFont(TTFont(name, os.path.join(FONTS, file)))

reg("Display",   "Italiana-Regular.ttf")
reg("Caps",      "ArsenalSC-Regular.ttf")
reg("Body",      "CrimsonPro-Regular.ttf")
reg("BodyIt",    "CrimsonPro-Italic.ttf")
reg("BodyBd",    "CrimsonPro-Bold.ttf")
reg("Voice",     "InstrumentSerif-Italic.ttf")
reg("Mono",      "GeistMono-Regular.ttf")

# ═══════════════════════════════════════════════════════════ 1. LE LOGO
LOGO = os.path.join(HERE, "logo-vases-dhonneur.jpg")
LOGO_W, LOGO_TOP = 78.0, 20.0          # mm

# Les trois encres de la charte. Sur papier, aucune réécriture n'est
# nécessaire : le logo garde exactement ses couleurs d'origine, seul le blanc
# est détouré pour laisser passer le grain du fond.
LOGO_INKS = (
    ((0.7697, 0.6407, 0.2482),) * 2,      # or
    ((0.0572, 0.1929, 0.2211),) * 2,      # bleu pétrole
    ((0.4881, 0.2023, 0.1708),) * 2,      # rouge
)

def logo_layers(target_w_px):
    """Détoure le logo du blanc et le recolore.

    Un aplat posé sur blanc vérifie C = a·I + (1-a)·1, donc (1-C) = a·(1-I) :
    la *direction* de l'absorption d'encre ne dépend pas du fondu. On classe
    chaque pixel par cette direction — antialiasing compris — et l'opacité se
    lit dans la norme. Retourne (RGB prémultiplié, alpha), prêts à composer.
    """
    a = np.asarray(Image.open(LOGO).convert("RGB"), np.float32) / 255.0
    mag = np.linalg.norm(1.0 - a, axis=2)
    ys, xs = np.where(mag > 0.25)                       # recadrage sur l'encre
    a = a[ys.min():ys.max() + 1, xs.min():xs.max() + 1]

    d = 1.0 - a
    mag = np.linalg.norm(d, axis=2)
    src = np.array([i[0] for i in LOGO_INKS], np.float32)
    dst = np.array([i[1] for i in LOGO_INKS], np.float32)
    sd = 1.0 - src
    sdn = sd / np.linalg.norm(sd, axis=1)[:, None]
    lab = np.argmax((d / np.maximum(mag, 1e-6)[..., None]) @ sdn.T, axis=2)
    alpha = np.clip(mag / np.linalg.norm(sd, axis=1)[lab], 0.0, 1.0)
    alpha[mag < 0.055] = 0.0                            # le blanc reste blanc
    premul = dst[lab] * alpha[..., None]

    h, w = alpha.shape
    th = max(1, int(round(target_w_px * h / w)))
    def rs(arr, mode):
        buf = (np.clip(arr, 0.0, 1.0) * 255.0 + 0.5).astype(np.uint8)
        im = Image.fromarray(buf, mode).resize((target_w_px, th), Image.LANCZOS)
        return np.asarray(im, np.float32) / 255.0
    return rs(premul, "RGB"), rs(alpha, "L")

# ═══════════════════════════════════════════════════════════ 2. LE FOND
def build_ground(path, dpi=300):
    px_w = int(round(W / 25.4 * dpi))
    px_h = int(round(H / 25.4 * dpi))
    yy, xx = np.mgrid[0:px_h, 0:px_w].astype(np.float32)
    u = xx / px_w
    v = yy / px_h

    # dégradé de papier
    t = np.clip(v * 1.05 - 0.02, 0, 1) ** 0.95
    img = np.zeros((px_h, px_w, 3), np.float32)
    for c in range(3):
        img[..., c] = PAPER_TOP[c] + (PAPER_BOT[c] - PAPER_TOP[c]) * t

    # vignettage : à peine, et chaud
    ar = px_w / px_h
    dv = np.sqrt(((u - 0.5) * ar) ** 2 + (v - 0.5) ** 2) / 0.78
    img *= (1.0 - 0.038 * np.clip(dv, 0, 1) ** 2.4)[..., None]

    # le logo, posé avant le grain : il partage la matière de la page
    lw = int(round(LOGO_W / W * px_w))
    lp, la = logo_layers(lw)
    lh = la.shape[0]
    x0 = int(round((CX - LOGO_W / 2.0) / W * px_w))
    y0 = int(round(LOGO_TOP / H * px_h))
    sub = img[y0:y0 + lh, x0:x0 + lw]
    img[y0:y0 + lh, x0:x0 + lw] = sub * (1.0 - la[..., None]) + lp * 255.0

    # grain de papier : deux fréquences
    fine = np.random.normal(0, 1.75, (px_h, px_w, 1)).astype(np.float32)
    coarse = np.random.normal(0, 1.0, (px_h // 5, px_w // 5, 1)).astype(np.float32)
    coarse = np.asarray(
        Image.fromarray(np.clip(coarse[..., 0] * 24 + 128, 0, 255).astype(np.uint8))
        .resize((px_w, px_h), Image.BICUBIC), np.float32)[..., None]
    img += fine + (coarse - 128.0) / 24.0 * 2.2

    out = Image.fromarray(np.clip(img, 0, 255).astype(np.uint8), "RGB")
    out = out.filter(ImageFilter.UnsharpMask(radius=1.4, percent=16, threshold=2))
    out.save(path, "PNG", optimize=True)
    return path

# ═══════════════════════════════════════════════════════════ 2. OUTILS
def set_gray_alpha(c, rgb, alpha):
    c.setStrokeColorRGB(*rgb, alpha=A(alpha))

def adv(s, font, size, cs=0.0):
    """Avance réelle du curseur : Tc s'applique après chaque glyphe, dernier compris."""
    return pdfmetrics.stringWidth(s, font, size) + cs * len(s)

def vis(s, font, size, cs=0.0):
    """Largeur optique de la tache d'encre : la gouttière finale ne compte pas."""
    return pdfmetrics.stringWidth(s, font, size) + cs * max(len(s) - 1, 0)

text_w = vis

def draw_tracked(c, s, font, size, cx_mm, y_mm, track, rgb, alpha=1.0, align="c"):
    """Texte interlettré, aligné optiquement."""
    w = vis(s, font, size, track)
    if align == "c":   x = X(cx_mm) - w / 2.0
    elif align == "l": x = X(cx_mm)
    else:              x = X(cx_mm) - w
    t = c.beginText()
    t.setTextOrigin(x, Y(y_mm))
    t.setFont(font, size)
    t.setCharSpace(track)
    t.setFillColorRGB(*rgb, alpha=alpha)
    t.textOut(s)
    t.setCharSpace(0)                                 # Tc survit à BT/ET : toujours le rendre
    c.drawText(t)
    return w

# ═══════════════════════════════════════════════════════════ 3. LES FILETS
def draw_graduated_rule(c, y, half=None, clasp=True, divisions=22):
    """Le filet gradué : un repère d'instrument, interrompu et agrafé au centre."""
    half = half if half is not None else CW / 2.0
    x_l, x_r = CX - half, CX + half
    gap = 8.5 if clasp else 0.0

    c.setLineWidth(0.34); set_gray_alpha(c, GOLD, 0.62)
    if clasp:
        c.line(X(x_l), Y(y), X(CX - gap), Y(y))
        c.line(X(CX + gap), Y(y), X(x_r), Y(y))
    else:
        c.line(X(x_l), Y(y), X(x_r), Y(y))
    c.setLineWidth(0.26); set_gray_alpha(c, GOLD_DIM, 0.55)
    c.line(X(x_l), Y(y + 1.15), X(x_r), Y(y + 1.15))

    for i in range(divisions + 1):                      # graduations
        xm = x_l + 2 * half * i / divisions
        if clasp and abs(xm - CX) < gap + 1.0: continue
        maj = (i % (divisions // 2) == 0)
        c.setLineWidth(0.30 if maj else 0.24)
        set_gray_alpha(c, GOLD_LIGHT if maj else GOLD, 0.60 if maj else 0.30)
        c.line(X(xm), Y(y), X(xm), Y(y - (2.6 if maj else 1.35)))

    for xm in (x_l, x_r):                               # bornes
        c.setLineWidth(0.58); set_gray_alpha(c, GOLD_LIGHT, 0.80)
        c.line(X(xm), Y(y - 2.3), X(xm), Y(y + 2.3))

    if clasp:
        for sgn in (-1, 1):
            c.setLineWidth(0.30); set_gray_alpha(c, GOLD, 0.55)
            c.line(X(CX + sgn * gap), Y(y - 1.3), X(CX + sgn * gap), Y(y + 1.3))
        c.setFillColorRGB(*GOLD_LIGHT, alpha=0.95)
        pth = c.beginPath()
        for i, (ax, ay) in enumerate(((0, -2.5), (1.6, 0), (0, 2.5), (-1.6, 0))):
            (pth.moveTo if i == 0 else pth.lineTo)(X(CX + ax), Y(y + ay))
        pth.close(); c.drawPath(pth, stroke=0, fill=1)
        c.setLineWidth(0.28); set_gray_alpha(c, GOLD, 0.42)
        pth = c.beginPath()
        for i, (ax, ay) in enumerate(((0, -4.3), (2.75, 0), (0, 4.3), (-2.75, 0))):
            (pth.moveTo if i == 0 else pth.lineTo)(X(CX + ax), Y(y + ay))
        pth.close(); c.drawPath(pth, stroke=1, fill=0)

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

def tokenize(runs):
    """Découpe des passages multi-fontes en jetons [texte, fonte, _, lié].

    « lié » marque un fragment qui prolonge le mot précédent sans espace
    (changement de style au milieu d'un mot) : ni gouttière, ni césure de ligne.
    """
    words, frag = [], []
    for txt, fnt in runs:
        for ch in txt:
            if ch == " ":
                if frag:
                    words.append(frag); frag = []
            elif frag and frag[-1][1] == fnt:
                frag[-1][0] += ch
            else:
                frag.append([ch, fnt])
    if frag:
        words.append(frag)
    return [[t, f, False, j > 0] for w in words for j, (t, f) in enumerate(w)]

def group_words(tokens):
    """Regroupe les jetons liés : l'unité insécable de la composition."""
    units = []
    for tok in tokens:
        if tok[3] and units:
            units[-1].append(tok)
        else:
            units.append([tok])
    return units

def layout_paragraph(tokens, size, measure_mm):
    """Composition au fil de l'eau ; on ne coupe jamais à l'intérieur d'un mot."""
    target = measure_mm * mm
    sp = pdfmetrics.stringWidth(" ", "Body", size)
    lines, cur, w = [], [], 0.0
    for unit in group_words(tokens):
        uw = sum(pdfmetrics.stringWidth(t[0], t[1], size) for t in unit)
        gap = 0.0 if not cur else sp
        if cur and w + gap + uw > target:
            lines.append(cur); cur, w = list(unit), uw
        else:
            cur.extend(unit); w += gap + uw
    if cur:
        lines.append(cur)
    return lines

def line_metrics(line, size):
    w, gaps = 0.0, 0
    for i, tok in enumerate(line):
        w += pdfmetrics.stringWidth(tok[0], tok[1], size)
        if i and not tok[3]:
            w += pdfmetrics.stringWidth(" ", "Body", size); gaps += 1
    return w, gaps

def draw_body(c, top_mm, bottom_mm, measure_mm):
    """Ajuste corps et interligne pour remplir exactement la boîte, puis compose.

    La mesure de 159,5 mm n'est pas arbitraire : en simulant cet ajustement pour
    chaque mesure de 148 à 175 mm, c'est celle dont la pire gouttière de
    justification est la plus faible (0,254 em, à 13,60 pt et douze lignes).
    Aucune ligne n'a donc à retomber en drapeau faute de place.
    """
    box = bottom_mm - top_mm
    best = None
    for size_t in range(1620, 830, -5):
        size = size_t / 100.0
        lead = size * 1.545 / mm
        pgap = lead * 0.60
        paras = [layout_paragraph(tokenize(pr), size, measure_mm) for pr in BODY]
        n = sum(len(pr) for pr in paras)
        need = (n - 1) * lead + pgap * (len(paras) - 1) + size / mm * 0.72
        if need <= box:
            best = (size, lead, pgap, paras, need)
            break
    if best is None:
        raise SystemExit("Le corps de lettre ne tient pas dans la boite impartie.")
    size, lead, pgap, paras, need = best
    y = top_mm + size / mm * 0.72 + (box - need) / 2.0
    x0 = CX - measure_mm / 2.0
    sp = pdfmetrics.stringWidth(" ", "Body", size)

    for lines in paras:
        for li, line in enumerate(lines):
            nat, gaps = line_metrics(line, size)
            last = (li == len(lines) - 1)
            extra = measure_mm * mm - nat
            ws = 0.0
            if not last and gaps and extra > 0:
                cand = extra / gaps
                ws = cand if cand <= size * 0.34 else 0.0   # garde-fou : au-dela, le drapeau
            t = c.beginText()
            t.setCharSpace(0)
            t.setTextOrigin(X(x0), Y(y))
            t.setFillColorRGB(*INK, alpha=0.96)
            cur_font, cx_pt = None, X(x0)
            for i, tok in enumerate(line):
                if i and not tok[3]:
                    cx_pt += sp + ws
                    t.setTextOrigin(cx_pt, Y(y))
                    cur_font = None
                if tok[1] != cur_font:
                    t.setFont(tok[1], size)
                    cur_font = tok[1]
                t.textOut(tok[0])
                cx_pt += pdfmetrics.stringWidth(tok[0], tok[1], size)
            c.drawText(t)
            y += lead
        y += pgap
    return size

# ═══════════════════════════════════════════════════════════ 5. LA PAGE
def build(pdf_path):
    ground = os.path.join(HERE, "_fond.png")
    build_ground(ground)

    c = rl_canvas.Canvas(pdf_path, pagesize=(W * mm, H * mm), pageCompression=1)
    c.setTitle("Affiche de remerciement — Maison d'honneur de Akouai Santai")
    c.setAuthor("Maison d'honneur de Akouai Santai")
    c.setSubject("Remerciements — Fête de migration")

    c.drawImage(ground, 0, 0, width=W * mm, height=H * mm, mask=None)

    # ── liseré de page
    c.setLineWidth(0.35); set_gray_alpha(c, GOLD, 0.55)
    c.rect(X(9.0), Y(H - 9.0), (W - 18.0) * mm, (H - 18.0) * mm, stroke=1, fill=0)
    c.setLineWidth(0.6); set_gray_alpha(c, GOLD, 0.5)
    for (cx_, cy_) in ((9.0, 9.0), (W - 9.0, 9.0), (9.0, H - 9.0), (W - 9.0, H - 9.0)):
        c.line(X(cx_ - 2.6), Y(cy_), X(cx_ + 2.6), Y(cy_))
        c.line(X(cx_), Y(cy_ - 2.6), X(cx_), Y(cy_ + 2.6))

    # ── graduation de marge, flanquant le logo
    for xm, sgn in ((ML, 1), (W - MR, -1)):
        k, ym = 0, 24.0
        while ym <= 67.0:
            maj = (k % 4 == 0)
            c.setLineWidth(0.32 if maj else 0.25)
            set_gray_alpha(c, GOLD_LIGHT if maj else GOLD, 0.48 if maj else 0.24)
            c.line(X(xm), Y(ym), X(xm + sgn * (3.4 if maj else 1.7)), Y(ym))
            ym += 6.75; k += 1

    # ── le filet qui sépare la marque de la parole
    draw_graduated_rule(c, 79.5)

    # ── MERCI
    face = pdfmetrics.getFont("Display").face
    cap = face.capHeight / 1000.0
    TRACK_K = 0.150
    k = pdfmetrics.stringWidth("MERCI", "Display", 1000.0) / 1000.0
    size = min(106.0 * mm / (k + 4 * TRACK_K), 20.5 * mm / cap)
    track = size * TRACK_K
    capmm = size * cap / mm
    half_w = vis("MERCI", "Display", size, track) / mm / 2.0
    base = 90.5 + capmm                               # sommet des capitales à 90,5 mm

    draw_tracked(c, "MERCI", "Display", size, CX, base, track, INK, 1.0)

    # filets d'ancrage, sortant jusqu'aux marges
    ymid = base - capmm / 2.0
    for sgn in (-1, 1):
        x1 = CX + sgn * (half_w + 10.0)
        x2 = CX + sgn * (CW / 2.0)
        c.setLineWidth(0.32); set_gray_alpha(c, GOLD, 0.52)
        c.line(X(x1), Y(ymid), X(x2), Y(ymid))
        c.setLineWidth(0.58); set_gray_alpha(c, GOLD_LIGHT, 0.80)
        c.line(X(x2), Y(ymid - 2.1), X(x2), Y(ymid + 2.1))
        c.setFillColorRGB(*GOLD, alpha=0.82)
        c.circle(X(x1), Y(ymid), 0.55 * mm, stroke=0, fill=1)

    # ── adresse
    draw_tracked(c, "Shalom, chers pasteurs", "Voice", 21.0, CX, base + 16.0, 0.6, INK, 0.94)

    # ── losange de séparation ; le rouge de la charte, une seule fois
    sep_y = base + 23.5
    for dx in (-5.2, 0, 5.2):
        c.setFillColorRGB(*(RED if dx == 0 else GOLD), alpha=0.9 if dx == 0 else 0.85)
        p = c.beginPath()
        for i, (ax, ay) in enumerate(((0, -1.5), (0.95, 0), (0, 1.5), (-0.95, 0))):
            (p.moveTo if i == 0 else p.lineTo)(X(CX + dx + ax), Y(sep_y + ay))
        p.close(); c.drawPath(p, stroke=0, fill=1)
    c.setLineWidth(0.28); set_gray_alpha(c, GOLD_DIM, 0.60)
    c.line(X(CX - 38), Y(sep_y), X(CX - 9.4), Y(sep_y))
    c.line(X(CX + 9.4), Y(sep_y), X(CX + 38), Y(sep_y))

    # ── corps de lettre
    bsize = draw_body(c, sep_y + 7.0, 240.0, 159.5)

    # ── envoi
    s1, s2 = bsize * 1.06, bsize * 1.18
    tr = s2 * 0.16
    pre, post = "Encore une fois, ", " à chacun et à chacune !"
    w1 = pdfmetrics.stringWidth(pre, "Body", s1)
    w2 = adv("MERCI", "Caps", s2, tr)
    w3 = pdfmetrics.stringWidth(post, "Body", s1)
    t = c.beginText()
    t.setCharSpace(0)
    t.setTextOrigin(X(CX) - (w1 + w2 + w3) / 2.0, Y(251.2))
    t.setFont("Body", s1); t.setFillColorRGB(*INK, alpha=0.96); t.textOut(pre)
    t.setFont("Caps", s2); t.setCharSpace(tr)
    t.setFillColorRGB(*INK, alpha=1.0); t.textOut("MERCI")
    t.setCharSpace(0)
    t.setFont("Body", s1); t.setFillColorRGB(*INK, alpha=0.96); t.textOut(post)
    t.setCharSpace(0)
    c.drawText(t)

    # ── signature
    c.setLineWidth(0.34); set_gray_alpha(c, GOLD, 0.62)
    c.line(X(CX - 24), Y(258.0), X(CX + 24), Y(258.0))
    c.setFillColorRGB(*GOLD, alpha=0.85)
    c.circle(X(CX), Y(258.0), 0.65 * mm, stroke=0, fill=1)
    draw_tracked(c, "Pasteur Philippe Kouadio AGO", "Caps", 17.4, CX, 267.2, 1.35, INK, 0.97)
    draw_tracked(c, "MAISON D'HONNEUR DE AKOUAI SANTAI", "Mono", 7.4, CX, 275.0, 2.5,
                 GOLD_LIGHT, 0.92)

    # ── pied
    c.setLineWidth(0.32); set_gray_alpha(c, GOLD_DIM, 0.5)
    c.line(X(ML), Y(281.0), X(W - MR), Y(281.0))
    draw_tracked(c, "FÊTE DE MIGRATION", "Mono", 6.5, ML, 285.9, 2.3, GOLD_LIGHT, 0.92, "l")
    draw_tracked(c, "AVEC GRATITUDE", "Mono", 6.5, W - MR, 285.9, 2.3, GOLD_LIGHT, 0.92, "r")

    c.showPage(); c.save()
    os.remove(ground)
    return pdf_path

if __name__ == "__main__":
    out = build(os.path.join(HERE, "affiche-remerciement.pdf"))
    import fitz
    d = fitz.open(out)
    d[0].get_pixmap(dpi=300).save(os.path.join(HERE, "affiche-remerciement.png"))
    
    Image.open(os.path.join(HERE, "affiche-remerciement.png")).convert("RGB").save(
        os.path.join(HERE, "affiche-remerciement-partage.jpg"),
        "JPEG", quality=93, subsampling=0, optimize=True, progressive=True)
    for f in ("affiche-remerciement.pdf", "affiche-remerciement.png",
              "affiche-remerciement-partage.jpg"):
        print(f"  {f:38} {os.path.getsize(os.path.join(HERE, f))/1e6:6.1f} Mo")
