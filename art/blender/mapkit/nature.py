"""Woods: each model is a small stand of trees, so forests read at the scale of the towns."""
import math

from .common import *  # noqa: F403
from .palette import *  # noqa: F403
from .sketch import *  # noqa: F403


def crown(x, y, z, radius, colour, seed):
    """Broad crown: overlapping lumps, lit on top, with loose clusters of leaves up close."""
    ball(colour, radius, (x, y, z), (1, 1, 0.8), 2, 0.07, 0.05)
    for i in range(3):
        angle = seed + i * 2.1
        ball(colour, radius * 0.62, (x + math.cos(angle) * radius * 0.62, y + math.sin(angle) * radius * 0.62,
                                     z - radius * 0.12 + (i % 2) * radius * 0.4), (1, 1, 0.82), 1, 0.1, 0.12)
    with detail():
        for i in range(9):
            angle = seed + i * 2.399963
            rise = -0.35 + i * 0.12
            reach = radius * math.sqrt(max(0.1, 1 - rise * rise)) * 0.86
            ball(LEAF_LIGHT if i % 3 == 0 else colour, radius * 0.34,
                 (x + math.cos(angle) * reach, y + math.sin(angle) * reach, z + rise * radius * 0.85), (1, 1, 0.8), 1, 0.16, 0.16)


def broadleaf():
    """A stand of lowland forest: three spreading trees of different ages and some undergrowth."""
    for index, (x, y, height, colour) in enumerate((
        (-0.028, 0.012, 0.105, LEAF), (0.034, 0.022, 0.084, LEAF_DARK), (0.012, -0.034, 0.072, LEAF_LIGHT),
    )):
        radius = height * 0.36
        fork = (x + height * 0.03, y, height * 0.42)
        rod(TRUNK, (x, y, 0), fork, height * 0.04, 6, height * 0.028)
        with detail():
            for i in range(3):
                angle = index + i * 2.1
                rod(TRUNK, fork, (x + math.cos(angle) * radius * 0.6, y + math.sin(angle) * radius * 0.6, height * 0.62), height * 0.018, 4)
        crown(x, y, height * 0.7, radius, colour, index * 1.3)
    with detail():
        for x, y in ((-0.05, -0.022), (0.052, -0.012), (-0.008, 0.05)):
            ball(LEAF_DARK, 0.011, (x, y, 0.006), (1, 1, 0.75), 1, 0.15, 0.1)


def pine():
    """A stand of Andean conifers of different heights."""
    for index, (x, y, height) in enumerate(((-0.026, 0.008, 0.155), (0.03, 0.02, 0.125), (0.01, -0.032, 0.105), (-0.034, -0.036, 0.07))):
        conifer(x, y, height, tiers=6 if index < 2 else 5, sides=10, colour=CONIFER if index % 2 else LEAF_DARK)


MODELS = (broadleaf, pine)
