"""Historical eras: the balcony with its old microphones over a square full of people, late in the afternoon."""

import math
import random

from .. import buildings, people, rosada, shapes, stage, street
from ..shading import flag_cloth, solid

SKY = [(0.45, "#3A2A1E"), (0.5, "#FFD9A0"), (0.54, "#F5C08A"), (0.62, "#C9A79A"), (0.78, "#7F93AC"), (1.0, "#4A6A94")]
EXPOSURE = -0.05
FLOOR = 8.2


def microphone(x, y, height, turn, kind):
    chrome = solid("#D9D3C6", 0.16, 1.0)
    black = solid("#121212", 0.4, 0.4)
    z = FLOOR
    shapes.lathe(chrome, [(0.13, 0), (0.13, 0.015), (0.03, 0.035), (0.012, 0.06), (0.012, height)], (x, y, z), 32)
    top = z + height
    if kind == "ribbed":
        shapes.box(chrome, (0.085, 0.07, 0.15), (x, y, top + 0.03), (12, 0, turn), bevel=0.028)
        for i in range(5):
            shapes.box(black, (0.088, 0.055, 0.007), (x, y, top - 0.02 + i * 0.026), (12, 0, turn))
    elif kind == "ring":
        ring = [(math.cos(a) * 0.1, 0, math.sin(a) * 0.1) for a in (math.tau * i / 40 for i in range(41))]
        c, s = math.cos(math.radians(turn)), math.sin(math.radians(turn))
        shapes.tube(chrome, [(x + px * c, y + px * s, top + 0.09 + pz) for px, _, pz in ring], 0.009, 10)
        shapes.lathe(black, [(0.001, -0.025), (0.05, -0.02), (0.054, 0.02), (0.001, 0.025)], (x, y, top + 0.09), 32, rotation=(90, 0, turn))
        for i in range(8):
            a = math.tau * i / 8
            near, far = 0.052, 0.098
            ends = [(x + math.cos(a) * r * c, y + math.cos(a) * r * s, top + 0.09 + math.sin(a) * r) for r in (near, far)]
            shapes.tube(chrome, ends, 0.0022, 6)
    else:
        shapes.lathe(black, [(0.001, 0), (0.03, 0.01), (0.034, 0.06), (0.028, 0.11), (0.001, 0.125)], (x, y, top - 0.02), 28, 80, (28, 0, turn))
        shapes.lathe(chrome, [(0.036, 0.055), (0.036, 0.07)], (x, y, top - 0.02), 28, 80, (28, 0, turn), caps=False)


def balcony():
    before = 1.75
    trim = rosada.trim()
    shapes.slab(solid("#A79C8D", 0.7, grime=0.3, bump=0.2), 12, 4, 0.3, 0, 0.2, FLOOR - 0.3)
    rosada.balustrade(-6, 6, before, FLOOR - 0.02)
    shapes.slab(trim, 12, 0.46, 0.08, 0, before, FLOOR + 1.0, bevel=0.02)
    for x in (-3.4, 3.4):
        shapes.slab(trim, 0.62, 0.62, 1.2, x, before, FLOOR, bevel=0.03)
    cloth = shapes.banner_cloth(flag_cloth(), 3.0, 0.95, (0.75, before + 0.27, FLOOR + 0.1), (0, 0, 0), 0.012, 3)
    cloth.scale.y = 0.6
    for x, y, height, turn, kind in ((-0.34, 1.18, 1.36, 8, "ribbed"), (-0.1, 1.24, 1.43, -4, "ring"), (0.15, 1.16, 1.34, -14, "ribbed"), (-0.56, 1.26, 1.3, 16, "tube"), (0.36, 1.26, 1.28, -20, "tube")):
        microphone(x, y, height, turn, kind)


def square():
    shapes.ground(solid("#8D8275", 0.9, grime=0.3, bump=0.2), 600)
    buildings.piramide(9, 66)
    buildings.cabildo(-9, 138)
    rng = random.Random(3)
    for side in (-1, 1):
        y = 14
        while y < 150:
            width = rng.uniform(20, 30)
            turn = 90 if side < 0 else -90
            buildings.office(side * 70, y + width / 2, width, 18, rng.uniform(16, 32), int(y) + side, turn, 0.12)
            y += width + rng.choice((0.5, 0.5, 9))
    for i, x in enumerate((-62, -44, 14, 34, 58, 82)):
        buildings.office(x, 172 + 8 * (i % 2), 19, 16, rng.uniform(24, 46), 40 + i, 0, 0.12)
    for i, (x, y) in enumerate(((-30, 40), (-32, 84), (24, 48), (27, 92), (-22, 118), (12, 122))):
        street.palm(x, y, rng.uniform(9, 12), 30 + i)

    def free(x, y):
        return math.hypot(x - 9, y - 66) > 4.4

    people.crowd(people.scattered(6500, (-58, 58), (9, 122), 11, 0.72, free), 12, 0, ("stand", "stand", "cheer", "cheer", "wave"))
    for i in range(80):
        y = 14 + 95 * rng.random() ** 1.3
        people.carried_flag(flag_cloth(), rng.uniform(-40, 40), y, 60 + i, rng.uniform(3.4, 5), rng.uniform(1.8, 2.8))


def build():
    stage.sky(SKY, 0.75, clouds=0.5, cloud_colour="#FFE2BC", cloud_scale=2.0, sun_side=-58, sun_glow="#FFC98A")
    stage.light("SUN", (-60, 40, 46), "#FFC48A", 9, (0, 72, 8), 1.2)
    balcony()
    square()
    stage.light("AREA", (1.5, -2.2, FLOOR + 3), "#FFE0BE", 60, (0, 1.6, FLOOR + 0.9), 2.5, visible=False)


WIDE = lambda: stage.camera((-0.2, 0.05, FLOOR + 1.66), (-0.45, 12, FLOOR + 1.35), 27, 1.25, 7.0, (-0.14, 0.0))  # noqa: E731
TALL = lambda: stage.camera((-0.1, -0.15, FLOOR + 1.7), (-0.1, 12, FLOOR + 1.7), 27, 1.4, 7.0)  # noqa: E731
