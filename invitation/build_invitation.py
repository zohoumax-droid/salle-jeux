#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""
NOCTURNE MESURÉ — Invitation, Complexe hôtelier GPS
Landscape A4 @ 300 dpi (3508 x 2480 px), rendered 2x and downsampled.
"""
import math, os
import numpy as np
from PIL import Image, ImageDraw, ImageFont, ImageFilter

FONTS = "/root/.claude/skills/canvas-design/canvas-fonts"
OUT   = os.path.dirname(os.path.abspath(__file__))

S = 2                       # supersample
W, H = 3508, 2480           # final canvas (A4 landscape @300dpi)
CW, CH = W * S, H * S

# ---------------------------------------------------------------- palette
NIGHT_TOP = (9,  20,  38)
NIGHT_BOT = (5,  12,  24)
GILT      = (198, 160,  94)
GILT_HI   = (226, 197, 137)
IVORY     = (240, 234, 223)

def sc(v):  return v * S

def F(name, size):
    return ImageFont.truetype(os.path.join(FONTS, name), int(size * S))

DISPLAY  = "Italiana-Regular.ttf"
SENTENCE = "CrimsonPro-Italic.ttf"
SERIF    = "CrimsonPro-Regular.ttf"
MONO     = "DMMono-Regular.ttf"
GROTESK  = "Jura-Light.ttf"

# ---------------------------------------------------------------- ground
def ground():
    y = np.linspace(0, 1, CH, dtype=np.float32)[:, None]
    top = np.array(NIGHT_TOP, np.float32)
    bot = np.array(NIGHT_BOT, np.float32)
    base = top[None, None, :] * (1 - y[:, :, None]) + bot[None, None, :] * y[:, :, None]
    base = np.repeat(base, CW, axis=1)

    # soft central lift — lamplight on the table
    xx, yy = np.meshgrid(np.linspace(0, CW - 1, CW, dtype=np.float32),
                         np.linspace(0, CH - 1, CH, dtype=np.float32))
    d = np.sqrt(((xx - CW * .5) / (CW * .62)) ** 2 + ((yy - CH * .46) / (CH * .78)) ** 2)
    lift = np.clip(1.0 - d, 0, 1) ** 2.1
    base += lift[:, :, None] * np.array([16, 20, 30], np.float32)

    # corner vignette
    vig = np.clip(d - .55, 0, 1) ** 1.6
    base -= vig[:, :, None] * np.array([10, 12, 16], np.float32)

    return Image.fromarray(np.clip(base, 0, 255).astype(np.uint8), "RGB")


def grain(img, sigma=7.0):
    n = Image.effect_noise((CW, CH), sigma).filter(ImageFilter.GaussianBlur(0.6 * S))
    a = np.asarray(img, np.float32) + (np.asarray(n, np.float32)[:, :, None] - 128.0) * 0.16
    return Image.fromarray(np.clip(a, 0, 255).astype(np.uint8), "RGB")


# ---------------------------------------------------------------- canopy
def canopy():
    """Radiating ribs + concentric arcs struck from an apex beyond the frame."""
    lay = Image.new("L", (CW, CH), 0)
    d = ImageDraw.Draw(lay)

    def fan(ax, ay, r0, r1, step, n_ribs, spread, ring_alpha, rib_alpha):
        for i in range(n_ribs + 1):
            t = i / n_ribs
            a = math.radians(-spread + 2 * spread * t)
            fade = math.cos(a) ** 1.5
            x0, y0 = ax + math.sin(a) * r0, ay + math.cos(a) * r0
            x1, y1 = ax + math.sin(a) * r1, ay + math.cos(a) * r1
            d.line([x0, y0, x1, y1], fill=int(rib_alpha * fade), width=max(1, int(S * .75)))
        r = r0
        k = 0
        while r <= r1:
            k += 1
            a = int(ring_alpha * (0.35 + 0.65 * (1 - (r - r0) / (r1 - r0))))
            if k % 5 == 0:
                a = int(a * 1.9)
            d.arc([ax - r, ay - r, ax + r, ay + r],
                  start=90 - spread, end=90 + spread, fill=a, width=max(1, int(S * .75)))
            r += step

    ax = CW * .5
    fan(ax, sc(-560), sc(640), sc(3200), sc(50), 56, 76, 104, 112)  # upper canopy
    fan(ax, sc(3300), sc(860), sc(2100), sc(62), 44, 64, 58, 62)    # its reflection

    # vertical falloff so the centre of the page stays silent
    yy = np.linspace(0, 1, CH, dtype=np.float32)[:, None]
    top_f = np.clip(1.0 - (yy - 0.055) / 0.300, 0, 1) ** 1.20
    bot_f = np.clip((yy - 0.795) / 0.160, 0, 1) ** 1.20
    v = np.clip(top_f + bot_f * 0.92, 0, 1)

    # the canopy is printed *within* the ruled field, never in the margin
    xs = np.arange(CW, dtype=np.float32)[None, :]
    ys = np.arange(CH, dtype=np.float32)[:, None]
    pad, soft = sc(176), sc(30)
    hx = np.clip((xs - pad) / soft, 0, 1) * np.clip((CW - pad - xs) / soft, 0, 1)
    hy = np.clip((ys - pad) / soft, 0, 1) * np.clip((CH - pad - ys) / soft, 0, 1)

    arr = np.asarray(lay, np.float32) * v * hx * hy
    return Image.fromarray(arr.astype(np.uint8), "L")


# ---------------------------------------------------------------- type
def tracked_width(draw, text, font, track):
    w = 0
    for i, ch in enumerate(text):
        w += draw.textlength(ch, font=font)
        if i < len(text) - 1:
            w += track * S
    return w


def tracked(draw, cx, baseline_y, text, font, track, fill, anchor="ms"):
    """Letterspaced text, centred on cx, sitting on baseline_y (final-space coords)."""
    total = tracked_width(draw, text, font, track)
    x = sc(cx) - total / 2 if anchor == "ms" else sc(cx)
    for i, ch in enumerate(text):
        draw.text((x, sc(baseline_y)), ch, font=font, fill=fill, anchor="ls")
        x += draw.textlength(ch, font=font) + (track * S if i < len(text) - 1 else 0)
    return total


def centred(draw, cx, baseline_y, text, font, fill):
    draw.text((sc(cx), sc(baseline_y)), text, font=font, fill=fill, anchor="ms")
    return draw.textlength(text, font=font)


def hairline(draw, x0, y, x1, fill, width=1.0):
    draw.line([sc(x0), sc(y), sc(x1), sc(y)], fill=fill, width=max(1, int(width * S)))


def diamond(draw, cx, cy, r, fill, outline=None, w=1.0):
    pts = [(sc(cx), sc(cy - r)), (sc(cx + r), sc(cy)), (sc(cx), sc(cy + r)), (sc(cx - r), sc(cy))]
    if outline:
        draw.polygon(pts, outline=outline, width=max(1, int(w * S)))
    else:
        draw.polygon(pts, fill=fill)


def rule_with_diamond(draw, cx, y, half, r, line_fill, dia_fill):
    gap = r + sc(0) / S + 26
    hairline(draw, cx - half, y, cx - gap, line_fill)
    hairline(draw, cx + gap, y, cx + half, line_fill)
    diamond(draw, cx, y, r, dia_fill)


# ---------------------------------------------------------------- compose
def build():
    img = grain(ground())
    can = canopy()
    gilt_field = Image.new("RGB", (CW, CH), GILT)
    img = Image.composite(gilt_field, img, can.point(lambda v: int(v * 0.92)))

    ink = Image.new("RGBA", (CW, CH), (0, 0, 0, 0))
    d = ImageDraw.Draw(ink)

    CX = W / 2
    g   = lambda a: GILT + (a,)
    gh  = lambda a: GILT_HI + (a,)
    iv  = lambda a: IVORY + (a,)

    # ---- frame ------------------------------------------------------
    OUT_I, IN_I = 128, 158
    d.rectangle([sc(OUT_I), sc(OUT_I), sc(W - OUT_I), sc(H - OUT_I)],
                outline=g(150), width=max(1, int(1.6 * S)))
    d.rectangle([sc(IN_I), sc(IN_I), sc(W - IN_I), sc(H - IN_I)],
                outline=g(58), width=max(1, int(0.9 * S)))

    # corner registrations
    for (px, py, sx, sy) in [(OUT_I, OUT_I, 1, 1), (W - OUT_I, OUT_I, -1, 1),
                             (OUT_I, H - OUT_I, 1, -1), (W - OUT_I, H - OUT_I, -1, -1)]:
        d.line([sc(px), sc(py + sy * 46), sc(px), sc(py + sy * 104)], fill=gh(205), width=max(1, int(1.7 * S)))
        d.line([sc(px + sx * 46), sc(py), sc(px + sx * 104), sc(py)], fill=gh(205), width=max(1, int(1.7 * S)))

    # ---- monogram ---------------------------------------------------
    mono_cy, R = 396, 98
    d.ellipse([sc(CX - R), sc(mono_cy - R), sc(CX + R), sc(mono_cy + R)],
              outline=g(165), width=max(1, int(1.5 * S)))
    d.ellipse([sc(CX - R + 13), sc(mono_cy - R + 13), sc(CX + R - 13), sc(mono_cy + R - 13)],
              outline=g(52), width=max(1, int(1.0 * S)))
    for i in range(4):                      # cardinal ticks on the ring
        a = math.radians(90 * i)
        for r0, r1 in [(R + 12, R + 30)]:
            d.line([sc(CX + math.cos(a) * r0), sc(mono_cy + math.sin(a) * r0),
                    sc(CX + math.cos(a) * r1), sc(mono_cy + math.sin(a) * r1)],
                   fill=g(130), width=max(1, int(1.3 * S)))
    tracked(d, CX + 5, mono_cy + 18, "GPS", F(GROTESK, 46), 11, gh(232))

    # ---- eyebrow ----------------------------------------------------
    tracked(d, CX + 8, 572, "COMPLEXE  HÔTELIER", F(MONO, 33), 16, g(205))

    # ---- display ----------------------------------------------------
    tracked(d, CX + 21, 882, "INVITATION", F(DISPLAY, 246), 42, iv(252))

    rule_with_diamond(d, CX, 980, 560, 8, g(120), gh(215))

    # ---- the sentence ----------------------------------------------
    f_sent = F(SENTENCE, 76)
    centred(d, CX, 1142, "La Direction du Complexe hôtelier GPS vous convie", f_sent, iv(228))
    centred(d, CX, 1248, "au dîner de Presse qu’elle organise", f_sent, iv(228))
    tracked(d, CX + 4, 1384, "SAMEDI 08 AOÛT 2026  ·  19 H", F(SERIF, 82), 9, gh(245))

    # ---- ornament ---------------------------------------------------
    for k, off in enumerate((-46, 0, 46)):
        diamond(d, CX + off, 1498, 6 if k == 1 else 4.5, gh(190 if k == 1 else 120))

    # ---- venue ------------------------------------------------------
    tracked(d, CX + 7, 1638, "L I E U", F(MONO, 29), 14, g(190))
    tracked(d, CX + 10, 1736, "CHAPITEAU DU COMPLEXE HÔTELIER GPS", F(GROTESK, 56), 15, iv(238))

    # ---- signature --------------------------------------------------
    hairline(d, CX - 150, 1902, CX + 150, g(95))
    tracked(d, CX + 6, 1994, "LA  DIRECTION", F(MONO, 30), 13, iv(150))

    # ---- footer -----------------------------------------------------
    fy = 2162
    hairline(d, 300, fy, CX - 40, g(72))
    hairline(d, CX + 40, fy, W - 300, g(72))
    diamond(d, CX, fy, 6, gh(170))
    f_foot = F(MONO, 27)
    tracked(d, 300, 2256, "DÎNER  DE  PRESSE", f_foot, 11, g(150), anchor="ls")
    ft = "08 · 08 · 2026"
    wft = tracked_width(d, ft, f_foot, 11)
    tracked(d, (sc(W - 300) - wft) / S, 2256, ft, f_foot, 11, g(150), anchor="ls")

    img = Image.alpha_composite(img.convert("RGBA"), ink).convert("RGB")
    return img


def main():
    img = build()

    # redraw left footer at correct x (handled below by full recompose) —
    img = img.resize((W, H), Image.LANCZOS)
    img = img.filter(ImageFilter.UnsharpMask(radius=1.1, percent=42, threshold=2))

    png = os.path.join(OUT, "invitation-complexe-hotelier-gps.png")
    pdf = os.path.join(OUT, "invitation-complexe-hotelier-gps.pdf")
    img.save(png, "PNG", dpi=(300, 300))
    img.save(pdf, "PDF", resolution=300.0)
    print("written:", png, pdf, img.size)


if __name__ == "__main__":
    main()
