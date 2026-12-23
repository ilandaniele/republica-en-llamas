"""Detached country homes, one per region."""
import math

from .common import *  # noqa: F403
from .palette import *  # noqa: F403
from .sketch import *  # noqa: F403


def chalet_house(width, depth, wall, roof, height=0.0105):
    """Chalet: pitched tile roof, chimney, porch and shutters."""
    block(wall, width, depth, height)
    gable_roof(roof, width, depth, 0.0085, height, wall)
    windows(width * 0.94, height, 0, -depth / 2, 0, FRONT, 3, 1, (0.42, 0.45), sill=WHITE)
    windows(depth, height, width / 2, 0, 0, RIGHT, 1, 1, (0.3, 0.45))
    windows(depth, height, -width / 2, 0, 0, LEFT, 1, 1, (0.3, 0.45))
    pane(DOOR, 0.0034, 0.0072, (0, -depth / 2 - PROUD * 2, 0.0038), sheen=0)
    block(BRICK, 0.0026, 0.0026, 0.011, width * 0.28, depth * 0.18, height)
    with at(0, -depth / 2 - 0.0028):
        with detail():
            for side in (-1, 1):
                rod(WHITE, (side * 0.005, -0.0016, 0), (side * 0.005, -0.0016, 0.0078), 0.0004, 4)
            for pair in (-1, 1):
                for side in (-1, 1):
                    pane(SHUTTER, 0.0011, 0.005, (pair * width * 0.313 + side * width * 0.09, 0.0024, height * 0.52), sheen=0)
        box(roof, (0.013, 0.0068, 0.0008), (0, 0.0002, 0.0082), (0.3, 0, 0))


def timber_house(width, depth, colour, roof=ZINC):
    """House of the north-east: painted boards on short stilts, a deep porch and a zinc roof."""
    floor, height = 0.0035, 0.0095
    for x in (-width * 0.42, width * 0.42):
        for y in (-depth * 0.62, depth * 0.42):
            rod(TRUNK, (x, y, 0), (x, y, floor), 0.0006, 4)
    box(TIMBER, (width * 1.04, depth * 1.3, 0.0008), (0, -depth * 0.12, floor))
    block(colour, width, depth, height, z=floor)
    windows(width, height, 0, -depth / 2, floor, FRONT, 3, 1, (0.4, 0.45), sill=WHITE)
    pane(DOOR, 0.0032, 0.007, (0, -depth / 2 - PROUD * 2, floor + 0.0037), sheen=0)
    windows(depth, height, width / 2, 0, floor, RIGHT, 1, 1, (0.3, 0.45))
    windows(depth, height, -width / 2, 0, floor, LEFT, 1, 1, (0.3, 0.45))
    gable_roof(roof, width, depth, 0.0065, floor + height, colour)
    porch = -depth * 0.74
    slab(roof, [(-width * 0.54, porch, floor + 0.0078), (width * 0.54, porch, floor + 0.0078),
                (width * 0.54, -depth * 0.5, floor + 0.0096), (-width * 0.54, -depth * 0.5, floor + 0.0096)])
    for i in range(4):
        rod(WHITE, (width * (i / 3 - 0.5), porch + 0.0006, floor), (width * (i / 3 - 0.5), porch + 0.0006, floor + 0.0079), 0.00035, 4)
    with detail():
        for side in (-1, 1):
            for z in (0.0016, 0.003):
                box(WHITE, (width * 0.32, 0.0004, 0.0004), (side * width * 0.33, porch + 0.0006, floor + z))
        for i in range(3):
            box(TIMBER, (0.004, 0.0014, 0.0005), (0, porch - 0.0012 * (i + 0.4), floor - 0.0011 * (i + 1)))


def cabin_house(width, depth, wall, roof):
    """Andean cabin: stone foot, log walls, a steep sheet roof with a gabled front window and a chimney."""
    height = 0.0085
    block(STONE, width + 0.001, depth + 0.001, 0.0022)
    block(wall, width, depth, height, z=0.002)
    top = height + 0.002
    windows(width, height, 0, -depth / 2, 0.002, FRONT, 3, 1, (0.4, 0.5), sill=WHITE)
    pane(DOOR, 0.0034, 0.0068, (0, -depth / 2 - PROUD * 2, 0.0056), sheen=0)
    with at(0, 0, 0, RIGHT):
        gable_roof(roof, depth, width, 0.0145, top, wall, overhang=0.003)
    pane(GLASS, 0.0058, 0.0052, (0, -depth / 2 - PROUD, top + 0.0044))
    block(STONE, 0.003, 0.003, 0.021, width * 0.3, depth * 0.2, 0.002)
    with detail():
        for i in range(5):
            for side in (-1, 1):
                box(LOG_DARK, (width + 0.0016, 0.0006, 0.0004), (0, side * depth / 2, 0.0034 + i * 0.0016))
        box(TIMBER, (width, 0.005, 0.0006), (0, -depth / 2 - 0.0025, 0.0022))
        for i in range(5):
            rod(TIMBER, (width * (i / 4 - 0.5), -depth / 2 - 0.0048, 0.002), (width * (i / 4 - 0.5), -depth / 2 - 0.0048, 0.0052), 0.0003, 4)
