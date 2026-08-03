"""Exports PNG (fonds transparents) de la famille de logos MAFOYA ONG."""
import os
import cairosvg

ICI = os.path.dirname(os.path.abspath(__file__))
SRC = os.path.dirname(ICI)          # dossier brand/
DST = os.path.join(SRC, "png")

EXPORTS = [
    ("mafoya-logo.svg", "mafoya-logo-1200.png", 1200),
    ("mafoya-logo.svg", "mafoya-logo-2400.png", 2400),
    ("mafoya-logo-blanc.svg", "mafoya-logo-blanc-2400.png", 2400),
    ("mafoya-logo-monochrome.svg", "mafoya-logo-monochrome-2400.png", 2400),
    ("mafoya-logo-vertical.svg", "mafoya-logo-vertical-1600.png", 1600),
    ("mafoya-symbole.svg", "mafoya-symbole-1024.png", 1024),
    ("mafoya-avatar.svg", "mafoya-avatar-1024.png", 1024),
    ("mafoya-favicon.svg", "mafoya-icone-512.png", 512),
    ("mafoya-favicon.svg", "mafoya-icone-192.png", 192),
    ("mafoya-avatar.svg", "mafoya-icone-180.png", 180),
    ("mafoya-favicon.svg", "mafoya-icone-32.png", 32),
]

if __name__ == "__main__":
    os.makedirs(DST, exist_ok=True)
    for src, out, w in EXPORTS:
        cairosvg.svg2png(url=os.path.join(SRC, src),
                         write_to=os.path.join(DST, out),
                         output_width=w)
        print(f"  png/{out}  ({w} px)")
