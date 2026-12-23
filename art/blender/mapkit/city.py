"""Civic blocks: each model fills one square of a town's street grid (LOT wide)."""
import math

from .common import *  # noqa: F403
from .palette import *  # noqa: F403
from .sketch import *  # noqa: F403

LOT = 0.092


def statehouse():
    """Provincial government house: columned portico, two wings of tall windows, a balustrade and a flag mast."""
    lot()
    block(GRASS, 0.08, 0.026, 0.0008, 0, -0.03, 0.0015)
    block(PAVING, 0.016, 0.028, 0.0011, 0, -0.03, 0.0015)
    with at(0, 0.014, 0.0015):
        for side in (-1, 1):
            with at(side * 0.027):
                block(CREAM, 0.03, 0.036, 0.026)
                all_around(0.03, 0.036, 0.026, columns=(4, 4), floors=2, fill=(0.42, 0.62), sill=WHITE)
                parapet(WHITE, 0.0315, 0.0375, 0.026)
                box(STONE, (0.0306, 0.0366, 0.0008), (0, 0, 0.0132))
        block(CREAM, 0.026, 0.04, 0.031)
        windows(0.024, 0.026, 0, -0.02, 0.002, FRONT, 3, 2, (0.5, 0.66))
        columns(WHITE, 6, 0.024, 0.024, 0, -0.0245, 0.0035, 0.0012)
        block(WHITE, 0.028, 0.012, 0.003, 0, -0.021, 0.0275)
        pediment(WHITE, 0.029, 0.012, 0.0062, -0.021, 0.0305)
        steps(STONE, 0.026, 0.009, 3, -0.02)
        lathe(CREAM, [(0.0085, 0), (0.0085, 0.006)], 0, 0.004, 0.031, 12)
        dome(SLATE, 0.0088, 0.0085, 0, 0.004, 0.037, 12, 3)
        cylinder(WHITE, 0.0012, 0.004, (0, 0.004, 0.0472), 8)
    rod(STEEL, (0, -0.033, 0), (0, -0.033, 0.112), 0.0008, 6, 0.0005)
    ball(GOLD, 0.0014, (0, -0.033, 0.1125))
    cylinder(STONE, 0.004, 0.003, (0, -0.033, 0.003), 8)
    for side in (-1, 1):
        for x in (0.016, 0.034):
            tree(side * x, -0.034, 0.014, 0.002)


def church():
    """Cathedral on its square: two bell towers, a rose window, a tiled nave and a dome over the crossing."""
    lot()
    with at(0, 0.004, 0.0015):
        block(CREAM, 0.024, 0.056, 0.024, 0, 0.006)
        with at(0, 0.006, 0, RIGHT):
            gable_roof(TILE, 0.056, 0.024, 0.009, 0.024, CREAM, 0.0012)
        for side in (-1, 1):
            block(CREAM, 0.01, 0.046, 0.0135, side * 0.0165, 0.009)
            slab(TILE, [(side * 0.0118, -0.0145, 0.0185), (side * 0.0225, -0.0145, 0.0133),
                        (side * 0.0225, 0.0325, 0.0133), (side * 0.0118, 0.0325, 0.0185)][::side])
            windows(0.046, 0.0135, side * 0.0215, 0.009, 0, RIGHT * side, 5, 1, (0.3, 0.6), colour=CURTAIN)
            with at(side * 0.0165, -0.0225):
                block(CREAM, 0.0115, 0.0115, 0.038)
                block(WHITE, 0.013, 0.013, 0.0014, z=0.026)
                windows(0.0115, 0.011, 0, -0.00575, 0.027, FRONT, 1, 1, (0.45, 0.8), colour=STEEL_DARK)
                windows(0.0115, 0.011, 0.00575 * side, 0, 0.027, RIGHT * side, 1, 1, (0.45, 0.8), colour=STEEL_DARK)
                windows(0.0115, 0.02, 0, -0.00575, 0.003, FRONT, 1, 1, (0.28, 0.6), colour=CURTAIN)
                block(WHITE, 0.013, 0.013, 0.0014, z=0.038)
                lathe(SLATE, [(0.0066, 0), (0.0052, 0.004), (0.0014, 0.0075), (0.0008, 0.012)], 0, 0, 0.0394, 8, 30, math.pi / 8)
                cross(0.0512)
        block(CREAM, 0.0235, 0.004, 0.033, 0, -0.0225)
        pediment(WHITE, 0.0235, 0.005, 0.0055, -0.0225, 0.033)
        cylinder(CURTAIN, 0.0034, 0.0006, (0, -0.0247, 0.024), 12, (math.pi / 2, 0, 0))
        pane(DOOR, 0.0062, 0.0115, (0, -0.0245 - PROUD, 0.0068), sheen=0)
        for side in (-1, 1):
            pane(DOOR, 0.0032, 0.0078, (side * 0.0078, -0.0245 - PROUD, 0.005), sheen=0)
        steps(STONE, 0.034, 0.008, 3, -0.0275)
        lathe(CREAM, [(0.0092, 0), (0.0092, 0.0085)], 0, 0.018, 0.029, 12)
        with detail():
            for i in range(8):
                angle = i * math.pi / 4 + math.pi / 8
                with at(math.cos(angle) * 0.009, 0.018 + math.sin(angle) * 0.009, 0.031, angle + math.pi / 2):
                    pane(CURTAIN, 0.0026, 0.005, (0, -PROUD, 0.0025))
        dome(COPPER, 0.0098, 0.0105, 0, 0.018, 0.0375, 12, 4)
        cylinder(WHITE, 0.0018, 0.004, (0, 0.018, 0.0495), 8)
        with at(0, 0.018):
            cross(0.0515)
    for x in (-0.037, 0.037):
        for y in (-0.034, 0.0, 0.032):
            tree(x, y, 0.016, 0.0015)


def cross(z):
    with detail():
        box(GOLD, (0.0005, 0.0005, 0.005), (0, 0, z + 0.0025))
        box(GOLD, (0.0026, 0.0005, 0.0005), (0, 0, z + 0.0034))


def plaza():
    """The square of every town: crossing diagonal paths, lawns, a monument, a fountain and flowering jacarandas."""
    lot()
    for side in (-1, 1):
        for turn in (0, RIGHT):
            with at(0, 0, 0.0012, turn):
                verts = [(-0.032 * side, -0.038 * side), (0.032 * side, -0.038 * side), (0, -0.006 * side)]
                emit([(x, y, 0.0014) for x, y in verts], [(0, 1, 2)], GRASS, jitter=0.06)
    cylinder(STONE, 0.0085, 0.002, (0, 0, 0.0024), 16)
    block(STONE, 0.005, 0.005, 0.009, z=0.003, round_=0.0006)
    horseman(0.012)
    trees = [(0.022, 0.032), (-0.02, 0.031), (0.033, 0.006), (-0.033, 0.012), (0.03, -0.018), (-0.031, -0.02), (0.013, -0.033),
             (-0.012, -0.034)]
    for i, (x, y) in enumerate(trees):
        tree(x, y, 0.019 + (i % 3) * 0.003, 0.0015, JACARANDA if i % 3 == 0 else None)
    with detail():
        for i in range(8):
            angle = i * math.pi / 4 + 0.39
            box(TIMBER, (0.0036, 0.001, 0.0008), (math.cos(angle) * 0.0125, math.sin(angle) * 0.0125, 0.003), (0, 0, angle + RIGHT))
        for sx, sy in ((-1, -1), (1, 1)):
            torus(STONE, 0.0042, 0.0007, (sx * 0.011, sy * 0.022, 0.003))
            cylinder(WATER, 0.004, 0.0006, (sx * 0.011, sy * 0.022, 0.0028), 12)


def horseman(z):
    """Bronze equestrian statue, only a silhouette at this size."""
    with at(0, 0, z):
        box(BRONZE, (0.0022, 0.0062, 0.0024), (0, 0, 0.0042), round_=0.0006)
        for x in (-0.0007, 0.0007):
            for y in (-0.0022, 0.0022):
                rod(BRONZE, (x, y, 0), (x, y * 0.9, 0.0036), 0.0004, 4)
        rod(BRONZE, (0, -0.0024, 0.0046), (0, -0.0042, 0.0076), 0.0008, 5)
        rod(BRONZE, (0, 0.0002, 0.005), (0, 0.0002, 0.0092), 0.0009, 5, 0.0006)
        ball(BRONZE, 0.0008, (0, 0.0002, 0.01))
        rod(BRONZE, (0, 0, 0.0084), (0, -0.0034, 0.0098), 0.0003, 4)


def stadium():
    """Football ground: a steep horseshoe of terraces, one tall straight stand, floodlights and a striped pitch."""
    lot(PAVING, 0.15)
    sides = 28

    def bowl(rx, ry, z):
        return [
            (math.copysign(abs(math.cos(a)) ** 0.62, math.cos(a)) * rx, math.copysign(abs(math.sin(a)) ** 0.62, math.sin(a)) * ry, z)
            for a in (i * math.tau / sides for i in range(sides))
        ]

    outer = [bowl(0.066, 0.052, 0.001), bowl(0.068, 0.054, 0.02), bowl(0.07, 0.056, 0.036)]
    loft(CONCRETE, outer, 40, (False, False))
    tiers = ((0.07, 0.056, 0.036), (0.056, 0.043, 0.02), (0.055, 0.042, 0.0165), (0.042, 0.03, 0.003))
    for (rx, ry, z), (nx, ny, nz), colour in zip(tiers, tiers[1:], (SKY, CONCRETE, WHITE)):
        loft(colour, [bowl(rx, ry, z), bowl(nx, ny, nz)], 40, (False, False), jitter=0.05)
    for i in range(6):
        shade = GRASS if i % 2 else LEAF_LIGHT
        x = -0.03 + i * 0.012
        deck(shade, 0.012, 0.049, 0.0031, x)
    deck(GRASS, 0.086, 0.062, 0.0028)
    block(WHITE, 0.09, 0.008, 0.052, 0, 0.058)
    windows(0.09, 0.044, 0, 0.054, 0.008, FRONT, 10, 4, (0.72, 0.6))
    box(WHITE, (0.094, 0.026, 0.0012), (0, 0.047, 0.054), (0.08, 0, 0))
    for i in range(20):
        angle = i * math.tau / 20
        if math.sin(angle) < 0.7:
            x = math.copysign(abs(math.cos(angle)) ** 0.62, math.cos(angle)) * 0.0685
            y = math.copysign(abs(math.sin(angle)) ** 0.62, math.sin(angle)) * 0.0545
            with detail():
                rod(WHITE, (x, y, 0), (x * 1.035, y * 1.035, 0.036), 0.0009, 4)
    for sx in (-1, 1):
        for sy in (-1, 1):
            x, y = sx * 0.064, sy * 0.05
            rod(STEEL, (x, y, 0), (x, y, 0.072), 0.0009, 5, 0.0006)
            box(WHITE, (0.011, 0.0012, 0.0062), (x, y, 0.0735), (-0.35 * sy, 0, sx * sy * 0.5))
    with detail():
        lines = 0.0033
        for width, depth, x, y in ((0.066, 0.0005, 0, 0.023), (0.066, 0.0005, 0, -0.023), (0.0005, 0.046, 0, 0), (0.0005, 0.046, 0.033, 0),
                                   (0.0005, 0.046, -0.033, 0)):
            deck(WHITE, width, depth, lines, x, y)
        torus(WHITE, 0.0066, 0.0002, (0, 0, lines), segments=16, sides=3)


MODELS = (statehouse, church, plaza, stadium)
