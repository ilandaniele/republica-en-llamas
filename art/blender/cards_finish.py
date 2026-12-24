"""Turns the renders of cards_render.py into the pixel-art illustrations of the game.

Run: python art/blender/cards_finish.py <folder that holds only those renders> [folder for previews]
Writes apps/web/public/illustrations/mundo_<name>.webp and lists each one in image-manifest.json.
With a second folder it only writes the pictures there.
"""

import json
import sys
from pathlib import Path

import numpy as np
from PIL import Image

ROOT = Path(__file__).resolve().parents[2]
sys.path.insert(0, str(ROOT / "scripts"))

from pixel_core import hex_to_rgb, palette_image, upscale  # noqa: E402

GRID, SIZE = (480, 270), (1920, 1080)
COMMON_COLOURS, ACCENT_COLOURS = 60, 36
SATURATION, TONES, LIFT = 1.16, 13, 0.86
INK = np.array(hex_to_rgb("#120E1C")) / 255
PREFIX = "mundo_"
ILLUSTRATIONS = ROOT / "apps/web/public/illustrations"
MANIFEST = ROOT / "apps/web/src/assets/image-manifest.json"


def cells_of(render: Path) -> np.ndarray:
    """One colour per cell: the median of what the render shows there, so that edges stay hard."""
    picture = Image.open(render).convert("RGB")
    size = max(1, round(picture.width / GRID[0]))
    pixels = np.asarray(picture.resize((GRID[0] * size, GRID[1] * size))) / 255
    blocks = pixels.reshape(GRID[1], size, GRID[0], size, 3).swapaxes(1, 2).reshape(GRID[1], GRID[0], -1, 3)
    return np.median(blocks, axis=2)


def stepped(cells: np.ndarray) -> np.ndarray:
    """Flat tones in place of smooth shading, with the shadows opened a little."""
    light = cells @ np.array([0.299, 0.587, 0.114])
    wanted = np.round(light ** (LIFT / 2) * TONES) / TONES
    scaled = cells * (np.maximum(wanted, 0.08) ** 2 / np.maximum(light, 1e-3))[..., None]
    grey = (scaled @ np.array([0.299, 0.587, 0.114]))[..., None]
    return np.clip(grey + (scaled - grey) * SATURATION, 0, 1)


def outlines(passes) -> np.ndarray:
    """How dark the line is on each cell: strong round things that stand in front, soft along their folds."""
    surface, facing = passes["surface"], passes["facing"]
    drawn = surface[..., 1] != float(passes["no_ink"])
    depth = np.where(surface[..., 2] > 0, surface[..., 2], 900.0)
    part = np.where(drawn, surface[..., 0], -1.0)
    strength = np.zeros(depth.shape)
    for axis, step in ((0, 1), (0, -1), (1, 1), (1, -1)):
        near_depth, near_drawn = np.roll(depth, step, axis), np.roll(drawn, step, axis)
        behind = (depth - near_depth) > 0.045 * near_depth**0.9
        fade = np.clip(1.15 - near_depth / 75, 0.25, 1.0)
        strength = np.maximum(strength, np.where(behind & near_drawn & drawn, 0.86 * fade, 0))
        turn = 1 - (np.roll(facing - 1, step, axis) * (facing - 1)).sum(-1)
        crease = (turn > 0.45) & (np.abs(depth - near_depth) < 0.3) & near_drawn & drawn & (step == 1)
        strength = np.maximum(strength, np.where(crease, 0.4 * fade, 0))
        other = (np.roll(part, step, axis) != part) & near_drawn & drawn & (depth < 14) & (step == 1)
        strength = np.maximum(strength, np.where(other, 0.55, 0))
    strength[[0, -1], :] = 0
    strength[:, [0, -1]] = 0
    return strength[..., None]


def rain(cells: np.ndarray, amount: int) -> np.ndarray:
    """Slanted streaks, one cell wide."""
    rng = np.random.default_rng(4)
    wet = cells.copy()
    for _ in range(amount):
        x, y, length = rng.integers(0, GRID[0]), rng.integers(-10, GRID[1]), rng.integers(4, 13)
        for k in range(length):
            row, column = y + k, x - k // 3
            if 0 <= row < GRID[1] and 0 <= column < GRID[0]:
                wet[row, column] = wet[row, column] * 0.55 + np.array([0.8, 0.88, 0.96]) * 0.45
    return wet


def limited(cells: np.ndarray) -> Image.Image:
    """The colours that fill most of the picture, plus the rare ones that carry its accents."""
    picture = Image.fromarray((cells * 255).round().astype(np.uint8))
    colours = []
    for count, method in ((COMMON_COLOURS, Image.Quantize.MEDIANCUT), (ACCENT_COLOURS, Image.Quantize.MAXCOVERAGE)):
        flat = picture.quantize(count, method=method).getpalette()[: count * 3]
        colours += [tuple(flat[i : i + 3]) for i in range(0, len(flat), 3)]
    return picture.quantize(palette=palette_image(list(dict.fromkeys(colours))), dither=Image.Dither.NONE).convert("RGB")


def illustrate(render: Path) -> Image.Image:
    cells = stepped(cells_of(render))
    lines = render.with_suffix(".npz")
    if lines.exists():
        passes = np.load(lines)
        strength = outlines(passes)
        cells = cells * (1 - strength) + INK * strength
        if "rain" in passes:
            cells = rain(cells, int(passes["rain"]))
    return upscale(limited(cells), SIZE)


def main() -> None:
    preview = Path(sys.argv[2]) if len(sys.argv) > 2 else None
    manifest = json.loads(MANIFEST.read_text(encoding="utf8"))
    for render in sorted(Path(sys.argv[1]).glob("*.png")):
        scene = PREFIX + render.stem
        (preview or ILLUSTRATIONS).mkdir(exist_ok=True)
        illustrate(render).save((preview or ILLUSTRATIONS) / f"{scene}.webp", lossless=True, quality=100, method=6)
        manifest[scene] = f"/illustrations/{scene}.webp"
    if not preview:
        MANIFEST.write_text(json.dumps(manifest, indent=2, ensure_ascii=False) + "\n", encoding="utf8", newline="\n")


main()
