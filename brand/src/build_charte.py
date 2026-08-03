"""Assemble la charte de marque MAFOYA ONG en une page HTML autonome."""
import base64
import os
import re

ICI = os.path.dirname(os.path.abspath(__file__))
BRAND = os.path.dirname(ICI)                       # dossier brand/
FONTS = os.path.join(ICI, "package", "files")      # cf. README
ORIGINAL = os.path.join(ICI, "logo-origine.jpg")   # scan du logo d'origine

PALETTE = [
    ("Bleu MAFOYA", "#12609E", "Mot-symbole, titres, liens."),
    ("Bleu profond", "#0C4370", "Fonds sombres, version monochrome."),
    ("Jaune espoir", "#F4C01B", "Étoile, « ONG », accents."),
    ("Vert", "#0E9A5B", "Traîne de la comète."),
    ("Rouge", "#E0342B", "Traîne de la comète, alertes."),
    ("Encre", "#1E3A5C", "Signature, texte courant."),
]

FICHIERS = [
    ("mafoya-logo.svg", "Logo horizontal couleur — usage par défaut."),
    ("mafoya-logo-blanc.svg", "Logo horizontal pour fond sombre ou photo."),
    ("mafoya-logo-monochrome.svg", "Une seule couleur (bleu profond) — tampon, gravure."),
    ("mafoya-logo-noir.svg", "Une seule couleur noire — photocopie, fax, petites annonces."),
    ("mafoya-logo-vertical.svg", "Version empilée pour formats étroits ou carrés."),
    ("mafoya-logo-vertical-blanc.svg", "Version empilée pour fond sombre."),
    ("mafoya-symbole.svg", "Comète seule, fond transparent."),
    ("mafoya-avatar.svg", "Comète sur pastille ronde bleue — réseaux sociaux."),
    ("mafoya-favicon.svg", "Comète sur carré blanc arrondi — onglet, application."),
    ("mafoya-zone-protection.svg", "Schéma de la marge minimale autour du logo."),
    ("png/…", "Mêmes visuels en PNG (32 à 2400 px) pour Word, WhatsApp, l'imprimeur."),
]


def b64(path):
    with open(path, "rb") as f:
        return base64.b64encode(f.read()).decode()


def inline_svg(nom):
    """SVG prêt à être inséré dans la page : responsive, sans doublon d'attributs."""
    with open(os.path.join(BRAND, nom)) as f:
        svg = f.read()
    # on retire width/height : la taille vient de la feuille de style de la page
    svg = re.sub(r'\s(width|height)="\d+"', "", svg, count=2)
    return svg.strip()


def palette_html():
    out = []
    for nom, hexa, role in PALETTE:
        out.append(
            f'<div class="teinte"><div class="bloc" style="background:{hexa}"></div>'
            f'<div class="info"><div class="nom">{nom}</div>'
            f'<div class="hex">{hexa}</div><div class="role">{role}</div></div></div>')
    return "\n        ".join(out)


def fichiers_html():
    return "\n            ".join(
        f"<tr><td><code>{f}</code></td><td>{u}</td></tr>" for f, u in FICHIERS)


if __name__ == "__main__":
    with open(os.path.join(ICI, "charte.tpl.html")) as f:
        page = f.read()

    remplacements = {
        "__F400__": b64(f"{FONTS}/poppins-latin-400-normal.woff2"),
        "__F600__": b64(f"{FONTS}/poppins-latin-600-normal.woff2"),
        "__F700__": b64(f"{FONTS}/poppins-latin-700-normal.woff2"),
        "__F300I__": b64(f"{FONTS}/poppins-latin-300-italic.woff2"),
        "__ORIGINAL__": b64(ORIGINAL),
        "__LOGO_BLANC__": inline_svg("mafoya-logo-blanc.svg"),
        "__LOGO_MONO__": inline_svg("mafoya-logo-monochrome.svg"),
        "__LOGO_VERTICAL_BLANC__": inline_svg("mafoya-logo-vertical-blanc.svg"),
        "__LOGO_VERTICAL__": inline_svg("mafoya-logo-vertical.svg"),
        "__LOGO__": inline_svg("mafoya-logo.svg"),
        "__SYMBOLE__": inline_svg("mafoya-symbole.svg"),
        "__AVATAR__": inline_svg("mafoya-avatar.svg"),
        "__PROTECTION__": inline_svg("mafoya-zone-protection.svg"),
        "__PALETTE__": palette_html(),
        "__FICHIERS__": fichiers_html(),
    }
    for cle, val in remplacements.items():
        page = page.replace(cle, val)

    assert "__" not in re.sub(r"[A-Za-z0-9+/=]{40,}", "", page), "placeholder non remplacé"
    page = "<title>MAFOYA ONG — Charte de marque</title>\n" + page
    dest = os.path.join(BRAND, "index.html")
    with open(dest, "w") as f:
        f.write(page)
    print(f"  brand/index.html  ({len(page) // 1024} ko)")
