"""Paints the sheet of cut-out plants the map's trees and grass are made of.

Run: python art/blender/foliage_atlas.py apps/web/public/textures/foliage.webp   (needs numpy and pillow)
Cells of 256 px, four across and two down: broad leaves, fir bough, fern, grass, vine, bark, blossom, dry grass.
Every cell is grey light with its outline in the alpha: the colour comes from the vertices of each plant.
"""
import math
import random
import sys

import numpy as np
from PIL import Image, ImageDraw, ImageFilter

CELL = 256
SCALE = 4
SIDE = CELL * SCALE
rng = random.Random(5)


def blank():
    image = Image.new("LA", (SIDE, SIDE), (150, 0))
    return image, ImageDraw.Draw(image)


def leaf(draw, x, y, angle, length, width, light):
    """A pointed leaf from its stalk, with one half lighter than the other and a pale midrib."""
    along, across = (math.cos(angle), math.sin(angle)), (-math.sin(angle), math.cos(angle))

    def at(t, side):
        half = width * math.sin(math.pi * t ** 0.8) * side
        return x + along[0] * length * t + across[0] * half, y + along[1] * length * t + across[1] * half

    steps = [i / 10 for i in range(11)]
    for side, tone in ((1, 1.0), (-1, 0.82)):
        draw.polygon([at(t, 0) for t in steps] + [at(t, side) for t in reversed(steps)], fill=(int(light * tone), 255))
    draw.line([at(0, 0), at(0.92, 0)], fill=(min(255, int(light * 1.2)), 255), width=max(1, int(width * 0.12)))


def broad_leaves():
    image, draw = blank()
    for i in range(95):
        reach = 1 - i / 95
        angle = i * 2.399963
        distance = SIDE * 0.36 * reach ** 0.7
        x, y = SIDE / 2 + math.cos(angle) * distance, SIDE / 2 + math.sin(angle) * distance
        leaf(draw, x, y, angle + rng.uniform(-0.9, 0.9), SIDE * rng.uniform(0.11, 0.17), SIDE * rng.uniform(0.026, 0.04),
             rng.uniform(105, 165) + 60 * (1 - reach))
    return image


def fir_bough():
    image, draw = blank()
    draw.line([(SIDE / 2, SIDE * 0.98), (SIDE / 2, SIDE * 0.05)], fill=(90, 255), width=SIDE // 60)
    for i in range(26):
        t = i / 26
        y = SIDE * (0.95 - 0.88 * t)
        for side in (-1, 1):
            length = SIDE * 0.46 * (1 - t) ** 0.75 + SIDE * 0.03
            tip = (SIDE / 2 + side * length, y - length * 0.42)
            draw.line([(SIDE / 2, y), tip], fill=(100, 255), width=SIDE // 130)
            for k in range(int(length / (SIDE * 0.013))):
                u = k * SIDE * 0.013 / length
                bx, by = SIDE / 2 + (tip[0] - SIDE / 2) * u, y + (tip[1] - y) * u
                needle = SIDE * 0.042 * (1 - u * 0.5)
                for lean in (-1, 1):
                    draw.line([(bx, by), (bx + side * needle * 0.6, by + lean * needle)], fill=(int(rng.uniform(110, 215)), 255), width=SIDE // 170)
    return image


def fern():
    image, draw = blank()
    draw.line([(SIDE / 2, SIDE), (SIDE / 2, SIDE * 0.04)], fill=(170, 255), width=SIDE // 70)
    for i in range(24):
        t = i / 24
        y = SIDE * (0.93 - 0.88 * t)
        length = SIDE * 0.44 * (1 - t) ** 0.85 * min(1, t * 4 + 0.35) + SIDE * 0.015
        for side in (-1, 1):
            leaf(draw, SIDE / 2, y, -math.pi / 2 + side * 1.18, length, SIDE * 0.022, rng.uniform(130, 200))
    return image


def blades(count, spread, heights, width, lights):
    image, draw = blank()
    for _ in range(count):
        x = SIDE * (0.5 + rng.uniform(-0.3, 0.3))
        lean = rng.uniform(-spread, spread) * SIDE
        height = SIDE * rng.uniform(*heights)
        light = rng.uniform(*lights)
        left, right = [], []
        for k in range(9):
            t = k / 8
            cx, cy = x + lean * t * t, SIDE - height * t
            half = SIDE * width * (1 - t) ** 0.7
            left.append((cx - half, cy))
            right.append((cx + half, cy))
        for k in range(8):
            tone = int(light * (0.55 + 0.45 * (k + 1) / 8))
            draw.polygon([left[k], left[k + 1], right[k + 1], right[k]], fill=(tone, 255))
    return image


def vine():
    image, draw = blank()
    for strand in range(4):
        x = SIDE * (0.2 + strand * 0.2)
        length = SIDE * rng.uniform(0.7, 0.98)
        points = [(x + math.sin(t * 9 + strand) * SIDE * 0.03, t * length) for t in (i / 30 for i in range(31))]
        draw.line(points, fill=(95, 255), width=SIDE // 110)
        for i, (px, py) in enumerate(points[1:]):
            leaf(draw, px, py, math.pi / 2 + (0.9 if i % 2 else -0.9), SIDE * 0.075, SIDE * 0.024, rng.uniform(115, 205))
    return image


def bark():
    noise = np.random.default_rng(3).random((SIDE // 32, SIDE // 8)) * 110 + 95
    grey = Image.fromarray(noise.astype(np.uint8)).resize((SIDE, SIDE), Image.BICUBIC)
    return Image.merge("LA", (grey, Image.new("L", (SIDE, SIDE), 255)))


def blossom():
    image, draw = blank()
    for i in range(70):
        angle = i * 2.399963
        distance = SIDE * 0.4 * math.sqrt(i / 70)
        x, y = SIDE / 2 + math.cos(angle) * distance, SIDE / 2 + math.sin(angle) * distance
        light = rng.uniform(150, 245)
        for petal in range(5):
            leaf(draw, x, y, angle + petal * math.tau / 5, SIDE * 0.055, SIDE * 0.02, light)
    return image


def cell(image):
    """Down to its size, with the light of the plant carried past its edges so none shows a dark rim."""
    small = image.resize((CELL, CELL), Image.LANCZOS)
    grey, alpha = small.split()
    weight = np.asarray(alpha, float) / 255
    light = np.asarray(grey, float)
    total = np.maximum(np.asarray(alpha.filter(ImageFilter.GaussianBlur(9)), float) / 255, 1e-3)
    painted = Image.fromarray((light * weight).clip(0, 255).astype(np.uint8)).filter(ImageFilter.GaussianBlur(9))
    around = (np.asarray(painted, float) / total).clip(0, 255)
    return Image.merge("LA", (Image.fromarray((light * weight + around * (1 - weight)).astype(np.uint8)), alpha))


CELLS = (
    broad_leaves(), fir_bough(), fern(), blades(34, 0.3, (0.45, 0.98), 0.016, (120, 230)),
    vine(), bark(), blossom(), blades(70, 0.42, (0.35, 0.8), 0.007, (130, 235)),
)
sheet = Image.new("LA", (CELL * 4, CELL * 2))
for i, image in enumerate(CELLS):
    sheet.paste(cell(image), (i % 4 * CELL, i // 4 * CELL))
sheet.convert("RGBA").save(sys.argv[1], quality=82, method=6, exact=True)
print("ATLAS_OK")
