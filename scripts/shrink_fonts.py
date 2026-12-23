"""Make the web fonts small: only the weights and widths the site uses.

    pip install fonttools brotli && python scripts/shrink_fonts.py

Reads @fontsource-variable/anek-* (SIL Open Font License) from node_modules and
writes frontend/app/fonts/*.woff2. Run it again after a font upgrade or when the
design needs a weight outside 400-700.
"""

import sys
from io import BytesIO
from pathlib import Path

from fontTools import subset
from fontTools.ttLib import TTFont
from fontTools.varLib import instancer

FRONTEND = Path(__file__).resolve().parent.parent / "frontend"
SOURCE = FRONTEND / "node_modules" / "@fontsource-variable"
OUT = FRONTEND / "app" / "fonts"

# family -> script file name in the package
SCRIPTS = {
    "devanagari": "devanagari",
    "bangla": "bengali",
    "tamil": "tamil",
    "telugu": "telugu",
    "gujarati": "gujarati",
    "kannada": "kannada",
    "malayalam": "malayalam",
    "gurmukhi": "gurmukhi",
    "odia": "oriya",
}
WEIGHTS = (400, 700)
WIDTHS = (82, 100)  # headings are condensed, Latin only


def save(font: TTFont, name: str, keep: list[int] | None = None) -> None:
    # A fresh read, because the instancer leaves tables the subsetter can't walk.
    plain = BytesIO()
    font.flavor = None
    font.save(plain)
    plain.seek(0)
    font = TTFont(plain)
    options = subset.Options()
    options.layout_features = ["*"]
    options.hinting = False
    cutter = subset.Subsetter(options)
    cutter.populate(unicodes=keep or list(font.getBestCmap()))
    cutter.subset(font)
    font.flavor = "woff2"
    font.save(OUT / name)
    print(f"{name:20} {(OUT / name).stat().st_size / 1024:6.0f} KB")


def main() -> int:
    OUT.mkdir(parents=True, exist_ok=True)
    latin = SOURCE / "anek-latin" / "files"
    axes = {"wght": WEIGHTS, "wdth": WIDTHS}
    font = TTFont(latin / "anek-latin-latin-standard-normal.woff2")
    save(instancer.instantiateVariableFont(font, axes), "latin.woff2")
    # The rupee sign lives in the 80 KB "extended" file; take only that sign.
    font = TTFont(latin / "anek-latin-latin-ext-standard-normal.woff2")
    save(instancer.instantiateVariableFont(font, axes), "rupee.woff2", keep=[0x20B9])
    # The full stop is shared by six scripts; on its own it never drags in a
    # second script's font.
    files = SOURCE / "anek-devanagari" / "files"
    font = TTFont(files / "anek-devanagari-devanagari-wght-normal.woff2")
    font = instancer.instantiateVariableFont(font, {"wght": WEIGHTS})
    save(font, "danda.woff2", keep=[0x0964, 0x0965])
    for family, script in SCRIPTS.items():
        files = list((SOURCE / f"anek-{family}" / "files").glob(f"*-{script}-wght-normal.woff2"))
        if len(files) != 1:
            print(f"no single file for {family}: {files}", file=sys.stderr)
            return 1
        font = instancer.instantiateVariableFont(TTFont(files[0]), {"wght": WEIGHTS})
        save(font, f"{family}.woff2")
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
