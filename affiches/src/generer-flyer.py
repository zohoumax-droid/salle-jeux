#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""
Affiche Assomption — Complexe Hôtelier GPS.

Reprend la maquette de l'affiche du 1er août : photo de façade, badge
enseigne, badge date, médaillon, message de vœux, cartes de services,
contact, bandeau tricolore. Palette relevée pixel par pixel sur l'affiche
d'origine.

    python3 generer-flyer.py && node rendre-flyer.js
"""
import base64, math, os

# Polices (OFL) fournies par la compétence canvas-design de Claude Code.
# Surchargeable : AFFICHE_FONTS=/chemin/vers/polices python3 generer-flyer.py
FONTS = os.environ.get("AFFICHE_FONTS",
                       "/root/.claude/skills/synced/canvas-design/canvas-fonts")
HERE = os.path.dirname(os.path.abspath(__file__))
OUT = os.path.join(HERE, "flyer.html")

W, H = 1080, 1524

# ---- palette relevée sur l'affiche du 1er août ----
VERT = "#1E6547"
VERT_F = "#17513A"
ROUGE = "#C41220"
ROUGE_T = "#A9232C"
JAUNE = "#E4BB47"
JAUNE_F = "#B8912C"
CREME = "#FBFAF5"
BLANC = "#FFFFFF"
ENCRE = "#23282B"
GRIS = "#5C6469"
BLEU = "#16357E"          # bleu marial
BLEU_C = "#0E245B"
OR = "#C9A24B"
OR_C = "#E9CE94"


def b64(path):
    with open(path, "rb") as f:
        return base64.b64encode(f.read()).decode()


def font(name):
    return b64(os.path.join(FONTS, name))


def f(v):
    return f"{v:.2f}".rstrip("0").rstrip(".")


# ------------------------------------------------------------- emblème
def emblem(size=186):
    """Médaillon : le soleil, la couronne de douze étoiles, le limbe lunaire.
    Miniature de la planche d'observation — même famille, autre échelle."""
    c = size / 2
    R = c - 3

    def pt(a, r):
        a = math.radians(a)
        return c + r * math.sin(a), c - r * math.cos(a)

    stars = []
    for i in range(12):
        a = -74 + 148 * i / 11
        x, y = pt(a, R * 0.70)
        s = R * 0.055 * (1 + 0.35 * (1 - abs(a) / 74))
        k = s * 0.16
        stars.append(
            f'<path d="M {f(x)} {f(y-s)} C {f(x+k)} {f(y-k)} {f(x+k)} {f(y-k)} {f(x+s)} {f(y)} '
            f'C {f(x+k)} {f(y+k)} {f(x+k)} {f(y+k)} {f(x)} {f(y+s)} '
            f'C {f(x-k)} {f(y+k)} {f(x-k)} {f(y+k)} {f(x-s)} {f(y)} '
            f'C {f(x-k)} {f(y-k)} {f(x-k)} {f(y-k)} {f(x)} {f(y-s)} Z" fill="{OR_C}"/>')

    # limbe lunaire, effilé aux extrémités
    rm, th = R * 0.80, R * 0.055
    outer, inner = [], []
    for i in range(81):
        a = 112 + 136 * i / 80
        u = (a - 180) / 68
        outer.append(pt(a, rm))
        inner.append(pt(a, rm - th * max(0.0, 1 - u * u) ** 1.05))
    lune = "M " + " L ".join(f"{f(x)} {f(y)}" for x, y in outer + inner[::-1]) + " Z"

    rays = []
    for i in range(24):
        a = i * 15
        x1, y1 = pt(a, R * 0.40)
        x2, y2 = pt(a, R * 0.40 + (R * 0.085 if i % 2 == 0 else R * 0.05))
        rays.append(f'<line x1="{f(x1)}" y1="{f(y1)}" x2="{f(x2)}" y2="{f(y2)}" '
                    f'stroke="{OR_C}" stroke-width="1.5" stroke-opacity="0.75"/>')

    return f"""<svg class="emb" viewBox="0 0 {size} {size}" width="{size}" height="{size}">
  <defs>
    <radialGradient id="es" cx="0.5" cy="0.5" r="0.5">
      <stop offset="0" stop-color="#FFFDF6"/><stop offset="0.6" stop-color="#FBEFCB"/>
      <stop offset="1" stop-color="{OR_C}"/>
    </radialGradient>
    <radialGradient id="eb" cx="0.5" cy="0.42" r="0.62">
      <stop offset="0" stop-color="#1D4293"/><stop offset="1" stop-color="{BLEU_C}"/>
    </radialGradient>
  </defs>
  <circle cx="{f(c)}" cy="{f(c)}" r="{f(R)}" fill="url(#eb)"/>
  <circle cx="{f(c)}" cy="{f(c)}" r="{f(R)}" fill="none" stroke="{OR}" stroke-width="2.6"/>
  <circle cx="{f(c)}" cy="{f(c)}" r="{f(R-7)}" fill="none" stroke="{OR_C}" stroke-width="0.9" stroke-opacity="0.45"/>
  {''.join(rays)}
  <circle cx="{f(c)}" cy="{f(c)}" r="{f(R*0.345)}" fill="url(#es)"/>
  <path d="{lune}" fill="{OR_C}" fill-opacity="0.95"/>
  {''.join(stars)}
</svg>"""


ICON_HOTEL = f"""<svg viewBox="0 0 40 40" width="54" height="54">
  <g fill="{VERT}">
    <rect x="6" y="12" width="13.4" height="22.8" rx="1.4"/>
    <rect x="19.4" y="18.4" width="14.6" height="16.4" rx="1.4"/>
    <rect x="3.4" y="34.4" width="33.2" height="2.6" rx="1.3"/>
    <rect x="12" y="4.2" width="1.8" height="7.8" rx="0.9"/>
  </g>
  <path d="M13.8 4.8c2.7.6 4.2 1.5 4.2 2.4s-1.5 1.8-4.2 2.4V4.8Z" fill="{ROUGE}"/>
  <g fill="#FFFFFF">
    <rect x="8.7" y="15.2" width="3.3" height="3.3" rx="0.5"/>
    <rect x="13.5" y="15.2" width="3.3" height="3.3" rx="0.5"/>
    <rect x="8.7" y="20.8" width="3.3" height="3.3" rx="0.5"/>
    <rect x="13.5" y="20.8" width="3.3" height="3.3" rx="0.5"/>
    <rect x="22.2" y="22" width="3.3" height="3.3" rx="0.5"/>
    <rect x="27.4" y="22" width="3.3" height="3.3" rx="0.5"/>
    <rect x="22.2" y="27.6" width="3.3" height="3.3" rx="0.5"/>
    <rect x="27.4" y="27.6" width="3.3" height="3.3" rx="0.5"/>
    <path d="M11 34.8v-6.2a1 1 0 0 1 1-1h2.4a1 1 0 0 1 1 1v6.2Z"/>
  </g>
</svg>"""

ICON_TABLE = f"""<svg viewBox="0 0 40 40" width="54" height="54">
  <g fill="{JAUNE_F}">
    <circle cx="12.8" cy="16.4" r="6.7"/>
    <circle cx="27.2" cy="16.4" r="6.7"/>
    <circle cx="20" cy="12.8" r="7.9"/>
    <rect x="12.2" y="15.2" width="15.6" height="12.4" rx="1"/>
    <rect x="10.6" y="26.6" width="18.8" height="7.6" rx="2.4"/>
  </g>
  <g stroke="#FFFFFF" stroke-width="1.4" stroke-linecap="round" opacity="0.85">
    <path d="M16.4 28.6v3.4"/><path d="M20 28.6v3.4"/><path d="M23.6 28.6v3.4"/>
  </g>
</svg>"""

ICON_TEL = f"""<svg viewBox="0 0 26 26" width="26" height="26" fill="none">
  <path d="M8.4 4.2c.6 0 1.1.4 1.3.9l1.2 3a1.4 1.4 0 0 1-.4 1.6l-1.4 1.2a12 12 0 0 0 5.9 5.9l1.2-1.4a1.4 1.4 0 0 1 1.6-.4l3 1.2c.5.2.9.7.9 1.3v2.9c0 .8-.7 1.5-1.5 1.4C10.8 21.2 4.8 15.2 4.2 5.7c0-.8.6-1.5 1.4-1.5h2.8Z"
        fill="#FFFFFF"/>
</svg>"""


# ------------------------------------------------------------- document
def build(hero_path):
    hero = b64(hero_path)
    html = f"""<meta charset="utf-8">
<title>Assomption 2026 — Complexe Hôtelier GPS</title>
<style>
@font-face {{ font-family:'Bold';  src:url(data:font/ttf;base64,{font('Outfit-Bold.ttf')}) format('truetype'); }}
@font-face {{ font-family:'Sans';  src:url(data:font/ttf;base64,{font('WorkSans-Regular.ttf')}) format('truetype'); font-weight:400; }}
@font-face {{ font-family:'Sans';  src:url(data:font/ttf;base64,{font('WorkSans-Bold.ttf')}) format('truetype'); font-weight:700; }}
@font-face {{ font-family:'Ital';  src:url(data:font/ttf;base64,{font('WorkSans-Italic.ttf')}) format('truetype'); font-style:italic; }}

* {{ margin:0; padding:0; box-sizing:border-box; }}
html, body {{ background:{CREME}; }}
body {{ overflow:hidden; }}
.poster {{ position:relative; width:{W}px; height:{H}px; background:{CREME};
           overflow:hidden; transform-origin:top left;
           display:flex; flex-direction:column; -webkit-font-smoothing:antialiased; }}

/* ---------- photo ---------- */
.hero {{ position:relative; height:726px; flex:none; overflow:hidden; }}
.hero img {{ width:100%; height:100%; object-fit:cover; object-position:center 46%; display:block; }}
.hero .fade {{ position:absolute; left:0; right:0; bottom:0; height:88px;
               background:linear-gradient(to bottom, rgba(251,250,245,0) 0%, rgba(251,250,245,0.55) 52%, {CREME} 100%); }}

.badge-name {{ position:absolute; left:22px; top:26px; background:{BLANC};
               border-radius:12px; padding:14px 22px 15px;
               box-shadow:0 6px 22px rgba(0,0,0,0.20);
               font-family:'Bold'; font-size:27px; line-height:1.14; color:{VERT_F};
               letter-spacing:0.005em; }}
.badge-date {{ position:absolute; left:686px; top:0; width:196px;
               background:{ROUGE}; border-radius:0 0 14px 14px; padding:14px 0 13px;
               box-shadow:0 6px 22px rgba(0,0,0,0.22); text-align:center; color:{BLANC}; }}
.badge-date b {{ display:block; font-family:'Bold'; font-size:40px; line-height:1; letter-spacing:0.01em; }}
.badge-date span {{ display:block; font-family:'Sans'; font-weight:700; font-size:19px;
                    letter-spacing:0.22em; margin-top:5px; opacity:0.95; }}

/* ---------- corps ---------- */
.body {{ flex:1; display:flex; flex-direction:column; padding:0 46px 0; }}

.greet {{ display:flex; align-items:center; gap:32px; margin-top:20px; }}
.emb {{ flex:none; filter:drop-shadow(0 5px 14px rgba(14,36,91,0.22)); }}
.words {{ flex:1; }}
.eyebrow {{ font-family:'Sans'; font-weight:700; font-size:21px; letter-spacing:0.055em;
            color:{VERT}; margin-bottom:9px; }}
.l1 {{ font-family:'Bold'; font-size:60px; line-height:1.06; color:{BLEU}; letter-spacing:-0.005em; }}
.l2 {{ font-family:'Bold'; font-size:60px; line-height:1.06; color:{ROUGE_T}; letter-spacing:-0.005em; }}
.pill {{ display:inline-block; margin-top:16px; background:{JAUNE}; color:#4A3708;
         border-radius:9px; padding:10px 20px 11px;
         font-family:'Sans'; font-weight:700; font-size:20px; letter-spacing:0.035em; }}

/* ---------- services ---------- */
.cards {{ display:flex; gap:26px; margin-top:52px; }}
.card {{ flex:1; background:{BLANC}; border-radius:14px; padding:28px 20px 30px;
         text-align:center; border:1px solid #E7E4DC;
         box-shadow:0 5px 18px rgba(35,40,43,0.07); position:relative; overflow:hidden; }}
.card::before {{ content:''; position:absolute; left:0; right:0; top:0; height:5px; }}
.card.g::before {{ background:{VERT}; }}
.card.j::before {{ background:{JAUNE}; }}
.card h3 {{ font-family:'Bold'; font-size:27px; color:{ENCRE}; margin:9px 0 7px; letter-spacing:0.005em; }}
.card p {{ font-family:'Sans'; font-weight:400; font-size:20px; line-height:1.36; color:{GRIS}; }}

/* ---------- contact ---------- */
.contact {{ margin-top:auto; padding-bottom:42px; text-align:center; }}
.tel {{ display:flex; align-items:center; justify-content:center; gap:15px; }}
.tel .rond {{ width:58px; height:58px; border-radius:50%; background:{VERT};
              display:flex; align-items:center; justify-content:center;
              box-shadow:0 4px 12px rgba(30,101,71,0.30); }}
.tel b {{ font-family:'Bold'; font-size:50px; color:{ROUGE_T}; letter-spacing:0.005em; }}
.addr {{ font-family:'Sans'; font-weight:400; font-size:23px; color:{ENCRE}; margin-top:17px; }}
.addr b {{ font-weight:700; }}
.tag {{ font-family:'Ital'; font-style:italic; font-size:23px; color:{GRIS}; margin-top:15px; }}

/* ---------- bandeau ---------- */
.flag {{ height:22px; flex:none; display:flex; }}
.flag i {{ flex:1; }}
.flag i:nth-child(1) {{ background:{VERT}; }}
.flag i:nth-child(2) {{ background:{JAUNE}; }}
.flag i:nth-child(3) {{ background:{ROUGE}; }}

/* Impression A4 (210 x 297 mm) : la mise à l'échelle couvre la page entière,
   sans liseré blanc — le débord d'un pixel et demi est rogné. */
@media print {{
  html, body {{ width:793.7px; height:1122.52px; overflow:hidden; }}
  .poster {{ transform:scale(0.736562); }}
}}
</style>

<div class="poster">
  <div class="hero">
    <img src="data:image/png;base64,{hero}" alt="Complexe H&ocirc;telier GPS">
    <div class="fade"></div>
    <div class="badge-name">COMPLEXE H&Ocirc;TELIER<br>GPS</div>
    <div class="badge-date"><b>15 AO&Ucirc;T</b><span>2026</span></div>
  </div>

  <div class="body">
    <div class="greet">
      {emblem()}
      <div class="words">
        <div class="eyebrow">COMPLEXE H&Ocirc;TELIER GPS VOUS SOUHAITE</div>
        <div class="l1">UNE BONNE F&Ecirc;TE</div>
        <div class="l2">DE L&rsquo;ASSOMPTION</div>
        <div class="pill">SOLENNIT&Eacute; DE L&rsquo;ASSOMPTION DE MARIE</div>
      </div>
    </div>

    <div class="cards">
      <div class="card g">
        {ICON_HOTEL}
        <h3>COMPLEXE H&Ocirc;TELIER</h3>
        <p>Chambres, suites et terrasses</p>
      </div>
      <div class="card j">
        {ICON_TABLE}
        <h3>RESTAURANT &amp; BAR</h3>
        <p>Cuisine locale et internationale,<br>grands vins</p>
      </div>
    </div>

    <div class="contact">
      <div class="tel"><span class="rond">{ICON_TEL}</span><b>+229 01 60 28 10 10</b></div>
      <div class="addr">Cotonou &middot; B&eacute;nin &nbsp;•&nbsp; <b>Votre destination d&rsquo;exception</b></div>
      <div class="tag">&laquo;&nbsp;Donnons du plaisir au corps et &agrave; l&rsquo;&acirc;me&nbsp;&raquo;</div>
    </div>
  </div>

  <div class="flag"><i></i><i></i><i></i></div>
</div>
"""
    with open(OUT, "w", encoding="utf-8") as fh:
        fh.write(html)
    print("html:", OUT, os.path.getsize(OUT), "octets")


if __name__ == "__main__":
    build(os.path.join(HERE, "photo-facade.png"))
