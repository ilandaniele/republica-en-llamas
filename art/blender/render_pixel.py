"""Render a low-poly Blender scene and turn it into palette-locked pixel art.

    python art/blender/render_pixel.py SCENE --like ASSET_ID [--grid 4] [--install]

1. Blender builds art/blender/scenes/SCENE.py and renders it at the size of
   apps/web/public/illustrations/ASSET_ID.webp, with 1-logical-pixel Freestyle outlines.
2. The render is quantized to the STYLE-GUIDE palette at full size, then each
   GRID x GRID cell keeps its most frequent colour (nearest, no blending).
3. Sprites (scenes with TRANSPARENT = True) get a 1-px #14101E outline.
4. The result is scaled back up with nearest neighbour to the exact size of the
   file it would replace and saved as lossless webp in art/raw/blender/.
   --install also overwrites the illustration; only do that after comparing it on
   a contact sheet (contact_sheet.py).

Needs Blender 4.5 (`blender` on PATH or the default Windows install) and Pillow.
"""

import argparse
import shutil
import subprocess
import sys
import tempfile
from pathlib import Path

from PIL import Image

HERE = Path(__file__).resolve().parent
ROOT = HERE.parents[1]
sys.path.insert(0, str(ROOT / "scripts"))

import pixel_core  # noqa: E402

ILLUSTRATIONS = ROOT / "apps" / "web" / "public" / "illustrations"
CANDIDATES = ROOT / "art" / "raw" / "blender"
WINDOWS_BLENDER = Path("C:/Program Files/Blender Foundation/Blender 4.5/blender.exe")


def blender_executable() -> str:
    found = shutil.which("blender")
    if found:
        return found
    if WINDOWS_BLENDER.exists():
        return str(WINDOWS_BLENDER)
    sys.exit("Blender not found: put it on PATH")


def render(scene: str, size: tuple[int, int], grid: int, out: Path) -> None:
    command = [
        blender_executable(), "-b", "--factory-startup", "-P", str(HERE / "blender_scene.py"),
        "--", scene, str(out), str(size[0]), str(size[1]), str(grid),
    ]
    result = subprocess.run(command, capture_output=True, text=True)
    if result.returncode or not out.exists():
        sys.exit(result.stdout[-2000:] + result.stderr[-2000:])


def pixelate(render_path: Path, size: tuple[int, int], grid: int) -> Image.Image:
    image = Image.open(render_path).convert("RGBA")
    logical = (size[0] // grid, size[1] // grid)
    palette = pixel_core.scene_palette()
    if image.getchannel("A").getextrema()[0] < 255:
        sprite = pixel_core.pixelate_sprite(image, image.getchannel("A"), logical, palette)
        small = pixel_core.add_outline(sprite)
    else:
        small = pixel_core.pixelate_scene(image, logical, palette)
    return pixel_core.upscale(small, size)


def main() -> None:
    parser = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    parser.add_argument("scene")
    parser.add_argument("--like", required=True, help="illustration id whose size the output matches")
    parser.add_argument("--grid", type=int, default=4, help="screen pixels per logical pixel")
    parser.add_argument("--install", action="store_true")
    args = parser.parse_args()

    size = Image.open(ILLUSTRATIONS / f"{args.like}.webp").size
    CANDIDATES.mkdir(parents=True, exist_ok=True)
    with tempfile.TemporaryDirectory() as tmp:
        raw = Path(tmp) / "render.png"
        render(args.scene, size, args.grid, raw)
        shutil.copy(raw, CANDIDATES / f"{args.like}.render.png")
        result = pixelate(raw, size, args.grid)
    target = CANDIDATES / f"{args.like}.webp"
    result.save(target, "WEBP", lossless=True, exact=True)
    print(f"wrote {target.relative_to(ROOT)} {result.size}")
    if args.install:
        shutil.copy(target, ILLUSTRATIONS / f"{args.like}.webp")
        print(f"installed {args.like}")


if __name__ == "__main__":
    main()
