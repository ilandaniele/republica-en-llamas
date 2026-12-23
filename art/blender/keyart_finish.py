"""Adds lens bloom, grain and a soft vignette to a render and saves the WebP of the game.

Run: python art/blender/keyart_finish.py <render.png> <out.webp> [width] [quality]
"""
import sys

import numpy as np
from PIL import Image, ImageFilter

source, out, *rest = sys.argv[1:]
width = int(rest[0]) if rest else 1920
quality = int(rest[1]) if len(rest) > 1 else 78

image = Image.open(source).convert("RGB")
image = image.resize((width, round(image.height * width / image.width)), Image.LANCZOS)
pixels = np.asarray(image, np.float32) / 255
bright = np.clip((pixels.max(axis=2, keepdims=True) - 0.72) / 0.28, 0, 1) * pixels
halo = Image.fromarray((bright * 255).astype(np.uint8))
for radius, weight in ((width / 260, 0.35), (width / 70, 0.3), (width / 20, 0.28)):
    spread = np.asarray(halo.filter(ImageFilter.GaussianBlur(radius)), np.float32) / 255
    pixels = 1 - (1 - pixels) * (1 - spread * weight)

rows, columns = np.mgrid[0 : image.height, 0 : image.width]
off_axis = np.hypot((columns / image.width - 0.5) * 1.1, rows / image.height - 0.5)
pixels *= (1 - 0.32 * np.clip((off_axis - 0.35) / 0.5, 0, 1) ** 1.6)[..., None]
grain = np.random.default_rng(7).normal(0, 0.011, pixels.shape[:2])
pixels = np.clip(pixels + grain[..., None], 0, 1)
Image.fromarray((pixels * 255).astype(np.uint8)).save(out, quality=quality, method=6)
