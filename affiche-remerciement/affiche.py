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
LOGO_W, LOGO_TOP = 57.0, 12.2          # mm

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

    # l'aube : sur papier, la lumière ne rayonne pas, elle chauffe. On retire du
    # bleu plutôt que d'ajouter du blanc.
    hx, hy = CX / W, 118.0 / H
    ar = px_w / px_h
    d = np.sqrt(((u - hx) * ar / 0.60) ** 2 + ((v - hy) / 0.35) ** 2)
    glow = np.exp(-(d ** 1.7) * 2.35)
    glow *= np.clip(1.0 - (v - hy) * 3.1, 0, 1)          # la lumière monte, pas descend
    for c, k in enumerate((0.5, -3.4, -12.5)):
        img[..., c] += glow * k

    # second foyer, resserré sur le disque
    d2 = np.sqrt(((u - hx) * ar / 0.13) ** 2 + ((v - hy) / 0.085) ** 2)
    img += (np.exp(-(d2 ** 2) * 1.15)[..., None] * np.array([0.5, -4.8, -16.0], np.float32))

    # vignettage : à peine, et chaud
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

# ═══════════════════════════════════════════════════════════ 3. LA GRAVURE
ARCH_BASE   = 118.0      # ligne d'horizon / naissance de l'arc
ARCH_SPRING = 109.0      # imposte
ARCH_R      = 51.0       # portée maximale du faisceau : 60 mm
ARCH_L, ARCH_RG = CX - ARCH_R, CX + ARCH_R
ARCH_TOP    = ARCH_SPRING - ARCH_R

def arch_path(c, inset=0.0):
    r = ARCH_R - inset
    p = c.beginPath()
    p.moveTo(X(CX - r), Y(ARCH_BASE))
    p.lineTo(X(CX - r), Y(ARCH_SPRING))
    n = 240
    for i in range(n + 1):
        a = math.pi - math.pi * i / n
        p.lineTo(X(CX + r * math.cos(a)), Y(ARCH_SPRING - r * math.sin(a)))
    p.lineTo(X(CX + r), Y(ARCH_BASE))
    p.close()
    return p

def inside_arch(x, y, inset=0.0):
    """x,y en mm, repère depuis le haut."""
    r = ARCH_R - inset
    if y > ARCH_BASE or y < ARCH_TOP + inset: return False
    if y >= ARCH_SPRING:
        return abs(x - CX) <= r
    return (x - CX) ** 2 + (y - ARCH_SPRING) ** 2 <= r * r

def ray_limit(theta, inset=0.0):
    """Distance du centre (CX, ARCH_BASE) au bord de l'arche, angle depuis l'horizontale droite."""
    r = ARCH_R - inset
    ct, st = math.cos(theta), math.sin(theta)
    best = 1e9
    # jambages verticaux
    if abs(ct) > 1e-6:
        d = r / abs(ct)
        if 0 < d and ARCH_BASE - d * st >= ARCH_SPRING:
            best = min(best, d)
    # tête en demi-cercle : |P + d·u - C| = r, C = (CX, ARCH_SPRING)
    dy = ARCH_BASE - ARCH_SPRING                      # >0
    b = -2.0 * dy * st
    cc = dy * dy - r * r
    disc = b * b - 4 * cc
    if disc >= 0:
        d = (-b + math.sqrt(disc)) / 2.0
        if d > 0 and ARCH_BASE - d * st <= ARCH_SPRING:
            best = min(best, d)
    return best if best < 1e8 else r

def draw_dawn(c):
    c.saveState()
    c.clipPath(arch_path(c, 0.28), stroke=0, fill=0)

    ox, oy = X(CX), Y(ARCH_BASE)

    # ── champ de rayons : 361 traits, longueurs et opacités modulées
    N = 361
    for i in range(N):
        th = math.pi * i / (N - 1)
        lim = ray_limit(th) - 0.6
        m = math.sin(th) ** 0.45                        # atténuation vers l'horizon
        env = 0.67 + 0.33 * math.sin(th) ** 0.75      # la lumière porte vers le zénith
        cyc = i % 11
        if   cyc == 0: length, wdt, al = lim, 0.33, 0.70
        elif cyc == 5: length, wdt, al = lim * 0.88 * env, 0.25, 0.44
        elif cyc % 3 == 0: length, wdt, al = lim * 0.70 * env, 0.21, 0.31
        elif cyc % 2 == 0: length, wdt, al = lim * 0.50 * env, 0.19, 0.22
        else:          length, wdt, al = lim * 0.34 * env, 0.17, 0.16
        al *= (0.44 + 0.56 * m)
        r0 = 10.8 + 1.5 * ((i * 7) % 5) / 4.0           # départ irrégulier : respiration
        if length <= r0 + 1.0: continue
        c.setLineWidth(wdt)
        set_gray_alpha(c, GOLD_LIGHT if cyc == 0 else GOLD, al)
        c.line(ox + r0 * math.cos(th) * mm, oy + r0 * math.sin(th) * mm,
               ox + length * math.cos(th) * mm, oy + length * math.sin(th) * mm)

    # ── arcs concentriques gradués (l'instrument)
    for rad, al, wdt, step in ((13.6, .40, .26, 5), (19.8, .28, .22, 10),
                               (27.0, .20, .20, 10), (35.2, .14, .18, 15),
                               (44.4, .11, .16, 15)):
        c.setLineWidth(wdt); set_gray_alpha(c, GOLD, al)
        p = c.beginPath(); first = True
        for k in range(0, 181):
            th = math.pi * k / 180.0
            if rad > ray_limit(th) - 0.4:
                first = True; continue
            px, py = ox + rad * math.cos(th) * mm, oy + rad * math.sin(th) * mm
            if first: p.moveTo(px, py); first = False
            else:     p.lineTo(px, py)
        c.drawPath(p, stroke=1, fill=0)
        # graduations
        set_gray_alpha(c, GOLD_LIGHT, al * 1.5)
        c.setLineWidth(wdt * 1.15)
        for deg in range(0, 181, step):
            th = math.radians(deg)
            if rad > ray_limit(th) - 0.4: continue
            t = 1.9 if deg % 45 == 0 else 1.0
            c.line(ox + rad * math.cos(th) * mm, oy + rad * math.sin(th) * mm,
                   ox + (rad + t) * math.cos(th) * mm, oy + (rad + t) * math.sin(th) * mm)

    # ── semis de points : accumulation dense près de l'horizon
    for _ in range(4200):
        th = random.uniform(0, math.pi)
        rr = (random.random() ** 2.15) * (ARCH_R + 10)
        if rr < 10.5 or rr > ray_limit(th) - 0.8: continue
        f = (1.0 - rr / (ARCH_R + 10)) ** 1.6
        a = 0.05 + 0.42 * f * (0.35 + 0.65 * math.sin(th) ** 0.6)
        s = 0.13 + 0.24 * random.random() * f
        c.setFillColorRGB(*(GOLD_PALE if random.random() < 0.14 else GOLD), alpha=A(a))
        c.circle(ox + rr * math.cos(th) * mm, oy + rr * math.sin(th) * mm, s * mm,
                 stroke=0, fill=1)

    # ── le disque : anneaux serrés, puis cœur plein
    for k in range(42):
        rr = 10.4 - k * 0.243
        if rr <= 0.5: break
        a = 0.10 + 0.62 * (k / 41.0) ** 1.5
        c.setLineWidth(0.19); set_gray_alpha(c, GOLD_LIGHT, a)
        p = c.beginPath()
        for j in range(0, 121):
            th = math.pi * j / 120.0
            px, py = ox + rr * math.cos(th) * mm, oy + rr * math.sin(th) * mm
            (p.moveTo if j == 0 else p.lineTo)(px, py)
        c.drawPath(p, stroke=1, fill=0)
    c.setFillColorRGB(*GOLD_PALE, alpha=0.93)
    p = c.beginPath(); p.moveTo(ox - 2.95 * mm, oy)
    for j in range(0, 121):
        th = math.pi - math.pi * j / 120.0
        p.lineTo(ox + 2.95 * math.cos(th) * mm, oy + 2.95 * math.sin(th) * mm)
    p.close(); c.drawPath(p, stroke=0, fill=1)
    c.restoreState()

    # ── le filet de l'arche, repris en trois épaisseurs
    for inset, wdt, al, col in ((0.0, 0.78, 0.74, GOLD), (1.35, 0.22, 0.32, GOLD),
                                (-1.9, 0.18, 0.16, GOLD_DIM)):
        c.setLineWidth(wdt); set_gray_alpha(c, col, al)
        r = ARCH_R - inset
        p = c.beginPath()
        p.moveTo(X(CX - r), Y(ARCH_BASE)); p.lineTo(X(CX - r), Y(ARCH_SPRING))
        for i in range(241):
            a = math.pi - math.pi * i / 240
            p.lineTo(X(CX + r * math.cos(a)), Y(ARCH_SPRING - r * math.sin(a)))
        p.lineTo(X(CX + r), Y(ARCH_BASE))
        c.drawPath(p, stroke=1, fill=0)

    # ── filet de liaison : la clef de voûte remonte agrafer le filet d'en-tête
    c.setLineWidth(0.42); set_gray_alpha(c, GOLD_LIGHT, 0.72)
    c.line(X(CX), Y(ARCH_TOP - 0.7), X(CX), Y(55.2))

    # ── l'horizon, gradué d'un bord à l'autre
    c.setLineWidth(0.55); set_gray_alpha(c, GOLD, 0.62)
    c.line(X(ML), Y(ARCH_BASE), X(W - MR), Y(ARCH_BASE))
    c.setLineWidth(0.28); set_gray_alpha(c, GOLD, 0.22)
    c.line(X(ML), Y(ARCH_BASE + 1.15), X(W - MR), Y(ARCH_BASE + 1.15))
    n = 22
    for i in range(n + 1):
        xm = ML + CW * i / n
        maj = (i % 11 == 0)
        c.setLineWidth(0.30 if maj else 0.24)
        set_gray_alpha(c, GOLD_LIGHT if maj else GOLD, 0.62 if maj else 0.26)
        c.line(X(xm), Y(ARCH_BASE), X(xm), Y(ARCH_BASE - (2.6 if maj else 1.35)))
    for xm in (ML, W - MR):
        c.setLineWidth(0.55); set_gray_alpha(c, GOLD_LIGHT, 0.78)
        c.line(X(xm), Y(ARCH_BASE - 2.3), X(xm), Y(ARCH_BASE + 2.3))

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
    """Ajuste corps et interligne pour remplir exactement la boîte, puis compose."""
    box = bottom_mm - top_mm
    best = None
    for size_t in range(1160, 830, -5):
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
                ws = cand if cand <= size * 0.30 else 0.0   # jamais de riviere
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

    # ── bandeau supérieur
    # ── filet d'en-tête, interrompu et agrafé, sous le logo
    RULE_Y = 53.4
    c.setLineWidth(0.32); set_gray_alpha(c, GOLD_DIM, 0.66)
    c.line(X(ML), Y(RULE_Y), X(CX - 8.5), Y(RULE_Y))
    c.line(X(CX + 8.5), Y(RULE_Y), X(W - MR), Y(RULE_Y))
    for sgn in (-1, 1):
        c.setLineWidth(0.30); set_gray_alpha(c, GOLD, 0.55)
        c.line(X(CX + sgn * 8.5), Y(RULE_Y - 1.2), X(CX + sgn * 8.5), Y(RULE_Y + 1.2))
    c.setFillColorRGB(*GOLD_LIGHT, alpha=0.95)                 # l'agrafe
    pth = c.beginPath()
    for i, (ax, ay) in enumerate(((0, -2.35), (1.5, 0), (0, 2.35), (-1.5, 0))):
        (pth.moveTo if i == 0 else pth.lineTo)(X(CX + ax), Y(RULE_Y + ay))
    pth.close(); c.drawPath(pth, stroke=0, fill=1)
    c.setLineWidth(0.28); set_gray_alpha(c, GOLD, 0.40)
    pth = c.beginPath()
    for i, (ax, ay) in enumerate(((0, -4.0), (2.55, 0), (0, 4.0), (-2.55, 0))):
        (pth.moveTo if i == 0 else pth.lineTo)(X(CX + ax), Y(RULE_Y + ay))
    pth.close(); c.drawPath(pth, stroke=1, fill=0)

    # ── graduation de marge : des repères, jamais un cadre
    for xm, sgn in ((ML, 1), (W - MR, -1)):
        k = 0
        ym = 62.0
        while ym <= 110.5:
            maj = (k % 4 == 0)
            c.setLineWidth(0.30 if maj else 0.24)
            set_gray_alpha(c, GOLD_LIGHT if maj else GOLD, 0.42 if maj else 0.20)
            c.line(X(xm), Y(ym), X(xm + sgn * (3.0 if maj else 1.5)), Y(ym))
            ym += 6.6; k += 1

    # ── la gravure
    draw_dawn(c)

    # ── MERCI : la largeur du mot épouse exactement celle du portail
    face = pdfmetrics.getFont("Display").face
    cap = face.capHeight / 1000.0
    TARGET_W = (2 * ARCH_R) * mm
    TRACK_K = 0.150
    k = pdfmetrics.stringWidth("MERCI", "Display", 1000.0) / 1000.0
    size = TARGET_W / (k + 4 * TRACK_K)
    size = min(size, 22.0 * mm / cap)                 # garde-fou : hauteur de capitale
    track = size * TRACK_K
    capmm = size * cap / mm
    base = 127.4 + capmm                              # sommet des capitales à 127,4 mm

    draw_tracked(c, "MERCI", "Display", size, CX, base, track, INK, 1.0)

    # filets d'ancrage, sortant jusqu'aux marges
    ymid = base - capmm / 2.0
    for sgn in (-1, 1):
        x1 = CX + sgn * (ARCH_R + 9.5)
        x2 = CX + sgn * (CW / 2.0)
        c.setLineWidth(0.3); set_gray_alpha(c, GOLD, 0.50)
        c.line(X(x1), Y(ymid), X(x2), Y(ymid))
        c.setLineWidth(0.55); set_gray_alpha(c, GOLD_LIGHT, 0.80)
        c.line(X(x2), Y(ymid - 1.9), X(x2), Y(ymid + 1.9))
        c.setFillColorRGB(*GOLD, alpha=0.8)
        c.circle(X(x1), Y(ymid), 0.5 * mm, stroke=0, fill=1)

    # ── adresse
    draw_tracked(c, "Shalom, chers pasteurs", "Voice", 16.6, CX, base + 15.0, 0.55, INK, 0.94)

    # ── losange de séparation
    for dx in (-4.6, 0, 4.6):
        c.setFillColorRGB(*(RED if dx == 0 else GOLD), alpha=0.9 if dx == 0 else 0.85)
        p = c.beginPath()
        for i, (ax, ay) in enumerate(((0, -1.35), (0.86, 0), (0, 1.35), (-0.86, 0))):
            (p.moveTo if i == 0 else p.lineTo)(X(CX + dx + ax), Y(base + 21.4 + ay))
        p.close(); c.drawPath(p, stroke=0, fill=1)
    c.setLineWidth(0.28); set_gray_alpha(c, GOLD_DIM, 0.55)
    c.line(X(CX - 34), Y(base + 21.4), X(CX - 8.2), Y(base + 21.4))
    c.line(X(CX + 8.2), Y(base + 21.4), X(CX + 34), Y(base + 21.4))

    # ── corps de lettre
    bsize = draw_body(c, base + 29.0, 245.0, 132.0)

    # ── envoi
    s1, s2 = bsize * 1.06, bsize * 1.18
    tr = s2 * 0.16
    pre, post = "Encore une fois, ", " à chacun et à chacune !"
    w1 = pdfmetrics.stringWidth(pre, "Body", s1)
    w2 = adv("MERCI", "Caps", s2, tr)
    w3 = pdfmetrics.stringWidth(post, "Body", s1)
    t = c.beginText()
    t.setCharSpace(0)
    t.setTextOrigin(X(CX) - (w1 + w2 + w3) / 2.0, Y(252.6))
    t.setFont("Body", s1); t.setFillColorRGB(*INK, alpha=0.96); t.textOut(pre)
    t.setFont("Caps", s2); t.setCharSpace(tr)
    t.setFillColorRGB(*INK, alpha=1.0); t.textOut("MERCI")
    t.setCharSpace(0)
    t.setFont("Body", s1); t.setFillColorRGB(*INK, alpha=0.96); t.textOut(post)
    t.setCharSpace(0)
    c.drawText(t)

    # ── signature
    c.setLineWidth(0.3); set_gray_alpha(c, GOLD_DIM, 0.6)
    c.line(X(CX - 21), Y(261.4), X(CX + 21), Y(261.4))
    draw_tracked(c, "Pasteur Philippe Kouadio AGO", "Caps", 12.2, CX, 269.0, 1.15, INK, 0.95)
    draw_tracked(c, "MAISON D'HONNEUR DE AKOUAI SANTAI", "Mono", 6.0, CX, 275.4, 2.15,
                 GOLD_LIGHT, 0.92)

    # ── pied
    c.setLineWidth(0.32); set_gray_alpha(c, GOLD_DIM, 0.5)
    c.line(X(ML), Y(281.5), X(W - MR), Y(281.5))
    draw_tracked(c, "FÊTE DE MIGRATION", "Mono", 5.6, ML, 285.8, 2.0, GOLD_LIGHT, 0.92, "l")
    draw_tracked(c, "AVEC GRATITUDE", "Mono", 5.6, W - MR, 285.8, 2.0, GOLD_LIGHT, 0.92, "r")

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
