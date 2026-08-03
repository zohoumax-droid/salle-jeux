"""Génère la famille de logos MAFOYA ONG (SVG, texte vectorisé, sans dépendance police)."""
import math
import os
from text2path import text_path

ICI = os.path.dirname(os.path.abspath(__file__))
OUT = os.path.dirname(ICI)          # dossier brand/

# ---------------------------------------------------------------- palette
BLEU = "#12609E"     # bleu MAFOYA
BLEU_F = "#0C4370"   # bleu profond
JAUNE = "#F4C01B"    # jaune espoir
VERT = "#0E9A5B"     # vert
ROUGE = "#E0342B"    # rouge
ENCRE = "#1E3A5C"    # encre (signature)


# ------------------------------------------------------- géométrie comète
def _pt(cx, cy, r, deg):
    a = math.radians(deg)
    return (cx + r * math.cos(a), cy - r * math.sin(a))


def _ribbon_pts(cx, cy, rad, a_from, a_to, w_from, w_to, steps=56, power=1.6):
    outer, inner = [], []
    for i in range(steps + 1):
        t = i / steps
        a = a_from + (a_to - a_from) * t
        w = w_from + (w_to - w_from) * (t ** power)
        outer.append(_pt(cx, cy, rad + w / 2, a))
        inner.append(_pt(cx, cy, rad - w / 2, a))
    return outer + inner[::-1]


def _star_pts(cx, cy, r_out, rot=0.0, ratio=0.42):
    r_in = r_out * ratio
    return [_pt(cx, cy, r_out if i % 2 == 0 else r_in, 90 + rot + i * 36)
            for i in range(10)]


def _d(pts):
    return "M " + " L ".join(f"{x:.2f},{y:.2f}" for x, y in pts) + " Z"


# tracé de référence de la comète (repère libre, recadré ensuite)
CX, CY, RAD, A_STAR = 100.0, 112.0, 66.0, 138.0
_STAR_C = _pt(CX, CY, RAD, A_STAR)

_FORMES = [
    ("vert", _ribbon_pts(CX, CY, RAD, 232, A_STAR, 2.5, 26.0, power=2.0)),
    ("rouge", _ribbon_pts(CX, CY, RAD, A_STAR, -10, 26.0, 2.5, power=0.55)),
    ("etoile", _star_pts(_STAR_C[0], _STAR_C[1], 54, rot=-16)),
]


def _bbox():
    xs = [p[0] for _, pts in _FORMES for p in pts]
    ys = [p[1] for _, pts in _FORMES for p in pts]
    return min(xs), min(ys), max(xs), max(ys)


BB = _bbox()
MW, MH = BB[2] - BB[0], BB[3] - BB[1]   # dimensions réelles du symbole


def comete(x, y, h, mono=None, couleurs=(VERT, ROUGE, JAUNE), sep=None):
    """Place la comète : coin haut-gauche (x, y), hauteur h. Retourne (svg, largeur).

    `sep` : couleur du liseré qui détache l'étoile de la traîne en version
    monochrome (couleur du fond sur lequel le logo est posé).
    """
    s = h / MH
    w = MW * s
    tx = x - BB[0] * s
    ty = y - BB[1] * s
    c = {"vert": mono or couleurs[0], "rouge": mono or couleurs[1],
         "etoile": mono or couleurs[2]}
    g = [f'<g transform="translate({tx:.2f},{ty:.2f}) scale({s:.4f})">']
    for nom, pts in _FORMES:
        extra = ""
        if nom == "etoile" and sep:
            extra = (f' stroke="{sep}" stroke-width="9" stroke-linejoin="miter"'
                     ' stroke-miterlimit="10" paint-order="stroke fill"')
        g.append(f'<path d="{_d(pts)}" fill="{c[nom]}"{extra}/>')
    g.append("</g>")
    return "\n    ".join(g), w


# ------------------------------------------------------------- typographie
CAP = 0.705                       # hauteur de capitale Poppins (em)
KERN = {1: -0.018, 2: -0.012, 4: -0.020}   # MA|F, AF|O, OY|A
WORD_TRACK = 0.008
TAG_TRACK = 0.075


def mot(size, x, y, color, track=WORD_TRACK):
    d, w = text_path("MAFOYA", 700, size, track, x=x, y=y, kern=KERN)
    return f'<path d="{d}" fill="{color}"/>', w


def ong(size, x, y, color, track=0.10):
    d, w = text_path("ONG", 700, size, track, x=x, y=y)
    return f'<path d="{d}" fill="{color}"/>', w


def signature(size, x, y, color, track=TAG_TRACK):
    d, w = text_path("Tout en espoir !", 300, size, track, italic=True, x=x, y=y)
    return f'<path d="{d}" fill="{color}"/>', w


def largeur(txt, weight, size, track, italic=False):
    _, w = text_path(txt, weight, size, track, italic=italic)
    return w


HEAD = ('<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 {w} {h}" '
        'width="{w}" height="{h}" role="img" aria-label="{alt}">\n'
        '  <title>{alt}</title>\n')
ALT = "MAFOYA ONG — Tout en espoir !"


def ecrire(nom, contenu):
    with open(os.path.join(OUT, nom), "w") as f:
        f.write(contenu)
    print(f"  {nom:34s} {len(contenu) // 1024 or 1} ko")


# --------------------------------------------------------------- variantes
def logo_horizontal(nom, c_mot, c_ong, c_sig, mono=None, fond=None, sep=None):
    """Lockup principal : comète à gauche, MAFOYA + ONG, signature dessous."""
    P = 28.0                       # marge
    W_SIZE, O_SIZE, S_SIZE = 136.0, 72.0, 41.0
    cap = W_SIZE * CAP
    base = P + cap                 # ligne de base du mot
    sig_y = base + 62.0
    sig_bas = sig_y + S_SIZE * 0.06
    mark_h = sig_bas - P + 6       # la comète cadre le bloc texte
    mark, mark_w = comete(P, P - 4, mark_h, mono=mono, sep=sep)
    tx = P + mark_w + 52
    p_mot, w_mot = mot(W_SIZE, tx, base, c_mot)
    x_ong = tx + w_mot + 32
    p_ong, w_ong = ong(O_SIZE, x_ong, base, c_ong)
    p_sig, _ = signature(S_SIZE, tx, sig_y, c_sig)
    W = round(x_ong + w_ong + P)
    H = round(sig_bas + P)
    out = HEAD.format(w=W, h=H, alt=ALT)
    if fond:
        out += f'  <rect width="{W}" height="{H}" fill="{fond}"/>\n'
    out += f"  {mark}\n  {p_mot}\n  {p_ong}\n  {p_sig}\n</svg>\n"
    ecrire(nom, out)


def logo_vertical(nom, c_mot, c_ong, c_sig, mono=None, fond=None):
    """Lockup empilé : comète centrée, MAFOYA dessous, ONG | signature."""
    P = 34.0
    W_SIZE = 128.0
    O_SIZE, S_SIZE = W_SIZE * 0.35, W_SIZE * 0.30
    _, w_mot = text_path("MAFOYA", 700, W_SIZE, WORD_TRACK, kern=KERN)
    W = round(w_mot + 2 * P)
    cx = W / 2
    mark_h = 210.0
    mark, mark_w = comete(0, 0, mark_h, mono=mono)
    base = P + mark_h + 52 + W_SIZE * CAP
    sig_y = base + 60
    H = round(sig_y + S_SIZE * 0.08 + P)
    out = HEAD.format(w=W, h=H, alt=ALT)
    if fond:
        out += f'  <rect width="{W}" height="{H}" fill="{fond}"/>\n'
    mark, _ = comete(cx - mark_w / 2, P, mark_h, mono=mono)
    p_mot, _ = mot(W_SIZE, cx - w_mot / 2, base, c_mot)
    # ligne « ONG | Tout en espoir ! » centrée
    w_ong = largeur("ONG", 700, O_SIZE, 0.16)
    w_sig = largeur("Tout en espoir !", 300, S_SIZE, TAG_TRACK, italic=True)
    gap = W_SIZE * 0.26
    x0 = cx - (w_ong + 2 * gap + w_sig) / 2
    p_ong, _ = ong(O_SIZE, x0, sig_y, c_ong, track=0.16)
    p_sig, _ = signature(S_SIZE, x0 + w_ong + 2 * gap, sig_y, c_sig)
    rx = x0 + w_ong + gap
    ry1 = sig_y - S_SIZE * CAP
    filet = (f'<rect x="{rx:.2f}" y="{ry1:.2f}" width="2.6" '
             f'height="{S_SIZE * CAP + 4:.2f}" rx="1.3" fill="{c_sig}" opacity="0.45"/>')
    out += f"  {mark}\n  {p_mot}\n  {p_ong}\n  {filet}\n  {p_sig}\n</svg>\n"
    ecrire(nom, out)


def zone_protection(nom):
    """Schéma de la zone de protection : marge = hauteur du M."""
    P = 28.0
    W_SIZE, O_SIZE, S_SIZE = 136.0, 72.0, 41.0
    cap = W_SIZE * CAP                      # = hauteur du M = marge de protection
    base = P + cap
    sig_y = base + 62.0
    sig_bas = sig_y + S_SIZE * 0.06
    mark_h = sig_bas - P + 6
    mark, mark_w = comete(P, P - 4, mark_h)
    tx = P + mark_w + 52
    p_mot, w_mot = mot(W_SIZE, tx, base, BLEU)
    x_ong = tx + w_mot + 32
    p_ong, w_ong = ong(O_SIZE, x_ong, base, JAUNE)
    p_sig, _ = signature(S_SIZE, tx, sig_y, ENCRE)
    lw, lh = x_ong + w_ong + P, sig_bas + P          # boîte du logo
    m = cap                                          # marge
    W, H = round(lw + 2 * m), round(lh + 2 * m)
    out = HEAD.format(w=W, h=H, alt="MAFOYA ONG — zone de protection")
    out += f'  <rect width="{W}" height="{H}" fill="#F3F6FA"/>\n'
    out += (f'  <rect x="1" y="1" width="{W - 2}" height="{H - 2}" fill="none" '
            f'stroke="{BLEU}" stroke-width="2" stroke-dasharray="9 7" opacity="0.55"/>\n')
    out += (f'  <rect x="{m}" y="{m}" width="{lw}" height="{lh}" fill="#FFFFFF" '
            f'stroke="{BLEU}" stroke-width="2" opacity="0.9"/>\n')
    # repère « hauteur du M » dans la marge haute
    fleche = (f'  <g stroke="{ROUGE}" stroke-width="2" fill="none">'
              f'<path d="M {m/2:.1f},{m*0.15:.1f} V {m*0.85:.1f}"/>'
              f'<path d="M {m/2-6:.1f},{m*0.25:.1f} L {m/2:.1f},{m*0.13:.1f} L {m/2+6:.1f},{m*0.25:.1f}"/>'
              f'<path d="M {m/2-6:.1f},{m*0.75:.1f} L {m/2:.1f},{m*0.87:.1f} L {m/2+6:.1f},{m*0.75:.1f}"/>'
              f'</g>\n')
    out += fleche
    d_lbl, _ = text_path("= hauteur du M", 600, 26, 0.02, x=m + 14, y=m * 0.62)
    out += f'  <path d="{d_lbl}" fill="{ROUGE}"/>\n'
    out += f"  <g transform=\"translate({m},{m})\">\n    {mark}\n  {p_mot}\n  {p_ong}\n  {p_sig}\n  </g>\n</svg>\n"
    ecrire(nom, out)


def symbole(nom, mono=None, fond=None, forme="carre"):
    """Comète seule : favicon, avatar, tampon."""
    W = H = 240
    marge = 40 if fond else 8
    mark_h = H - 2 * marge
    mark, mark_w = comete(0, 0, mark_h, mono=mono)
    mark, _ = comete((W - mark_w) / 2, marge, mark_h, mono=mono)
    out = HEAD.format(w=W, h=H, alt="MAFOYA ONG")
    if fond:
        if forme == "rond":
            out += f'  <circle cx="120" cy="120" r="120" fill="{fond}"/>\n'
        else:
            out += f'  <rect width="{W}" height="{H}" rx="54" fill="{fond}"/>\n'
    out += f"  {mark}\n</svg>\n"
    ecrire(nom, out)


if __name__ == "__main__":
    os.makedirs(OUT, exist_ok=True)
    print("Génération :")
    logo_horizontal("mafoya-logo.svg", BLEU, JAUNE, ENCRE)
    logo_horizontal("mafoya-logo-blanc.svg", "#FFFFFF", JAUNE, "#CFDDEA")
    logo_horizontal("mafoya-logo-monochrome.svg", BLEU_F, BLEU_F, BLEU_F,
                    mono=BLEU_F, sep="#FFFFFF")
    logo_horizontal("mafoya-logo-noir.svg", "#111111", "#111111", "#111111",
                    mono="#111111", sep="#FFFFFF")
    logo_vertical("mafoya-logo-vertical.svg", BLEU, JAUNE, ENCRE)
    logo_vertical("mafoya-logo-vertical-blanc.svg", "#FFFFFF", JAUNE, "#CFDDEA")
    zone_protection("mafoya-zone-protection.svg")
    symbole("mafoya-symbole.svg")
    symbole("mafoya-avatar.svg", fond=BLEU_F, forme="rond")
    symbole("mafoya-favicon.svg", fond="#FFFFFF", forme="carre")
