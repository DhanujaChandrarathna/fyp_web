"""
Generates a light grey placeholder PNG at every figure path referenced by
src/data/scenarios.js, so the site is fully navigable before the real MATLAB
exports exist.

    python scripts/make_placeholders.py            # only missing files
    python scripts/make_placeholders.py --force    # overwrite everything

Placeholders are detectable: each carries a 'dc-placeholder' PNG text chunk,
so --force will never overwrite a real exported figure.
"""
import json
import subprocess
import sys
from pathlib import Path

from PIL import Image, ImageDraw, ImageFont
from PIL.PngImagePlugin import PngInfo

ROOT = Path(__file__).resolve().parent.parent
PUBLIC = ROOT / "public"
W, H = 1200, 900

BG = (246, 246, 243)
HATCH = (238, 238, 233)
BORDER = (207, 207, 201)
INK = (23, 25, 27)
MUTED = (91, 97, 103)
ACCENT = (15, 92, 104)

FONT_DIR = Path("C:/Windows/Fonts")


def font(name, size):
    for candidate in (FONT_DIR / name, FONT_DIR / name.lower()):
        if candidate.exists():
            return ImageFont.truetype(str(candidate), size)
    return ImageFont.load_default()


F_LABEL = font("consolab.ttf", 26)
F_PATH = font("consolab.ttf", 40)
F_META = font("consola.ttf", 26)
F_CAPTION = font("consola.ttf", 24)


def wrap(draw, text, fnt, max_w):
    words, lines, cur = text.split(" "), [], ""
    for w in words:
        trial = f"{cur} {w}".strip()
        if draw.textlength(trial, font=fnt) <= max_w or not cur:
            cur = trial
        else:
            lines.append(cur)
            cur = w
    if cur:
        lines.append(cur)
    return lines


def centered(draw, lines, fnt, y, fill, gap=10):
    for line in lines:
        w = draw.textlength(line, font=fnt)
        draw.text(((W - w) / 2, y), line, font=fnt, fill=fill)
        y += fnt.size + gap
    return y


def is_placeholder(path):
    try:
        with Image.open(path) as im:
            return im.info.get("dc-placeholder") == "1"
    except Exception:
        return False


def make(rec, out):
    img = Image.new("RGB", (W, H), BG)
    d = ImageDraw.Draw(img)

    # faint 45-degree hatch, matching the .plot-hatch treatment in the UI
    for x in range(-H, W, 28):
        d.line([(x, H), (x + H, 0)], fill=HATCH, width=14)

    d.rectangle([0, 0, W - 1, H - 1], outline=BORDER, width=2)

    label = "PLACEHOLDER — EXPORT FROM MATLAB"
    lw = d.textlength(label, font=F_LABEL)
    d.rectangle([(W - lw) / 2 - 18, 96, (W + lw) / 2 + 18, 96 + 46], fill=(255, 255, 255), outline=BORDER)
    d.text(((W - lw) / 2, 106), label, font=F_LABEL, fill=ACCENT)

    y = 300
    y = centered(d, wrap(d, rec["path"], F_PATH, W - 160), F_PATH, y, INK, 14)
    y += 34
    meta = f'{rec["scenario"]}  ·  {rec["kind"]}  ·  {rec["key"]}'
    centered(d, [meta], F_META, y, MUTED)

    caption = rec.get("caption") or ""
    if caption:
        centered(d, wrap(d, caption, F_CAPTION, W - 200), F_CAPTION, y + 80, MUTED, 8)

    size = f"{W} x {H}"
    d.text((W - d.textlength(size, font=F_META) - 28, H - 52), size, font=F_META, fill=BORDER)

    meta_chunk = PngInfo()
    meta_chunk.add_text("dc-placeholder", "1")

    out.parent.mkdir(parents=True, exist_ok=True)
    img.save(out, "PNG", pnginfo=meta_chunk, optimize=True)


def main():
    force = "--force" in sys.argv
    # decode explicitly: the console codepage is not UTF-8 on Windows and the
    # manifest carries em dashes, degree signs and superscripts.
    raw = subprocess.run(
        ["node", str(ROOT / "scripts" / "figure-manifest.mjs"), "--json"],
        cwd=ROOT, capture_output=True, check=True, shell=(sys.platform == "win32"),
    ).stdout
    records = json.loads(raw.decode("utf-8"))

    written = skipped = kept = 0
    for rec in records:
        out = PUBLIC / rec["path"]
        if out.exists():
            if not force:
                skipped += 1
                continue
            if not is_placeholder(out):
                kept += 1
                continue
        make(rec, out)
        written += 1

    print(f"{written} written, {skipped} already present, {kept} real figures left untouched")


if __name__ == "__main__":
    main()
