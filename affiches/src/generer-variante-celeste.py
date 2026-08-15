#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""
SILENCE ASCENDANT — expression sur toile.

Affiche de l'Assomption pour le Complexe Hôtelier GPS.
Produit un HTML autonome (polices embarquées en base64) que l'on
pixellise ensuite en PNG (écran) et en PDF vectoriel A3 (impression) :

    python3 generer-affiche.py && node rendre.js

Toute la géométrie est calculée ici : graduation goniométrique de 360
marques, strates de la trame, couronne de douze étoiles, limbe lunaire
échantillonné point par point. Rien n'est placé à la main.
"""
import base64, math, os

# Polices (OFL) : fournies par la compétence canvas-design de Claude Code.
# Surchargeable :  AFFICHE_FONTS=/chemin/vers/les/polices python3 generer-affiche.py
FONTS = os.environ.get("AFFICHE_FONTS",
                       "/root/.claude/skills/synced/canvas-design/canvas-fonts")
OUT = os.environ.get("AFFICHE_OUT",
                     os.path.join(os.path.dirname(os.path.abspath(__file__)), "affiche.html"))

W, H = 1400, 1980
M = 108                      # marge
CL, CR = M, W - M            # colonnes gauche/droite
CX = W / 2
CY = 770                     # centre de l'instrument
R_OUT = 270                  # anneau de graduation
R_TRAME = 264                # trame
R_CROWN = 206                # couronne d'étoiles
R_MOON = 251                 # limbe lunaire
R_AP = 130                   # ouverture centrale (la source)

# ---------- palette (trois voix) ----------
NIGHT_D = "#04081A"
NIGHT_M = "#0A1330"
NIGHT_U = "#0D1B3E"
GOLD = "#C9A25A"
GOLD_L = "#E9CE94"
IVORY = "#F2E8D5"
STEEL = "#40598F"


def b64(name):
    with open(os.path.join(FONTS, name), "rb") as f:
        return base64.b64encode(f.read()).decode()


def pt(a_deg, r):
    """0° = haut, sens horaire."""
    a = math.radians(a_deg)
    return CX + r * math.sin(a), CY - r * math.cos(a)


def f(v):
    return f"{v:.2f}".rstrip("0").rstrip(".")


def lerp(a, b, t):
    return a + (b - a) * t


def mix(c1, c2, t):
    """interpolation hex."""
    c1 = c1.lstrip("#"); c2 = c2.lstrip("#")
    v = [round(lerp(int(c1[i:i+2], 16), int(c2[i:i+2], 16), t)) for i in (0, 2, 4)]
    return "#%02x%02x%02x" % tuple(v)


# ---------------------------------------------------------------- géométrie
def graduation():
    """anneau goniométrique : 360 marques, patiemment comptées."""
    o = []
    for i in range(360):
        if i % 90 == 0:
            ln, op, sw = 26, 0.55, 1.0
        elif i % 30 == 0:
            ln, op, sw = 17, 0.40, 0.9
        elif i % 5 == 0:
            ln, op, sw = 10, 0.26, 0.8
        else:
            ln, op, sw = 5, 0.15, 0.7
        x1, y1 = pt(i, R_OUT)
        x2, y2 = pt(i, R_OUT + ln)
        o.append(f'<line x1="{f(x1)}" y1="{f(y1)}" x2="{f(x2)}" y2="{f(y2)}" '
                 f'stroke="{GOLD}" stroke-width="{sw}" stroke-opacity="{op}"/>')
    return "\n".join(o)


def trame():
    """strates horizontales : denses au fond, raréfiées en montant."""
    o = []
    y_bot, y_top = CY + R_TRAME, CY - R_TRAME
    span = y_bot - y_top
    y = y_bot
    while y > y_top:
        t = (y_bot - y) / span                       # 0 en bas → 1 en haut
        col = mix(STEEL, GOLD_L, min(1.0, t ** 0.62))
        op = 0.78 * (1 - t) ** 0.72 + 0.11
        sw = lerp(1.10, 0.60, t)
        o.append(f'<line x1="{f(CX-R_TRAME-2)}" y1="{f(y)}" x2="{f(CX+R_TRAME+2)}" y2="{f(y)}" '
                 f'stroke="{col}" stroke-width="{f(sw)}" stroke-opacity="{f(op)}"/>')
        y -= 2.9 + 25.0 * (t ** 1.30)
    return "\n".join(o)


def annulus_clip():
    """anneau = disque extérieur moins l'ouverture (evenodd)."""
    def circ(r, sweep):
        return (f"M {f(CX)} {f(CY-r)} A {f(r)} {f(r)} 0 1 {sweep} {f(CX)} {f(CY+r)} "
                f"A {f(r)} {f(r)} 0 1 {sweep} {f(CX)} {f(CY-r)} Z")
    return circ(R_TRAME, 1) + " " + circ(R_AP, 0)


def star(cx, cy, r, op):
    k = 0.115 * r                                    # aiguille, non paillette
    d = (f"M {f(cx)} {f(cy-r)} C {f(cx+k*0.35)} {f(cy-k)} {f(cx+k)} {f(cy-k*0.35)} {f(cx+r)} {f(cy)} "
         f"C {f(cx+k)} {f(cy+k*0.35)} {f(cx+k*0.35)} {f(cy+k)} {f(cx)} {f(cy+r)} "
         f"C {f(cx-k*0.35)} {f(cy+k)} {f(cx-k)} {f(cy+k*0.35)} {f(cx-r)} {f(cy)} "
         f"C {f(cx-k)} {f(cy-k*0.35)} {f(cx-k*0.35)} {f(cy-k)} {f(cx)} {f(cy-r)} Z")
    return f'<path d="{d}" fill="{GOLD_L}" fill-opacity="{op}"/>'


def crown():
    """douze marques ordonnées sur l'arc supérieur."""
    o = []
    a0, a1 = -63.0, 63.0
    for i in range(12):
        a = a0 + (a1 - a0) * i / 11
        x, y = pt(a, R_CROWN)
        prox = 1 - abs(a) / 63.0                     # plus vives au sommet
        o.append(star(x, y, lerp(7.0, 10.5, prox), lerp(0.62, 0.95, prox)))
    return "\n".join(o)


def crescent(thick=11.0, n=220):
    """limbe lunaire : sillon échantillonné point par point, effilé aux bouts.

    L'épaisseur suit (1-u²) : maximale au nadir, nulle aux extrémités.
    """
    a0, a1 = 103.0, 257.0
    mid, half = (a0 + a1) / 2, (a1 - a0) / 2
    outer, inner = [], []
    for i in range(n + 1):
        a = a0 + (a1 - a0) * i / n
        u = (a - mid) / half
        e = thick * max(0.0, 1 - u * u) ** 1.05
        outer.append(pt(a, R_MOON))
        inner.append(pt(a, R_MOON - e))
    pts = outer + inner[::-1]
    d = "M " + " L ".join(f"{f(x)} {f(y)}" for x, y in pts) + " Z"
    return (f'<path d="{d}" fill="{GOLD_L}" fill-opacity="0.60"/>'
            f'<path d="{d}" fill="none" stroke="#FDF4DF" stroke-width="0.6" stroke-opacity="0.45"/>')


def deg_labels():
    o = []
    for a, tx in ((0, "0°"), (90, "90°"), (180, "180°"), (270, "270°")):
        x, y = pt(a, R_OUT + 48)
        o.append(f'<text x="{f(x)}" y="{f(y+5)}" text-anchor="middle" class="deg">{tx}</text>')
    return "\n".join(o)


def sediment(y0, y1, x0, x1, op=0.046):
    """sédiment : hachures qui se densifient vers le bas."""
    o, y = [], y1
    while y > y0:
        t = (y1 - y) / (y1 - y0)
        o.append(f'<line x1="{f(x0)}" y1="{f(y)}" x2="{f(x1)}" y2="{f(y)}" '
                 f'stroke="{GOLD_L}" stroke-width="0.7" stroke-opacity="{f(op*(1-t)**1.3)}"/>')
        y -= 4.0 + 26.0 * (t ** 1.9)
    return "\n".join(o)


def registration():
    """croix de repérage aux quatre angles de la feuille."""
    o, s = [], 9
    for x in (M - 44, W - M + 44):
        for y in (M - 44, H - M + 44):
            o.append(f'<line x1="{f(x-s)}" y1="{f(y)}" x2="{f(x+s)}" y2="{f(y)}" stroke="{GOLD}" stroke-width="0.8" stroke-opacity="0.30"/>'
                     f'<line x1="{f(x)}" y1="{f(y-s)}" x2="{f(x)}" y2="{f(y+s)}" stroke="{GOLD}" stroke-width="0.8" stroke-opacity="0.30"/>')
    return "\n".join(o)


def axis():
    o = []
    o.append(f'<line x1="{f(CX)}" y1="196" x2="{f(CX)}" y2="{f(CY-R_OUT-58)}" stroke="{GOLD}" stroke-width="0.8" stroke-opacity="0.22"/>')
    o.append(f'<line x1="{f(CX)}" y1="{f(CY+R_OUT+58)}" x2="{f(CX)}" y2="1176" stroke="{GOLD}" stroke-width="0.8" stroke-opacity="0.22"/>')
    for y in (238, 1134):
        o.append(f'<line x1="{f(CX-11)}" y1="{f(y)}" x2="{f(CX+11)}" y2="{f(y)}" stroke="{GOLD}" stroke-width="0.8" stroke-opacity="0.30"/>')
    return "\n".join(o)


# ---------------------------------------------------------------- document
svg = f"""
<svg class="plate" viewBox="0 0 {W} {H}" width="{W}" height="{H}" xmlns="http://www.w3.org/2000/svg">
  <defs>
    <linearGradient id="night" x1="0" y1="1" x2="0" y2="0">
      <stop offset="0"    stop-color="{NIGHT_D}"/>
      <stop offset="0.42" stop-color="{NIGHT_M}"/>
      <stop offset="0.80" stop-color="{NIGHT_U}"/>
      <stop offset="1"    stop-color="#10224C"/>
    </linearGradient>
    <radialGradient id="halo" cx="0.5" cy="0.5" r="0.5">
      <stop offset="0"    stop-color="{GOLD_L}" stop-opacity="0.30"/>
      <stop offset="0.28" stop-color="{GOLD}"   stop-opacity="0.13"/>
      <stop offset="0.62" stop-color="#2E4B92"  stop-opacity="0.07"/>
      <stop offset="1"    stop-color="#2E4B92"  stop-opacity="0"/>
    </radialGradient>
    <radialGradient id="core" cx="0.5" cy="0.5" r="0.5">
      <stop offset="0"    stop-color="#FFFDF8" stop-opacity="0.92"/>
      <stop offset="0.55" stop-color="#FEF8EA" stop-opacity="0.90"/>
      <stop offset="0.80" stop-color="#FAEDCF" stop-opacity="0.82"/>
      <stop offset="0.94" stop-color="#F2E1B4" stop-opacity="0.62"/>
      <stop offset="1"    stop-color="{GOLD_L}" stop-opacity="0.34"/>
    </radialGradient>
    <radialGradient id="bloom" cx="0.5" cy="0.5" r="0.5">
      <stop offset="0"    stop-color="#F7E7C0" stop-opacity="0.34"/>
      <stop offset="0.34" stop-color="{GOLD_L}" stop-opacity="0.17"/>
      <stop offset="0.66" stop-color="{GOLD}"   stop-opacity="0.06"/>
      <stop offset="1"    stop-color="{GOLD}"   stop-opacity="0"/>
    </radialGradient>
    <linearGradient id="hair" x1="0" y1="0" x2="1" y2="0">
      <stop offset="0"    stop-color="{GOLD}" stop-opacity="0.05"/>
      <stop offset="0.5"  stop-color="{GOLD}" stop-opacity="0.45"/>
      <stop offset="1"    stop-color="{GOLD}" stop-opacity="0.05"/>
    </linearGradient>
    <clipPath id="ring"><path d="{annulus_clip()}" clip-rule="evenodd"/></clipPath>
    <filter id="grain" x="0" y="0" width="100%" height="100%">
      <feTurbulence type="fractalNoise" baseFrequency="0.85" numOctaves="3" seed="7" result="n"/>
      <feColorMatrix in="n" type="saturate" values="0"/>
    </filter>
  </defs>

  <rect width="{W}" height="{H}" fill="url(#night)"/>
  <circle cx="{f(CX)}" cy="{f(CY)}" r="640" fill="url(#halo)"/>

  <g>{sediment(1180, H, 0, W)}</g>

  <g clip-path="url(#ring)">{trame()}</g>

  <circle cx="{f(CX)}" cy="{f(CY)}" r="{R_AP*2.05}" fill="url(#bloom)"/>
  <circle cx="{f(CX)}" cy="{f(CY)}" r="{R_AP}" fill="url(#core)"/>
  <circle cx="{f(CX)}" cy="{f(CY)}" r="{R_AP+15}" fill="none" stroke="{GOLD_L}" stroke-width="0.6" stroke-opacity="0.30"/>

  {crescent()}
  {crown()}

  <circle cx="{f(CX)}" cy="{f(CY)}" r="{R_TRAME}" fill="none" stroke="{GOLD}" stroke-width="0.7" stroke-opacity="0.34"/>
  <circle cx="{f(CX)}" cy="{f(CY)}" r="{R_OUT}" fill="none" stroke="{GOLD}" stroke-width="1.0" stroke-opacity="0.60"/>
  <g>{graduation()}</g>
  <g>{deg_labels()}</g>
  <g>{axis()}</g>

  <line x1="{CL}" y1="158" x2="{CR}" y2="158" stroke="url(#hair)" stroke-width="1"/>
  <line x1="{CL}" y1="1836" x2="{CR}" y2="1836" stroke="url(#hair)" stroke-width="1"/>
  <line x1="{f(CX-336)}" y1="1409" x2="{f(CX-214)}" y2="1409" stroke="{GOLD}" stroke-width="0.9" stroke-opacity="0.42"/>
  <line x1="{f(CX+214)}" y1="1409" x2="{f(CX+336)}" y2="1409" stroke="{GOLD}" stroke-width="0.9" stroke-opacity="0.42"/>
  {registration()}

  <rect class="grain" width="{W}" height="{H}" filter="url(#grain)" opacity="0.055" style="mix-blend-mode:overlay"/>
</svg>
"""

html = f"""<meta charset="utf-8">
<title>Assomption — Complexe Hôtelier GPS</title>
<style>
@font-face {{ font-family:'Display'; src:url(data:font/ttf;base64,{b64('Italiana-Regular.ttf')}) format('truetype'); }}
@font-face {{ font-family:'Mono';    src:url(data:font/ttf;base64,{b64('GeistMono-Regular.ttf')}) format('truetype'); }}
@font-face {{ font-family:'Lyric';   src:url(data:font/ttf;base64,{b64('CrimsonPro-Italic.ttf')}) format('truetype'); font-style:italic; }}

* {{ margin:0; padding:0; box-sizing:border-box; }}
html, body {{ background:{NIGHT_D}; }}
body {{ overflow:hidden; }}
.poster {{ position:relative; width:{W}px; height:{H}px; overflow:hidden;
           transform-origin:top left; -webkit-font-smoothing:antialiased; }}
.plate {{ position:absolute; inset:0; }}
.t {{ position:absolute; left:0; width:100%; text-align:center; white-space:nowrap; }}

.deg {{ font-family:'Mono'; font-size:15px; letter-spacing:0.18em; fill:{GOLD};
        fill-opacity:0.42; }}

.eyebrow {{ top:108px; font-family:'Mono'; font-size:21px; letter-spacing:0.50em;
            color:{GOLD_L}; opacity:0.88; }}
.eyebrow .sep {{ opacity:0.45; }}

.title {{ top:1204px; font-family:'Display'; font-size:150px; line-height:1;
          letter-spacing:0.155em; color:{IVORY}; }}
.measure {{ top:1396px; font-family:'Mono'; font-size:20px; letter-spacing:0.44em;
            color:{GOLD}; }}
.lyric {{ top:1498px; font-family:'Lyric'; font-style:italic; font-size:47px;
          letter-spacing:0.012em; color:{IVORY}; opacity:0.90; }}
.sign {{ top:1616px; font-family:'Mono'; font-size:19px; letter-spacing:0.40em;
         color:{GOLD_L}; opacity:0.70; }}

.foot {{ top:1856px; font-family:'Mono'; font-size:15px; letter-spacing:0.30em;
         color:{GOLD}; opacity:0.44; }}
.foot.l {{ left:{M}px; width:auto; text-align:left; }}
.foot.r {{ left:auto; right:{M}px; width:auto; text-align:right; }}

/* le grain est une affaire de papier photographique : il reste au PNG.
   Le PDF garde un tracé vectoriel pur, net à toute échelle d'impression. */
@media print {{
  html, body {{ width:1122.52px; height:1587.4px; overflow:hidden; }}
  .poster {{ transform:scale(0.8017999); }}
  .grain {{ display:none; }}
}}
</style>

<div class="poster">
{svg}
  <div class="t eyebrow">COMPLEXE H&Ocirc;TELIER <span class="sep">·</span> GPS</div>
  <div class="t title">ASSOMPTION</div>
  <div class="t measure">15 AO&Ucirc;T <span>·</span> 2026</div>
  <div class="t lyric">&laquo;&nbsp;Que ce jour vous soit doux et lumineux&nbsp;&raquo;</div>
  <div class="t sign">TOUTE L&rsquo;&Eacute;QUIPE VOUS SOUHAITE UNE HEUREUSE F&Ecirc;TE</div>
  <div class="t foot l">FIG. I &mdash; ASCENSION</div>
  <div class="t foot r">OBS. XII &Eacute;TOILES</div>
</div>
"""

with open(OUT, "w", encoding="utf-8") as fh:
    fh.write(html)
print("html:", OUT, os.path.getsize(OUT), "octets")
