"""Turns the renders of cards_render.py into the pixel-art illustrations of the game.

Run: python art/blender/cards_finish.py <folder that holds only those renders>
Writes apps/web/public/illustrations/mundo_<name>.webp and lists each one in image-manifest.json.
"""

import json
import sys
from pathlib import Path

from PIL import Image, ImageEnhance

ROOT = Path(__file__).resolve().parents[2]
sys.path.insert(0, str(ROOT / "scripts"))

from pixel_core import pixelate_scene, upscale  # noqa: E402

GRID, SIZE = (480, 270), (1920, 1080)
COMMON_COLOURS, ACCENT_COLOURS = 40, 24
BRIGHTNESS, SATURATION = 1.25, 1.35
PREFIX = "mundo_"
ILLUSTRATIONS = ROOT / "apps/web/public/illustrations"
MANIFEST = ROOT / "apps/web/src/assets/image-manifest.json"


def colours_of(picture: Image.Image, count: int, method: Image.Quantize) -> list[tuple[int, int, int]]:
    flat = picture.quantize(count, method=method).getpalette()[: count * 3]
    return [tuple(flat[i : i + 3]) for i in range(0, len(flat), 3)]


def palette_of(picture: Image.Image) -> list[tuple[int, int, int]]:
    """The colours that fill most of the picture, plus the rare ones that carry its accents."""
    small = picture.resize(GRID)
    common = colours_of(small, COMMON_COLOURS, Image.Quantize.MEDIANCUT)
    accents = colours_of(small, ACCENT_COLOURS, Image.Quantize.MAXCOVERAGE)
    return list(dict.fromkeys(common + accents))


def illustrate(render: Path) -> str:
    picture = ImageEnhance.Brightness(Image.open(render).convert("RGB")).enhance(BRIGHTNESS)
    picture = ImageEnhance.Color(picture).enhance(SATURATION)
    scene = PREFIX + render.stem
    finished = upscale(pixelate_scene(picture, GRID, palette_of(picture)), SIZE)
    finished.save(ILLUSTRATIONS / f"{scene}.webp", lossless=True, quality=100, method=6)
    return scene


def main() -> None:
    manifest = json.loads(MANIFEST.read_text(encoding="utf8"))
    for render in sorted(Path(sys.argv[1]).glob("*.png")):
        scene = illustrate(render)
        manifest[scene] = f"/illustrations/{scene}.webp"
    MANIFEST.write_text(json.dumps(manifest, indent=2, ensure_ascii=False) + "\n", encoding="utf8", newline="\n")


main()
