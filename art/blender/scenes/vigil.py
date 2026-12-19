"""Candle vigil for the diorama (replaces the cr_graves row of graves).

A row of candles, flower bouquets and votive jars with one small Argentine flag,
on a low curb. Mourning shown symbolically, no graves. Sprite: transparent.
"""

import math

import kit

TRANSPARENT = True

CREAM = "#F4F1E8"
FLAME = "#F6B40E"
CURB = "#8C8C9A"
STEM = "#4C8C4A"
FLOWERS = ("#C62828", "#F4F1E8", "#74ACDF", "#E3A1A0")
VOTIVE = "#C62828"
POLE = "#9A9A9A"


def candle(x: float, y: float, height: float) -> None:
    kit.cylinder((x, y, 0.06 + height / 2), 0.075, height, CREAM, sides=10)
    top = 0.06 + height
    kit.cone((x, y, top + 0.08), 0.045, 0.16, FLAME, glow=True)


def candles(x: float) -> None:
    for offset, height, depth in ((-0.15, 0.4, 0.04), (0.0, 0.58, -0.03), (0.16, 0.3, 0.05)):
        candle(x + offset, depth, height)
    kit.point_light((x, -0.45, 0.7), FLAME, energy=8.0)


def bouquet(x: float, seed: int) -> None:
    kit.cone((x, 0.0, 0.22), 0.08, 0.32, STEM, sides=5, tip=0.02)
    for i in range(6):
        angle = i * math.tau / 6 + seed
        spread = 0.11 if i % 2 else 0.07
        position = (x + math.cos(angle) * spread, math.sin(angle) * 0.05 - 0.05, 0.42 + (i % 3) * 0.05)
        kit.ball(position, 0.085, FLOWERS[(i + seed) % len(FLOWERS)], detail=1)


def votive(x: float) -> None:
    kit.cylinder((x, 0.02, 0.16), 0.09, 0.2, VOTIVE, sides=8, glow=True)
    kit.cone((x, 0.02, 0.32), 0.04, 0.12, FLAME, glow=True)


def flag(x: float) -> None:
    kit.cylinder((x - 0.3, 0.0, 0.47), 0.025, 0.86, POLE, sides=6)
    for row, color in enumerate(("#74ACDF", CREAM, "#74ACDF")):
        kit.box((x, 0.0, 0.84 - row * 0.11), (0.58, 0.02, 0.11), color)
    kit.ball((x, -0.02, 0.73), 0.04, FLAME, glow=True, detail=1)


def build() -> None:
    kit.world("#2E2A4A", strength=0.5)
    kit.sun((55, 0, -35), "#F4F1E8", strength=2.2)
    kit.box((0, 0.0, 0.03), (6.25, 0.3, 0.06), CURB)
    pattern = (candles, bouquet, votive, candles, bouquet)
    slots = [-2.85, -2.35, -1.95, -1.5, -1.0, 1.0, 1.5, 1.95, 2.35, 2.85]
    for index, x in enumerate(slots):
        maker = pattern[index % len(pattern)]
        maker(x, index) if maker is bouquet else maker(x)
    candles(-0.45)
    flag(0.12)
    candles(0.55)
    kit.ortho_camera((0, -9.85, 2.17), (80, 0, 0), scale=6.5)
