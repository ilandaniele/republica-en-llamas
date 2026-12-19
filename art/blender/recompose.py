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
    "event_hist_mal_001": ((288, 0, 192, 108), "drop the armed combat landing, keep the flag raised over the islands"),
    "event_malvinas_003": ((240, 0, 240, 135), "drop Galtieri and the landing troops, keep jets and smoke over the islands"),
    "event_arg_009": ((120, 0, 240, 135), "drop Milei's hair, keep the chamber voting the impeachment"),
    "event_con_001": ((160, 0, 320, 180), "drop Milei's back, keep CFK pulling the legislators' strings"),
    "event_con_002": ((128, 40, 320, 180), "drop Milei, keep judges, gavel and protesters"),
    "event_con_005": ((0, 0, 320, 180), "drop Milei, keep CFK's speech"),
    "event_con_006": ((80, 135, 240, 135), "drop Milei, keep the cracked coin and ruined savers"),
    "event_scn_003": ((0, 135, 240, 135), "drop Milei, keep the cracked coin and ruined savers"),
    "event_scn_005": ((0, 50, 192, 108), "drop the celebrants, keep guarded gate, protesters, pool and leaked photo"),
    "event_eco_002": ((0, 135, 240, 135), "drop Milei and the investor's face, keep cash briefcase and port plans"),
    "event_eco_003": ((120, 125, 240, 135), "drop Milei, keep collapsing banks on the map"),
    "event_eco_004": ((288, 40, 192, 108), "drop Milei, keep protesters with cut signs and the papers"),
    "event_eco_006": ((210, 80, 240, 135), "drop Milei, keep cash briefcase and IMF conditions scroll"),
    "event_geo_001": ((280, 90, 192, 108), "drop Milei, keep officials and the family by candlelight"),
    "event_geo_003": ((60, 108, 240, 135), "drop Milei and Putin's faces, keep farmers and the grain handshake"),
    "event_geo_004": ((232, 135, 240, 135), "drop Milei and the foreign leaders, keep the arms table and globe"),
    "event_int_002": ((40, 80, 240, 135), "drop Milei, keep the aid handshake and cash briefcase"),
    "event_int_006": ((0, 10, 192, 108), "drop Milei, keep the sanctioning bloc and crashing chart"),
    "event_int_007": ((288, 120, 192, 108), "drop Milei, keep cash pile and cheering port workers"),
    "event_life_mkt_001": ((160, 30, 320, 180), "drop Milei, keep investors with the lifebuoy over the map"),
    "event_life_pop_001": ((288, 40, 192, 108), "drop Milei's back, keep the rally crowd and Congress"),
    "event_life_res_001": ((120, 118, 240, 135), "drop Milei and Xi's faces, keep the swap handshake, cash and gold"),
    "event_soc_005": ((288, 60, 192, 108), "drop Milei, keep censored screens and protest signs"),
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
