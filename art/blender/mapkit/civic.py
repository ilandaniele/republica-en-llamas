"""Churches, squares and seats of government in the building traditions of each part of the country."""
import math
from contextlib import nullcontext

from .blocks import flat_roof
from .city import cross
from .common import *  # noqa: F403
from .palette import *  # noqa: F403
from .sketch import *  # noqa: F403


def bell_stage(size, height, z, colour=WHITE, trim=CREAM):
    """One storey of a bell tower: an arched opening on each side and a cornice."""
    block(colour, size, size, height, z=z)
    for turn in (FRONT, RIGHT, BACK, LEFT):
        arch(STEEL_DARK, size * 0.42, height * 0.66, (*{FRONT: (0, -size / 2), RIGHT: (size / 2, 0), BACK: (0, size / 2), LEFT: (-size / 2, 0)}[turn], z + height * 0.14), turn)
    box(trim, (size * 1.14, size * 1.14, 0.0009), (0, 0, z + height))


def church_colonial():
    """Church of the north: a curved gable, one tall bell tower in shrinking storeys and a cloister with palms."""
    lot()
    with at(-0.004, 0.004, 0.0015):
        block(WHITE, 0.024, 0.054, 0.0175, 0, 0.006)
        with at(0, 0.006, 0, RIGHT):
            gable_roof(TILE, 0.054, 0.024, 0.0075, 0.0175, WHITE, 0.0012)
        gable = [(-0.0145, 0), (0.0145, 0), (0.0145, 0.018), (0.0115, 0.0195), (0.009, 0.0235), (0.0055, 0.0255), (0.003, 0.0295), (-0.003, 0.0295), (-0.0055, 0.0255), (-0.009, 0.0235), (-0.0115, 0.0195), (-0.0145, 0.018)]
        prism(WHITE, gable, 0.0035, (0, -0.021, 0), (math.pi / 2, 0, 0))
        arch(DOOR, 0.0072, 0.0125, (0, -0.0245, 0), sides=8)
        cylinder(CURTAIN, 0.0024, 0.0005, (0, -0.0246, 0.0185), 12, (math.pi / 2, 0, 0))
        for side in (-1, 1):
            block(CREAM, 0.0012, 0.0012, 0.0175, side * 0.0064, -0.0248)
            block(CREAM, 0.0012, 0.0012, 0.0175, side * 0.0128, -0.0248)
        box(CREAM, (0.03, 0.0016, 0.0009), (0, -0.0249, 0.0178))
        with at(0, -0.0245):
            cross(0.0285)
        with at(0.0212, -0.0165):
            block(WHITE, 0.0125, 0.0125, 0.0195)
            box(CREAM, (0.0142, 0.0142, 0.0009), (0, 0, 0.0195))
            bell_stage(0.0112, 0.011, 0.02)
            bell_stage(0.0094, 0.0095, 0.0318)
            bell_stage(0.0074, 0.0078, 0.0421)
            dome(TILE_DARK, 0.0041, 0.0046, 0, 0, 0.0506, 10, 3)
            cross(0.0548)
        with at(0.0265, 0.0165):
            block(CREAM, 0.0265, 0.031, 0.0085)
            box(TILE, (0.0282, 0.0325, 0.0008), (0, 0, 0.0088))
            block(GRASS, 0.0145, 0.018, 0.0098)
            arches(STEEL_DARK, 5, 0.026, 0.0062, 0, -0.0155, 0.0005, fill=0.62)
            arches(STEEL_DARK, 6, 0.03, 0.0062, 0.01325, 0, 0.0005, RIGHT, 0.62)
            palm(-0.002, -0.002, 0.018, 0.0095)
        windows(0.05, 0.0175, -0.012, 0.006, 0, LEFT, 5, 1, (0.24, 0.36))
        dome(TILE_DARK, 0.0088, 0.008, 0, 0.0205, 0.0225, 12, 3)
        steps(STONE, 0.03, 0.007, 3, -0.0245)
    for x, y in ((-0.036, -0.034), (-0.036, -0.008), (-0.036, 0.03), (0.036, -0.036)):
        palm(x, y, 0.02, 0.0015)


def spire(size, body, tip, stone, pale, x=0, y=0):
    """A gothic tower: buttressed shaft with lancets, pinnacles and an eight-sided needle."""
    with at(x, y):
        block(stone, size, size, body)
        for turn in (FRONT, RIGHT, LEFT, BACK):
            with at(0, 0, 0, turn):
                for level in range(3):
                    arch(GLASS_DARK, size * 0.3, body * 0.21, (0, -size / 2, body * (0.13 + level * 0.29)), sides=4)
                for side in (-1, 1):
                    block(pale, size * 0.16, size * 0.2, body * 0.94, side * size * 0.46, -size * 0.5)
        for sx in (-1, 1):
            for sy in (-1, 1):
                lathe(pale, [(size * 0.13, 0), (size * 0.13, size * 0.3), (0.0002, size * 1.1)], sx * size * 0.44, sy * size * 0.44, body, 6, FLAT)
        lathe(pale, [(size * 0.42, 0), (size * 0.36, (tip - body) * 0.16), (0.0002, tip - body)], z=body, sides=8, smooth=FLAT)
        with at(0, 0):
            cross(tip - 0.0015)


def church_gothic():
    """Neogothic cathedral: brick and pale stone, twin needles, a rose window, buttresses and a steep slate nave."""
    lot()
    stone, pale = (0.70, 0.56, 0.45), (0.88, 0.84, 0.76)
    with at(0, 0.002, 0.0015):
        block(stone, 0.0205, 0.064, 0.0265, 0, 0.0075)
        with at(0, 0.0075, 0, RIGHT):
            gable_roof(SLATE, 0.064, 0.0205, 0.0145, 0.0265, stone, 0.0008)
        block(stone, 0.05, 0.016, 0.0265, 0, 0.018)
        with at(0, 0.018):
            gable_roof(SLATE, 0.05, 0.016, 0.0125, 0.0265, stone, 0.0008)
        for side in (-1, 1):
            block(stone, 0.0085, 0.056, 0.0125, side * 0.0145, 0.0035)
            slab(SLATE, [(side * 0.0102, -0.0245, 0.0172), (side * 0.0192, -0.0245, 0.0122), (side * 0.0192, 0.0318, 0.0122), (side * 0.0102, 0.0318, 0.0172)][::side])
            for i in range(6):
                y = -0.0165 + i * 0.0088
                if abs(y - 0.018) > 0.009:
                    beam(pale, (side * 0.0205, y, 0.0135), (side * 0.0102, y, 0.0235), 0.001, 0.0014)
                    block(pale, 0.0022, 0.0018, 0.0152, side * 0.0202, y)
                    with at(side * 0.01025, y + 0.0044, 0.0178, RIGHT * side):
                        arch(GLASS, 0.0032, 0.0074, (0, 0, 0), sides=4)
                with at(side * 0.01875, y + 0.0044, 0.0022, RIGHT * side):
                    arch(GLASS, 0.0034, 0.008, (0, 0, 0), sides=4)
            with at(side * 0.025, 0.018, 0.004, RIGHT * side):
                arch(GLASS, 0.0062, 0.0205, (0, 0, 0), sides=6)
            spire(0.0118, 0.041, 0.0835, stone, pale, side * 0.0138, -0.0262)
        block(stone, 0.0165, 0.009, 0.03, 0, -0.026)
        pediment(pale, 0.0168, 0.0094, 0.0105, -0.026, 0.03)
        cylinder(pale, 0.0056, 0.0008, (0, -0.0307, 0.0215), 16, (math.pi / 2, 0, 0))
        cylinder(GLASS, 0.0046, 0.0012, (0, -0.0308, 0.0215), 16, (math.pi / 2, 0, 0))
        for x, height in ((0, 0.0128), (-0.0138, 0.0095), (0.0138, 0.0095)):
            arch(pale, 0.0078, height + 0.0012, (x, -0.0318, 0), sides=6)
            arch(DOOR, 0.0056, height - 0.001, (x, -0.0322, 0), sides=6)
        lathe(pale, [(0.0032, 0), (0.0028, 0.006), (0.0002, 0.021)], 0, 0.018, 0.0385, 8, FLAT)
        steps(STONE, 0.044, 0.008, 4, -0.0315)
    for x in (-0.038, 0.038):
        for y in (-0.036, -0.014, 0.008, 0.036):
            tree(x, y, 0.015, 0.0015)


def church_modern():
    """Modern cathedral: a folded white nave with a wall of coloured glass, and a slender bell tower apart."""
    lot()
    deck(PAVING, 0.05, 0.04, 0.0018, 0, -0.022)
    with at(-0.006, 0.01, 0.0015):
        outline = [(-0.0165, 0), (0.0165, 0), (0.0185, 0.0135), (0, 0.0255), (-0.0185, 0.0135)]
        rings = [[(x * grow, y, z * lift) for x, z in outline] for y, grow, lift in ((0.03, 0.72, 0.78), (0.0, 0.86, 0.88), (-0.026, 1, 1.12))]
        loft(WHITE, rings, FLAT)
        front = [(x * 0.88, -0.0263, 0.0012 + z * 0.98) for x, z in outline]
        slab(GLASS, front)
        for i in range(7):
            x = -0.0135 + i * 0.0045
            rod(WHITE, (x, -0.0268, 0), (x, -0.0268, 0.0268 - abs(x) * 0.78), 0.0005, 4)
        for i, colour in enumerate((SKY, YELLOW, RED, SKY, YELLOW)):
            pane(colour, 0.0026, 0.0052, (-0.009 + i * 0.0045, -0.0266, 0.0115 + i % 2 * 0.0045), sheen=0.2)
        pane(DOOR, 0.0062, 0.0062, (0, -0.0272, 0.0031), sheen=0)
        block(CONCRETE, 0.021, 0.026, 0.0068, 0.0265, 0.012)
        flat_roof(ROOFING, 0.021, 0.026, 0.0068)
        with at(0.0265, 0.012):
            windows(0.021, 0.0068, 0, -0.013, 0, FRONT, 5, 1, (0.62, 0.5))
    with at(0.028, -0.017, 0.0015):
        for x in (-0.003, 0.003):
            block(WHITE, 0.0016, 0.0062, 0.064, x)
        for level in range(6):
            box(CONCRETE, (0.0062, 0.0052, 0.0009), (0, 0, 0.01 + level * 0.0098))
        ball(BRONZE, 0.0018, (0, 0, 0.0545))
        box(WHITE, (0.0086, 0.0072, 0.001), (0, 0, 0.0645))
        cross(0.065)
    steps(STONE, 0.034, 0.006, 3, -0.018)
    for i, (x, y) in enumerate(((-0.038, -0.034), (-0.038, -0.006), (-0.038, 0.03), (0.039, 0.036), (0.012, -0.038), (-0.014, -0.038))):
        tree(x, y, 0.014 + i % 2 * 0.002, 0.0015)


def sector(colour, inner, outer, start, end, z, parts=6):
    """A slice of a ring of lawn."""
    angles = [start + (end - start) * i / parts for i in range(parts + 1)]
    points = [(math.cos(a) * outer, math.sin(a) * outer) for a in angles] + [(math.cos(a) * inner, math.sin(a) * inner) for a in reversed(angles)]
    prism(colour, points, 0.0008, (0, 0, z), jitter=0.05)


def plaza_round():
    """A round garden square: eight lawns about a great fountain, a ring of trees and lamps."""
    lot()
    for i in range(8):
        start = i * math.tau / 8 + 0.09
        sector(GRASS if i % 2 else TURF_LIGHT, 0.0135, 0.0385, start, start + math.tau / 8 - 0.18, 0.0013)
        middle = start + math.tau / 16 - 0.09
        tree(math.cos(middle) * 0.031, math.sin(middle) * 0.031, 0.0195, 0.0015, JACARANDA if i % 4 == 1 else (LEAF, LEAF_DARK)[i % 2], 1.15)
        with detail():
            tree(math.cos(middle) * 0.021, math.sin(middle) * 0.021, 0.011, 0.0015, LEAF_DARK, 0.7)
            angle = i * math.tau / 8
            rod(STEEL_DARK, (math.cos(angle + 0.09) * 0.0165, math.sin(angle + 0.09) * 0.0165, 0.0015), (math.cos(angle + 0.09) * 0.0165, math.sin(angle + 0.09) * 0.0165, 0.0075), 0.0003, 4)
            ball(WHITE, 0.0006, (math.cos(angle + 0.09) * 0.0165, math.sin(angle + 0.09) * 0.0165, 0.0078))
    lathe(STONE, [(0.0105, 0), (0.0105, 0.0022), (0.0095, 0.0022), (0.0095, 0.0012)], z=0.0015, sides=20)
    cylinder(WATER, 0.0095, 0.0008, (0, 0, 0.0031), 20)
    lathe(STONE, [(0.0016, 0), (0.0012, 0.004), (0.005, 0.0052), (0.005, 0.0058)], z=0.0025, sides=12)
    lathe(WATER, [(0.0045, 0), (0.0008, 0.0009)], z=0.0082, sides=12)
    lathe(STONE, [(0.001, 0), (0.0024, 0.0032), (0.0004, 0.006)], z=0.0084, sides=10)
    for sx in (-1, 1):
        for sy in (-1, 1):
            tree(sx * 0.0395, sy * 0.0395, 0.013, 0.0015)


def plaza_dry():
    """A square of the dry provinces: pale paving, orange trees in beds, palms, a founder's column and an arcade."""
    lot(SAND)
    deck((0.80, 0.71, 0.58), 0.07, 0.07, 0.0018)
    for turn in (0, RIGHT):
        with at(0, 0, 0.002, turn):
            deck(CREAM, 0.08, 0.006, 0)
    for sx in (-1, 1):
        for sy in (-1, 1):
            with at(sx * 0.02, sy * 0.02, 0.0018):
                block(TILE_DARK, 0.0205, 0.0205, 0.0009)
                block(GRASS_DRY, 0.0185, 0.0185, 0.0013)
                palm(0, 0, 0.026, 0.001)
                for i, (dx, dy) in enumerate(((-0.006, -0.006), (0.006, 0.006), (-0.006, 0.006), (0.006, -0.006))):
                    with detail() if i > 1 else nullcontext():
                        tree(dx, dy, 0.0088, 0.001, LEAF_DARK, 1.1)
    block(STONE, 0.0085, 0.0085, 0.0032, z=0.0018)
    block(WHITE, 0.0055, 0.0055, 0.0058, z=0.005)
    lathe(WHITE, [(0.0018, 0), (0.0014, 0.0145), (0.0024, 0.0158)], z=0.0108, sides=10)
    rod(BRONZE, (0, 0, 0.0266), (0, 0, 0.0318), 0.0008, 5, 0.0005)
    ball(BRONZE, 0.0007, (0, 0, 0.0325))
    with at(0, 0.0405, 0.0015):
        block(WHITE, 0.078, 0.0062, 0.0098)
        arches(STEEL_DARK, 13, 0.077, 0.0076, 0, -0.0031, 0.0004, fill=0.66)
        box(TILE, (0.08, 0.0078, 0.0012), (0, 0, 0.0102))
    with detail():
        for i in range(8):
            angle = i * math.pi / 4
            box(TIMBER, (0.0034, 0.001, 0.0008), (math.cos(angle) * 0.011, math.sin(angle) * 0.011, 0.0028), (0, 0, angle + RIGHT))
    for x in (-0.041, 0.041):
        for y in (-0.036, -0.012, 0.012):
            tree(x, y, 0.0125, 0.0015, spread=0.9)


def mast():
    """The flag mast in front of every seat of government."""
    rod(STEEL, (0, -0.033, 0), (0, -0.033, 0.112), 0.0008, 6, 0.0005)
    ball(GOLD, 0.0014, (0, -0.033, 0.1125))
    cylinder(STONE, 0.004, 0.003, (0, -0.033, 0.003), 8)


def statehouse_colonial():
    """Government house in the manner of a cabildo: two white arcades, a tiled roof and a clock tower."""
    lot()
    deck(SAND, 0.086, 0.028, 0.0018, 0, -0.029)
    with at(0, 0.012, 0.0015):
        block(WHITE, 0.08, 0.03, 0.0205)
        for floor in range(2):
            arches(STEEL_DARK, 11, 0.078, 0.0082, 0, -0.015, 0.0006 + floor * 0.0102, fill=0.68)
            box(CREAM, (0.0815, 0.0316, 0.0008), (0, 0, 0.0102 * (floor + 1)))
            windows(0.03, 0.0102, 0.04, 0, floor * 0.0102, RIGHT, 4, 1, (0.36, 0.56))
            windows(0.03, 0.0102, -0.04, 0, floor * 0.0102, LEFT, 4, 1, (0.36, 0.56))
        with detail():
            balustrade(TIMBER, (-0.039, -0.0156, 0.0108), (0.039, -0.0156, 0.0108), 0.0018, 22)
        hip_roof(TILE, 0.08, 0.03, 0.0068, 0.0208, 0.0022)
        with at(0, -0.0085):
            block(WHITE, 0.0135, 0.0135, 0.0305)
            arch(DOOR, 0.0062, 0.0088, (0, -0.0068, 0), sides=6)
            arch(GLASS, 0.0044, 0.0062, (0, -0.0068, 0.0122), sides=6)
            box(CREAM, (0.0155, 0.0155, 0.0009), (0, 0, 0.0305))
            block(WHITE, 0.0112, 0.0112, 0.0092, z=0.031)
            cylinder(CREAM, 0.0031, 0.0006, (0, -0.0057, 0.0358), 12, (math.pi / 2, 0, 0))
            box(CREAM, (0.0128, 0.0128, 0.0008), (0, 0, 0.0402))
            bell_stage(0.0085, 0.0078, 0.0404)
            dome(TILE_DARK, 0.0049, 0.0052, 0, 0, 0.0486, 10, 3)
            rod(STEEL_DARK, (0, 0, 0.0535), (0, 0, 0.0585), 0.0003, 4)
    mast()
    for side in (-1, 1):
        palm(side * 0.021, -0.034, 0.02, 0.0015)
        palm(side * 0.036, -0.034, 0.018, 0.0015)
        tree(side * 0.037, 0.038, 0.013, 0.0015)


def statehouse_modern():
    """Civic centre of the young provinces: a long concrete slab on pillars with deep sunshades, and its chamber."""
    lot(PAVING)
    deck(GRASS, 0.03, 0.02, 0.0018, -0.026, -0.031)
    deck(WATER, 0.026, 0.011, 0.0019, 0.026, -0.031)
    with at(0, 0.017, 0.0015):
        for i in range(9):
            for y in (-0.0085, 0.0085):
                block(CONCRETE, 0.0018, 0.0028, 0.0075, -0.036 + i * 0.009, y)
        block(GLASS_DARK, 0.07, 0.011, 0.0074)
        block(GLASS_DARK, 0.0785, 0.0195, 0.0268, z=0.0075)
        for floor in range(5):
            box(CONCRETE, (0.0815, 0.0225, 0.0014), (0, 0, 0.0078 + floor * 0.0066))
        for i in range(25):
            block((0.86, 0.84, 0.79), 0.0008, 0.0026, 0.0264, -0.0396 + i * 0.0033, -0.0106, 0.0078)
        for side in (-1, 1):
            block(CONCRETE, 0.0018, 0.0225, 0.0275, side * 0.04, 0, 0.0075)
        flat_roof(ROOFING, 0.081, 0.022, 0.0352)
        block(CONCRETE, 0.014, 0.011, 0.0062, 0.018, 0.001, 0.035)
        block(CONCRETE, 0.022, 0.009, 0.0036, -0.017, 0.001, 0.035)
    with at(-0.0255, -0.0095, 0.0015):
        rings = [[(math.cos(a) * r, math.sin(a) * r * 0.8, z) for a in (i * math.tau / 18 for i in range(18))] for r, z in ((0.0095, 0), (0.0135, 0.0125))]
        loft(CONCRETE, rings, ROUNDED)
        cylinder(ZINC, 0.0062, 0.0008, (0, 0, 0.0128), 14)
    mast()
    for i, (x, y) in enumerate(((-0.039, -0.036), (-0.026, -0.037), (-0.014, -0.033), (0.041, -0.014), (0.03, 0.038), (-0.03, 0.038), (0, 0.04))):
        conifer(x, y, 0.0165, 0.0015, 3, 6) if i % 2 else tree(x, y, 0.0125, 0.0015)


MODELS = (church_colonial, church_gothic, church_modern, plaza_round, plaza_dry, statehouse_colonial, statehouse_modern)
