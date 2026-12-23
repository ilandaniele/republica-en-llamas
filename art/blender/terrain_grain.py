"""Paints the seamless close-up grain of the ground: grass in red, rock in green and tree crowns in blue.

Run: python art/blender/terrain_grain.py apps/web/public/textures/ground-grain.webp   (needs numpy and pillow)
Every channel is light around the middle grey; the map's shader multiplies the ground by it.
"""
import sys

import numpy as np
from PIL import Image

SIZE = 1024
CROWNS = 2600
rng = np.random.default_rng(7)
frequency = np.fft.fftfreq(SIZE) * SIZE
RADIUS = np.hypot(*np.meshgrid(frequency, frequency))


def noise(low, high, falloff):
    """Periodic noise with features between `low` and `high` per tile."""
    spectrum = np.fft.fft2(rng.standard_normal((SIZE, SIZE)))
    band = np.where((RADIUS >= low) & (RADIUS <= high), np.maximum(RADIUS, 1) ** -falloff, 0)
    out = np.fft.ifft2(spectrum * band).real
    return out / out.std()


def lit(height, strength):
    """Light from the north-west on a height field that repeats."""
    dx = np.roll(height, -1, 1) - np.roll(height, 1, 1)
    dy = np.roll(height, -1, 0) - np.roll(height, 1, 0)
    return -(dx + dy) * strength


def crowns():
    """Tree tops packed like a wood seen from above, each a lit dome over dark gaps."""
    height = np.full((SIZE, SIZE), -0.6)
    span = np.arange(-24, 25)
    ys, xs = np.meshgrid(span, span, indexing="ij")
    for x, y, radius, top in zip(*rng.integers(0, SIZE, (2, CROWNS)), rng.uniform(8, 21, CROWNS), rng.uniform(0, 0.7, CROWNS)):
        lumps = 1 + 0.16 * np.sin(np.arctan2(ys, xs) * rng.integers(4, 8) + rng.uniform(0, 6))
        dome = 1 - (np.hypot(xs, ys) / (radius * lumps)) ** 2
        rows, cols = (y + ys) % SIZE, (x + xs) % SIZE
        height[rows, cols] = np.maximum(height[rows, cols], np.where(dome > 0, np.sqrt(np.maximum(dome, 0)) * radius / 14 + top, -1))
    return height


def grey(light, contrast):
    light = (light - light.mean()) / light.std()
    return np.clip(0.5 + light * contrast, 0, 1)


grass = noise(6, 60, 0.9) * 0.55 + noise(60, 420, 0.4) * 0.8 + lit(noise(40, 260, 0.6), 0.5)
folds = 1 - np.abs(noise(3, 90, 1.25))
strata = 1 - np.abs(noise(12, 300, 1.05))
rock = lit(folds, 9) + lit(strata, 2.2) + folds * 0.5
tops = crowns()
woods = lit(tops, 2.4) + tops * 0.9 + noise(100, 500, 0.3) * 0.12
image = np.stack([grey(grass, 0.13), grey(rock, 0.17), grey(woods, 0.19)], axis=-1)
Image.fromarray((image * 255).astype(np.uint8)).save(sys.argv[1], quality=78, method=6)
print("GRAIN_OK")
