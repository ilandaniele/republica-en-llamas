"""The nights of a column in the field."""

import math
import random

from .. import city, shapes, stage, wheels
from ..shading import solid
from . import folk, props

STARRY = [(0.45, "#05070C"), (0.5, "#2C3A5C"), (0.56, "#16203C"), (0.72, "#0B1226"), (1.0, "#060A18")]


def _forest(seed=3, near=17, spread=26):
    rng = random.Random(seed)
    from .fields import _tree

    for i in range(38):
        _tree("pine", rng.uniform(-spread, spread), near + rng.uniform(0, 16), rng)


def no_supplies():
    """Dinner by the fire with every crate empty."""
    stage.sky(STARRY, 1.0, clouds=0.3, cloud_colour="#33446C")
    shapes.ground(props.earth("#3E3222", "#4C5230", 0.4, 0.8), 300)
    stage.light("SUN", (10, -20, 30), "#7C9AE0", 0.35, (0, 0, 0), 2)
    _forest()
    for x, y, turn in ((-6.4, 9.4, 28), (-2.3, 11.4, 8), (3.0, 11.2, -10), (7.4, 9.0, -30)):
        props.group(lambda: props.tent("#6B7148", lit="#FFC27A" if x < 0 else None), (x, y, 0), turn, 1.1)
    props.campfire(0.2, 4.0, 620, 1.15)
    soldiers = (
        (-1.75, 3.5, 56, "seat", dict(mood="worried", gear=("army_helmet", "blanket"))), (-1.0, 5.1, 20, "ground", dict(mood="calm", hair="short", gear=("army_belt",))),
        (1.25, 5.3, -18, "ground", dict(mood="worried", hair="messy", gear=("scarf",))), (2.0, 3.6, -56, "warm", dict(mood="angry", hair="curly", beard=True, gear=("army_belt",))),
        (-2.9, 5.4, 34, "crossed", dict(mood="angry")), (3.1, 5.9, -30, "rifle", dict(mood="calm", gear=("army_helmet", "armour", "rifle"))),
    )
    for i, (x, y, turn, pose, look) in enumerate(soldiers):
        folk.officer(x, y, turn, "army", False, i + 20, pose, **look)
        if pose in ("seat", "warm"):
            props.crate(x, y + 0.05, 0, (0.55, 0.45, 0.4), turn)
    rng = random.Random(5)
    for i, (x, y, turn) in enumerate(((-3.4, 2.9, 20), (3.3, 2.7, -16), (3.9, 4.6, 30))):
        _open_crate(x, y, turn)
    tin = solid("#B9BCC0", 0.3, 0.9, grime=0.3)
    for i in range(7):
        x, y = -0.3 + rng.uniform(-0.9, 0.9), 2.3 + rng.uniform(-0.3, 0.3)
        shapes.lathe(tin, [(0.001, 0), (0.05, 0), (0.05, 0.12), (0.044, 0.12), (0.044, 0.01)], (x, y, 0.05), 14, rotation=(90, 0, rng.uniform(0, 180)))
    stage.camera((0.1, -1.9, 1.6), (0.15, 6, 1.45), 29)
    return 0.75


def _open_crate(x, y, turn):
    """An empty box on its side with the lid off."""
    plank, dark = solid("#8A6238", 0.85, grime=0.35, bump=0.35, scale=2), solid("#2A1D12", 0.95)

    def build():
        w, d, h = 1.0, 0.75, 0.55
        shapes.slab(plank, w, 0.05, h, 0, d / 2)
        shapes.slab(plank, w, 0.05, h, 0, -d / 2)
        for side in (-1, 1):
            shapes.slab(plank, 0.05, d, h, side * w / 2)
        shapes.slab(dark, w, d, 0.04)
        shapes.box(plank, (w, 0.05, d), (0.15, -d / 2 - 0.24, 0.32), (32, 0, 0))

    props.group(build, (x, y, 0), turn)


def empty_beds():
    """Twelve cots with folded blankets and the rifles left behind."""
    stage.sky(props.GOLDEN, 0.5, sun_side=20)
    shapes.ground(props.earth("#6B5638", "#86724A", 0.5, 0.4), 200)
    cloth = solid("#8C8A5E", 0.95, grime=0.3, bump=0.3)
    for side in (-1, 1):
        verts = [(side * 4.4, -8, 0), (side * 4.4, 17, 0), (side * 4.1, 17, 2.1), (side * 4.1, -8, 2.1), (0, 17, 4.0), (0, -8, 4.0)]
        shapes.place(shapes.mesh_from(verts, [(0, 1, 2, 3), (3, 2, 4, 5)]), cloth)
    pole = solid("#B08A5A", 0.8)
    for y in (9, 15):
        shapes.slab(pole, 0.12, 0.12, 4.0, 0, y)
        for side in (-1, 1):
            shapes.tube(pole, [(0, y, 3.95), (side * 4.1, y, 2.1)], 0.05)
    canvas, blanket, sheet = solid("#6E7448", 0.95, grime=0.2), solid("#7C3B30", 0.95, sheen=0.4), solid("#E9E4D4", 0.9)
    frame = solid("#7A5230", 0.7)
    for i in range(6):
        for side in (-1, 1):
            x, y = side * 2.6, 2.6 + i * 2.3
            shapes.slab(canvas, 2.0, 0.85, 0.06, x, y, 0.46)
            for px in (-0.9, 0, 0.9):
                for turn in (-1, 1):
                    shapes.tube(frame, [(x + px, y - 0.4 * turn, 0), (x + px, y + 0.4 * turn, 0.48)], 0.025, 6)
            shapes.slab(blanket, 0.55, 0.62, 0.16, x + side * 0.55, y, 0.52, bevel=0.03)
            shapes.slab(sheet, 0.42, 0.6, 0.12, x + side * 0.6, y, 0.68, bevel=0.03)
            _leaning_rifle(x - side * 1.12, y + 0.42, -side * 9)
    shapes.sheet(solid("#F6F1E2", 0.85), 0.3, 0.22, (-1.95, 2.55, 0.535), (0, 0, 14))
    stage.light("AREA", (0, 18.5, 2.6), "#FFD39A", 900, (0, 6, 0.6), 4, visible=False)
    props.lamp((0, 4.5, 3.3), "#FFBE7A", 190, 0.2)
    shapes.panel(solid("#FFE2B4", 1.0), [(-4.4, 0), (4.4, 0), (4.1, 2.1), (0, 4.0), (-4.1, 2.1)], 24)
    props.hills(60, 9, "#8E7A5C", 5)
    folk.officer(0.75, 3.7, -14, "army", False, 3, "carry", mood="worried", gear=("army_helmet", "army_belt", "folder"))
    folk.officer(-0.9, 6.6, 16, "army", False, 4, "hips", mood="angry")
    stage.light("AREA", (0, -1.5, 2.6), "#FFDDB0", 130, (0, 4, 1.2), 2, visible=False)
    stage.camera((0.1, -1.3, 1.7), (0, 8, 1.25), 26)
    return 0.85


def _leaning_rifle(x, y, tilt):
    metal, stock = solid("#1A1B1D", 0.4, 0.6), solid("#5A3820", 0.6)

    def build():
        shapes.slab(stock, 0.06, 0.13, 0.34)
        shapes.slab(metal, 0.05, 0.08, 0.36, 0, 0, 0.32)
        shapes.slab(metal, 0.025, 0.025, 0.5, 0, 0, 0.66)
        shapes.slab(metal, 0.04, 0.22, 0.06, 0, -0.1, 0.45)

    root = props.group(build, (x, y, 0))
    root.rotation_euler.y = math.radians(tilt)


def prisoners():
    """Nine people sitting on the grass after the fight."""
    stage.sky(props.GOLDEN, 0.7, clouds=0.9, cloud_colour="#C9A9A0", sun_side=-45)
    props.sun("#FFCB92", 3.4, (0.8, 0.6, -0.35))
    shapes.ground(props.earth("#6E6A3A", "#8F8248", 0.35, 0.9), 400)
    props.hills(160, 20, "#7C7F66", 8)
    for i in range(9):
        x, y = -2.7 + (i % 5) * 1.35 + 0.65 * (i // 5), 4.4 + 1.35 * (i // 5)
        folk.officer(x, y, 14 - x * 9, "rebel", False, i + 1, "captive" if i % 3 else "ground", mood=("worried", "scared", "angry")[i % 3], hair=("messy", "short", "curly", "long")[i % 4], beard=i % 4 != 3 and i % 2 == 0, gear=("bandana",) if i % 2 else ())
    folk.officer(-3.7, 4.0, 44, "army", True, 61, mood="angry")
    folk.officer(3.9, 4.3, -44, "army", True, 62, mood="calm")
    folk.officer(0.7, 7.6, -6, "army", True, 63)
    folk.officer(2.6, 3.0, -58, "army", False, 64, "point", mood="shout")
    props.group(wheels.lorry, (5.6, 12.5, 0), -24)
    for x, y in ((-13, 26), (12, 30), (17, 27), (-20, 32)):
        city.tree(x, y, 8, int(x) + 30)
    stage.camera((0.0, -1.4, 1.75), (0.2, 9, 1.3), 28)
    return 0.15


SCENES = {"no_supplies": no_supplies, "empty_beds": empty_beds, "prisoners": prisoners}
