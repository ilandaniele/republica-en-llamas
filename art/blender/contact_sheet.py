"""Side-by-side contact sheet: current illustration (left) against a candidate (right).

    python art/blender/contact_sheet.py OUT.png ID=CANDIDATE.webp[=LABEL] [...]

The left image is read from git at recompose.SOURCE_REV, so the sheet shows the
change even after the candidate has been installed.
"""

import sys
from pathlib import Path

from PIL import Image, ImageDraw

from recompose import source_image

CELL = (480, 270)
LABEL = 18
BACKGROUND = "#1A1A2E"
INK = "#F4F1E8"


def thumbnail(image: Image.Image) -> Image.Image:
    image = image.convert("RGBA")
    scale = min(CELL[0] / image.width, CELL[1] / image.height)
    size = (max(1, round(image.width * scale)), max(1, round(image.height * scale)))
    return image.resize(size, Image.Resampling.NEAREST)


def main() -> None:
    out, *pairs = sys.argv[1:]
    rows = [(pair.split("=") + ["after"])[:3] for pair in pairs]
    sheet = Image.new("RGBA", (CELL[0] * 2, (CELL[1] + LABEL) * len(rows)), BACKGROUND)
    draw = ImageDraw.Draw(sheet)
    for row, (asset_id, candidate, label) in enumerate(rows):
        top = row * (CELL[1] + LABEL)
        draw.text((4, top + 3), f"{asset_id}  before", fill=INK)
        draw.text((CELL[0] + 4, top + 3), label, fill=INK)
        for column, image in enumerate((source_image(asset_id), Image.open(candidate))):
            thumb = thumbnail(image)
            sheet.alpha_composite(thumb, (column * CELL[0], top + LABEL))
    Path(out).parent.mkdir(parents=True, exist_ok=True)
    sheet.convert("RGB").quantize(256, dither=Image.Dither.NONE).save(out, optimize=True)
    print(f"wrote {out} ({len(rows)} rows)")


if __name__ == "__main__":
    main()
