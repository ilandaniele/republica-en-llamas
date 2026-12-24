"""The head: skull, face, expression, hair and beard. Its origin is the middle of the skull."""

import math
import random

from mathutils import Vector

from .. import shapes
from ..shading import solid
from .clay import Clay, fabric, part

SCALP, SCALP_SIZE = Vector((0, 0.02, 0.036)), Vector((0.086, 0.1, 0.104))
BROWS = {"calm": (0.0, 0.0), "worried": (0.010, -0.006), "angry": (-0.009, 0.004), "scared": (0.013, 0.004), "glad": (0.003, 0.005), "shout": (-0.008, 0.005)}


def head(root, frame, look, voxel):
    skin = fabric(look.skin, 0.6, 0.1, 9.0, 0.1)
    flesh = Clay(root, skin, voxel * 0.62, 3)
    flesh.ball((0, 0.014, 0.03), (0.079, 0.094, 0.1), frame).ball((0, -0.026, -0.03), (0.066, 0.07, 0.085), frame)
    flesh.ball((0, -0.042, -0.088), (0.046 + 0.006 * look.build, 0.046, 0.034), frame)
    flesh.rod((0, 0.012, -0.07), (0, 0.03, -0.21), 0.056 * look.build, 0.064 * look.build, frame)
    flesh.rod((0, -0.094, 0.006), (0, -0.117, -0.03), 0.008, 0.0145, frame)
    for side in (-1, 1):
        flesh.ball((side * 0.04, -0.058, -0.036), 0.03, frame)
        flesh.ball((side * 0.013, -0.102, -0.033), 0.0095, frame)
        flesh.ball((side * 0.083, 0.008, -0.01), (0.012, 0.024, 0.033), frame)
        flesh.rod((side * 0.016, -0.084, 0.024), (side * 0.05, -0.07, 0.022), 0.012, 0.01, frame)
    flesh.done()
    _face(root, frame, look)
    if look.hair != "none":
        HAIR[look.hair](Clay(root, fabric(look.hair_colour, 0.55, 0.55, 16.0, 0.3), voxel * 0.7, 1), frame, random.Random(look.seed), look)
    if look.beard:
        _beard(Clay(root, fabric(look.hair_colour, 0.8, 0.4, 20.0), voxel * 0.6, 1), frame)


def _face(root, frame, look):
    white, dark = solid("#F6F1E6", 0.35), solid("#17100E", 0.4)
    inner, outer = BROWS[look.mood]
    wide = 1.25 if look.mood == "scared" else 0.78 if look.mood == "angry" else 1.0
    line = solid("#5A2A22", 0.7)

    def add(obj):
        part(root, obj, frame, ink=False)

    ball = [(math.sin(math.pi * i / 8) or 0.001, -math.cos(math.pi * i / 8)) for i in range(9)]
    for side in (-1, 1):
        x = side * 0.034
        add(shapes.lathe(white, ball, (x, -0.083, -0.002), 14, 180, scale=(0.0185, 0.014, 0.0125 * wide)))
        glance = look.glance * 0.006
        add(shapes.lathe(dark, ball, (x + glance, -0.0935, -0.002), 12, 180, scale=(0.0085, 0.006, 0.0095)))
        lid = [(side * 0.013, -0.094, 0.004), (side * 0.034, -0.1, 0.0135 * wide), (side * 0.055, -0.085, 0.003)]
        add(shapes.tube(dark, lid, 0.0034, 6))
        brow = [(side * 0.013, -0.1, 0.026 + inner), (side * 0.036, -0.099, 0.033 + (inner + outer) / 2), (side * 0.06, -0.078, 0.024 + outer)]
        add(shapes.tube(solid(look.brow_colour, 0.8), brow, 0.0066, 6, 0.6))
        if look.old:
            add(shapes.tube(line, [(side * 0.024, -0.1, -0.034), (side * 0.036, -0.09, -0.056)], 0.0028, 5))
            add(shapes.tube(line, [(side * 0.02, -0.093, -0.018), (side * 0.046, -0.086, -0.018)], 0.0024, 5))
    if look.mood in ("scared", "shout"):
        add(shapes.lathe(solid("#3A0F10", 0.8), ball, (0, -0.092, -0.068), 14, 180, scale=(0.02, 0.012, 0.017)))
        add(shapes.box(white, (0.026, 0.008, 0.006), (0, -0.101, -0.057)))
    else:
        curve = {"glad": -0.007, "worried": 0.006, "angry": 0.005}.get(look.mood, 0.0)
        lips = [(-0.024, -0.089, -0.064 - curve), (0, -0.098, -0.064), (0.024, -0.089, -0.064 - curve)]
        add(shapes.tube(line, lips, 0.0036, 6))
    if look.glasses:
        for side in (-1, 1):
            ring = [(side * 0.035 + 0.024 * math.cos(a * math.tau / 12), -0.106, 0.021 * math.sin(a * math.tau / 12)) for a in range(13)]
            add(shapes.tube(dark, ring, 0.0028, 5))
            add(shapes.tube(dark, [(side * 0.058, -0.104, 0.003), (side * 0.088, 0.0, 0.006)], 0.0028, 5))


def _on_scalp(turn, rise, lift=1.0):
    """A point of the scalp: `turn` 0 is the face, 180 the nape; `rise` goes from -90 to 90."""
    a, b = math.radians(turn), math.radians(rise)
    way = Vector((math.sin(a) * math.cos(b), -math.cos(a) * math.cos(b), math.sin(b)))
    return SCALP + Vector(w * s for w, s in zip(way, SCALP_SIZE)) * lift


def _cap(hair, frame):
    hair.ball((0, 0.03, 0.05), (0.087, 0.097, 0.096), frame).ball((0, 0.052, 0.0), (0.076, 0.066, 0.085), frame)


def _strands(hair, frame, rng, count, fall, thick=0.017, lift=1.03):
    """Locks combed from the crown; `fall(turn)` says how low each one ends."""
    for i in range(count):
        turn = -180 + 360 * (i + rng.random() * 0.7) / count
        end = fall(turn)
        rises = [74, 74 + (end - 74) * 0.4, 74 + (end - 74) * 0.75, end]
        sway = rng.uniform(-9, 9)
        points = [_on_scalp(turn + sway * k, rise, lift + 0.05 * math.sin(k * 1.5) + rng.uniform(0, 0.03)) for k, rise in enumerate(rises)]
        hair.path(points, [thick, thick * 1.15, thick * 0.9, thick * 0.25], frame)


def _fringe(turn, front, side, back):
    away = abs(turn)
    return front if away < 50 else side if away < 105 else back


def short(hair, frame, rng, look):
    _cap(hair, frame)
    _strands(hair, frame, rng, 26, lambda t: _fringe(t, 36, 2, -34) + rng.uniform(-5, 5))
    hair.done()


def messy(hair, frame, rng, look):
    _cap(hair, frame)
    _strands(hair, frame, rng, 30, lambda t: _fringe(t, 24, -12, -46) + rng.uniform(-9, 9), 0.022, 1.1)
    hair.done()


def curly(hair, frame, rng, look):
    _cap(hair, frame)
    for _ in range(120):
        turn, rise = rng.uniform(-180, 180), rng.uniform(-35, 88)
        if abs(turn) < 62 and rise < 34 or abs(turn) < 105 and rise < -8:
            continue
        hair.ball(_on_scalp(turn, rise, rng.uniform(1.05, 1.2)), rng.uniform(0.017, 0.027), frame)
    hair.done()


def long(hair, frame, rng, look):
    _cap(hair, frame)
    _strands(hair, frame, rng, 22, lambda t: _fringe(t, 34, -8, -40), 0.02, 1.05)
    for i in range(24):
        turn = (-1, 1)[i % 2] * (66 + 114 * i / 23)
        top = _on_scalp(turn, 30, 1.08)
        low = rng.uniform(0.17, 0.27)
        middle = Vector((top.x * 1.2, top.y + 0.01, -0.07))
        tip = Vector((top.x * 1.3 + rng.uniform(-0.02, 0.02), top.y + 0.02, -low))
        hair.path([top, middle, tip], [0.022, 0.026, 0.008], frame)
    hair.done()


def bun(hair, frame, rng, look):
    _cap(hair, frame)
    _strands(hair, frame, rng, 24, lambda t: _fringe(t, 40, 6, -30), 0.016, 1.03)
    hair.ball((0, 0.13, 0.075), (0.045, 0.042, 0.045), frame)
    hair.done()


def bald(hair, frame, rng, look):
    for i in range(26):
        turn = 82 + 196 * i / 25
        hair.path([_on_scalp(turn, 24, 1.0), _on_scalp(turn, -4, 1.06), _on_scalp(turn, -36, 1.0)], [0.012, 0.02, 0.01], frame)
    hair.done()


HAIR = {"short": short, "messy": messy, "curly": curly, "long": long, "bun": bun, "bald": bald}


def _beard(beard, frame):
    beard.ball((0, -0.05, -0.1), (0.043, 0.044, 0.032), frame)
    for side in (-1, 1):
        beard.path([(side * 0.077, -0.004, -0.02), (side * 0.064, -0.034, -0.075), (side * 0.03, -0.07, -0.103)], [0.012, 0.021, 0.022], frame)
        beard.rod((side * 0.004, -0.108, -0.047), (side * 0.034, -0.09, -0.062), 0.0085, 0.006, frame)
    beard.done()

