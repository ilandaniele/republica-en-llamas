"""Woods: each model is a patch of forest, so side by side they read as one canopy at the scale of the towns."""
import math

from .common import *  # noqa: F403
from .palette import *  # noqa: F403
from .sketch import *  # noqa: F403

GOLDEN_ANGLE = 2.399963


def patch(count, reach):
    """Evenly scattered places in a disc, with a number that varies from tree to tree."""
    for i in range(count):
        angle, distance = i * GOLDEN_ANGLE, reach * math.sqrt((i + 0.4) / count)
        yield i, math.cos(angle) * distance, math.sin(angle) * distance, (i * 7 % 10) / 10


def crown(x, y, z, radius, colour, seed):
    """A lumpy crown, with looser clusters of leaves up close."""
    ball(colour, radius, (x, y, z), (1, 1, 0.82), 1, 0.13, 0.08)
    with detail():
        for i in range(5):
            angle = seed + i * GOLDEN_ANGLE
            rise = i * 0.18 - 0.2
            across = radius * math.sqrt(1 - rise * rise) * 0.72
            ball(LEAF_LIGHT if i % 3 == 0 else colour, radius * 0.5,
                 (x + math.cos(angle) * across, y + math.sin(angle) * across, z + rise * radius * 0.8), (1, 1, 0.8), 1, 0.16, 0.12)


def broadleaf():
    """Lowland forest: crowns of different ages closing over each other."""
    for i, x, y, chance in patch(13, 0.105):
        height = 0.042 + chance * 0.026
        radius = height * (0.44 + chance * 0.08)
        rod(TRUNK, (x, y, -0.02), (x, y, height * 0.6), height * 0.05, 4)
        crown(x, y, height * 0.72, radius, (LEAF, LEAF_DARK, LEAF, LEAF_LIGHT, LEAF_DARK)[i % 5], i * 1.3)


def pine():
    """Andean-Patagonian forest: conifers of every height."""
    for i, x, y, chance in patch(15, 0.1):
        conifer(x, y, 0.055 + chance * 0.04, -0.004, 4 if i % 2 else 5, 7, (CONIFER, LEAF_DARK, CONIFER, CONIFER_LIGHT)[i % 4])


MODELS = (broadleaf, pine)
