"""Recompose existing illustrations by cropping a region and scaling it back up.

Used to drop a real president's face from generic scenes and to frame tragedies
symbolically without new art. Crops are in logical pixels of the source's 480x270
grid (4 screen pixels each) and must scale to 1920x1080 by a whole factor, so the
output keeps square pixels and its original colours.

Sources are read from git at SOURCE_REV, so running the script twice gives the same
result.

    python art/blender/recompose.py             # write candidates to art/raw/recompose/
    python art/blender/recompose.py --install   # also overwrite apps/web/public/illustrations/
"""

import io
import subprocess
import sys
from pathlib import Path

from PIL import Image

ROOT = Path(__file__).resolve().parents[2]
ILLUSTRATIONS = "apps/web/public/illustrations"
CANDIDATES = ROOT / "art" / "raw" / "recompose"
SOURCE_REV = "5aab812"
SOURCE_GRID = 4
OUTPUT_SIZE = (1920, 1080)

# id: (left, top, width, height) in logical pixels, plus why.
CROPS: dict[str, tuple[tuple[int, int, int, int], str]] = {
    "int_imf": ((224, 40, 240, 135), "drop Milei, keep handshake, official and document stack"),
    "pol_scandal": ((120, 128, 240, 135), "drop Milei's face, keep raised hands, cash briefcase, microphones"),
    "eco_dollar_blue": ((120, 130, 240, 135), "drop Milei's face, keep coat lined with dollars and the deal"),
    "pol_veto": ((128, 135, 240, 135), "drop Milei's face, keep the veto stamp slamming the bill"),
    "int_war": ((80, 135, 240, 135), "drop Milei and Cristina, keep sash, hands and war-room map"),
    "int_conflicto_iran": ((240, 0, 240, 135), "drop Milei, keep missiles over burning oil field"),
    "guerra_nuke_threat": ((140, 0, 192, 108), "drop Milei and Cristina, keep the missile-strike map"),
    "crisis_impeachment": ((288, 84, 192, 108), "drop Milei, keep legislators pointing at the accused"),
    "arg_fmi_negocio": ((288, 60, 192, 108), "drop Milei, keep IMF officials pressing the deal"),
    "event_malvinas_004": ((40, 135, 240, 135), "drop the sinking ship, keep the grieving war-room table"),
}


def source_image(asset_id: str) -> Image.Image:
    blob = subprocess.run(
        ["git", "show", f"{SOURCE_REV}:{ILLUSTRATIONS}/{asset_id}.webp"],
        cwd=ROOT,
        check=True,
        capture_output=True,
    ).stdout
    return Image.open(io.BytesIO(blob)).convert("RGB")


def recompose(asset_id: str, box: tuple[int, int, int, int]) -> Image.Image:
    left, top, width, height = box
    scale = OUTPUT_SIZE[0] // width
    if (width * scale, height * scale) != OUTPUT_SIZE:
        raise ValueError(f"{asset_id}: crop {width}x{height} does not scale to {OUTPUT_SIZE}")
    image = source_image(asset_id)
    grid = image.resize((image.width // SOURCE_GRID, image.height // SOURCE_GRID), Image.Resampling.NEAREST)
    crop = grid.crop((left, top, left + width, top + height))
    return crop.resize(OUTPUT_SIZE, Image.Resampling.NEAREST)


def main() -> None:
    install = "--install" in sys.argv[1:]
    CANDIDATES.mkdir(parents=True, exist_ok=True)
    for asset_id, (box, reason) in CROPS.items():
        image = recompose(asset_id, box)
        image.save(CANDIDATES / f"{asset_id}.webp", "WEBP", lossless=True)
        if install:
            image.save(ROOT / ILLUSTRATIONS / f"{asset_id}.webp", "WEBP", lossless=True)
        print(f"{asset_id}: {reason}")


if __name__ == "__main__":
    main()
