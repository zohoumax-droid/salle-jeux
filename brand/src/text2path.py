"""Convert a text string into an SVG path using a woff font, with tracking control."""
import os

from fontTools.ttLib import TTFont
from fontTools.pens.svgPathPen import SVGPathPen
from fontTools.pens.transformPen import TransformPen
from fontTools.misc.transform import Transform

ICI = os.path.dirname(os.path.abspath(__file__))
FONTS = os.path.join(ICI, "package", "files")   # cf. README : npm pack @fontsource/poppins


def text_path(text, weight=700, size=100, tracking=0.0, italic=False,
              x=0.0, y=0.0, kern=None):
    """tracking in em units (e.g. 0.02 = 2% of size). kern: dict of index->extra em."""
    style = "italic" if italic else "normal"
    font = TTFont(f"{FONTS}/poppins-latin-{weight}-{style}.woff")
    upm = font["head"].unitsPerEm
    cmap = font.getBestCmap()
    gs = font.getGlyphSet()
    hmtx = font["hmtx"]
    scale = size / upm

    pen_out = SVGPathPen(gs, ntos=lambda v: f"{v:.2f}")
    cursor = x
    for i, ch in enumerate(text):
        gname = cmap.get(ord(ch))
        if gname is None:
            raise KeyError(ch)
        t = Transform(scale, 0, 0, -scale, cursor, y)
        tpen = TransformPen(pen_out, t)
        gs[gname].draw(tpen)
        adv = hmtx[gname][0] * scale
        cursor += adv + tracking * size
        if kern and i in kern:
            cursor += kern[i] * size
    return pen_out.getCommands(), cursor - x - tracking * size


def metrics(weight=700, size=100, italic=False):
    style = "italic" if italic else "normal"
    font = TTFont(f"{FONTS}/poppins-latin-{weight}-{style}.woff")
    upm = font["head"].unitsPerEm
    os2 = font["OS/2"]
    return {
        "cap": os2.sCapHeight / upm * size,
        "x": os2.sxHeight / upm * size,
        "asc": font["hhea"].ascent / upm * size,
        "desc": font["hhea"].descent / upm * size,
    }


if __name__ == "__main__":
    print(metrics())
    d, w = text_path("MAFOYA", 700, 100, 0.0)
    print(round(w, 2))
