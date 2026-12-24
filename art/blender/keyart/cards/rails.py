"""The railway that comes back."""

import math

from .. import shapes, stage, street
from ..shading import flag_cloth, glow, solid, window_pane
from . import props


def _track(y, length=160):
    shapes.slab(solid("#6F665C", 0.95, grime=0.4, bump=0.9, scale=2), length, 3.4, 0.22, 0, y)
    sleeper, rail = solid("#4A3626", 0.9, grime=0.3), solid("#A9A49C", 0.3, 0.9)
    first = shapes.slab(sleeper, 0.24, 2.5, 0.14, -60, y, 0.2)
    for i in range(1, 170):
        shapes.copy(first, (-60 + i * 0.7, y, 0.27))
    for side in (-0.72, 0.72):
        shapes.slab(rail, length, 0.07, 0.16, 0, y + side, 0.34)


def _locomotive(x, y, body="#2E6DA8", band="#F2EEDF"):
    """A diesel engine whose nose looks at -X."""
    paint, cream, dark = solid(body, 0.3, 0.2, coat=0.7, grime=0.15), solid(band, 0.35, coat=0.5), solid("#17191B", 0.8)
    shapes.slab(dark, 13, 2.6, 0.6, x + 6.5, y, 0.75)
    shapes.slab(paint, 12.6, 2.9, 2.9, x + 6.5, y, 1.3, bevel=0.16)
    shapes.slab(cream, 12.66, 2.96, 0.5, x + 6.5, y, 2.0)
    shapes.slab(dark, 1.5, 2.94, 0.8, x + 1.7, y, 2.95)
    for side in (-0.66, 0.66):
        shapes.box(window_pane(1.0, strength=1.2, curtains=False), (0.06, 1.0, 0.75), (x + 0.18, y + side, 3.35))
        shapes.lathe(glow("#FFF1CC", 60), [(0.001, 0), (0.17, 0), (0.17, 0.05), (0.001, 0.05)], (x + 0.14, y + side * 1.3, 1.7), 20, rotation=(0, 90, 0))
    for i in range(6):
        shapes.slab(dark, 0.9, 2.94, 0.75, x + 4.2 + i * 1.35, y, 2.95)
    for px in (1.6, 2.9, 4.2, 8.6, 9.9, 11.2):
        props.wheel(x + px, y - 1.05, 0.82, 0.5, "#3A3B3D", 0.14)
    shapes.slab(solid("#C8372C", 0.5), 0.3, 2.7, 0.5, x + 0.05, y, 0.7)


def _coach(x, y, colour="#E9E2D0", band="#2E6DA8"):
    paint, line, dark = solid(colour, 0.35, coat=0.5, grime=0.2), solid(band, 0.35, coat=0.5), solid("#17191B", 0.8)
    shapes.slab(paint, 14.4, 2.8, 2.7, x + 7.2, y, 1.2, bevel=0.14)
    shapes.slab(line, 14.44, 2.84, 0.55, x + 7.2, y, 1.5)
    for i in range(8):
        shapes.box(window_pane(0.9, strength=1.6, curtains=False), (1.15, 0.05, 0.85), (x + 1.5 + i * 1.62, y - 1.42, 2.95))
    shapes.slab(dark, 13, 2.4, 0.4, x + 7.2, y, 0.8)
    for px in (1.8, 3.2, 11.2, 12.6):
        props.wheel(x + px, y - 1.05, 0.82, 0.46, "#3A3B3D", 0.14)


def train_is_back():
    """The whole town brings chairs to see the first train in thirty years."""
    stage.sky(props.GOLDEN, 0.8, clouds=0.6, cloud_colour="#FFE2C4", sun_side=-35)
    props.sun("#FFD09A", 4.4, (0.55, 0.75, -0.42))
    shapes.ground(props.earth("#8A7A44", "#B59B58", 0.25, 0.8), 400)
    props.group(lambda: (_track(0), _locomotive(-1.5, 0), _coach(11.8, 0), _coach(26.8, 0)), (0.4, 9.5, 0), 28)
    props.map_model("water_tower", (-9.5, 22, 0), 9)
    props.map_model("windmill", (13.5, 34, 0), 9)
    for x, y in ((-16, 30), (-20, 34), (20, 48), (8, 52)):
        props.map_model("broadleaf", (x, y, 0), 7, x)
    spots = [(-5.6, 5.6, 150), (-4.8, 5.2, 160), (-3.9, 5.7, 170), (-2.9, 5.0, 165), (1.6, 5.3, 190), (2.5, 5.7, 200), (3.4, 5.2, 195), (4.4, 6.2, 200), (5.4, 6.9, 205)]
    props.standing(spots, ("wave", "stand", "cheer", "stand", "wave"))
    for x, y, turn in ((-2.0, 4.5, 170), (0.2, 4.3, 185)):
        _wooden_chair(x, y, turn)
    props.person(-1.2, 4.6, 175, "wave", 31)
    argentina = flag_cloth()
    props.flagpole(argentina, -6.6, 7.6, 5.2, 2.2, 10, 4, 0.2)
    stage.camera((-1.4, -2.4, 1.75), (0.5, 9, 2.1), 28)
    return 0.15


def _wooden_chair(x, y, turn):
    wood = solid("#7A4A28", 0.7, grime=0.2)

    def build():
        shapes.slab(wood, 0.46, 0.44, 0.04, 0, 0, 0.45)
        for px in (-0.2, 0.2):
            shapes.slab(wood, 0.045, 0.045, 0.45, px, -0.19)
            shapes.slab(wood, 0.045, 0.045, 0.98, px, 0.19)
        for z in (0.66, 0.84):
            shapes.slab(wood, 0.42, 0.03, 0.09, 0, 0.19, z)

    props.group(build, (x, y, 0), turn)


def station():
    """A freshly painted platform with its clock at the right time."""
    stage.sky(props.DAY, 0.8, clouds=0.7, cloud_colour="#FFFFFF", sun_side=40)
    props.sun("#FFE8C4", 4.2, (0.7, 0.75, -0.6))
    shapes.ground(props.earth("#8A7A54", "#7E8A4C", 0.3), 300)
    props.group(lambda: (_track(0), _coach(-2, 0, "#E9E2D0", "#B5382E"), _coach(13, 0, "#E9E2D0", "#B5382E")), (5.4, 6, 0), 90)
    shapes.slab(solid("#A8A096", 0.85, grime=0.3, bump=0.3), 7.0, 70, 0.95, 0.1, 25)
    shapes.slab(solid("#F0C23A", 0.6), 0.16, 70, 0.02, 3.3, 25, 0.95)
    brick, trim = solid("#A5523A", 0.9, grime=0.35, bump=0.4), solid("#F0E8D6", 0.8)
    shapes.slab(brick, 5, 24, 4.6, -5.6, 16, 0.95)
    for i in range(6):
        shapes.slab(solid("#2F5E48", 0.5), 0.1, 1.3, 2.6, -3.05, 6 + i * 3.6, 0.95)
        shapes.slab(trim, 0.08, 1.7, 0.16, -3.04, 6 + i * 3.6, 3.6)
    green, tile = solid("#2F6E52", 0.45, 0.4), solid("#8E4A33", 0.85, grime=0.4, bump=0.5)
    for i in range(7):
        y = 5.2 + i * 3.6
        shapes.lathe(green, [(0.16, 0), (0.16, 0.3), (0.075, 0.45), (0.07, 3.0), (0.14, 3.15)], (1.9, y, 0.95), 14)
        shapes.tube(green, [(1.9, y, 3.3), (0.7, y, 4.0), (-0.6, y, 4.2)], 0.045)
    roof = [(2.6, 3.6, 4.1), (2.6, 30, 4.1), (-3.6, 30, 5.5), (-3.6, 3.6, 5.5)]
    sheet = shapes.place(shapes.mesh_from(roof, [(0, 1, 2, 3)]), tile)
    sheet.modifiers.new("thick", "SOLIDIFY").thickness = 0.14
    shapes.slab(green, 0.1, 26.5, 0.35, 2.6, 16.8, 3.95)
    _clock(0.4, 5.0, 3.5)
    shapes.slab(solid("#1F4E8C", 0.5), 2.6, 0.08, 0.7, -1.7, 5.6, 3.35)
    shapes.slab(trim, 2.2, 0.02, 0.14, -1.7, 5.54, 3.63)
    for x, y, turn in ((0.9, 7.6, 90), (0.3, 9.2, 60), (1.4, 11.5, 90), (-1.2, 8.4, 40), (0.2, 14, 90)):
        props.person(x, y, turn, "stand", int(y * 10), z=0.95)
    for i in range(3):
        props.crate(-1.9, 6.6 + i * 1.0, 0.95, (0.8, 0.8, 0.6), i * 7)
    for i in range(4):
        shapes.box(solid("#D8C39A", 0.95, bump=0.4), (0.75, 0.5, 0.26), (-0.9 + 0.1 * (i % 2), 5.7 + 0.55 * (i // 2), 1.08 + 0.26 * (i % 2)), (0, 0, i * 9), 0.08)
    stage.camera((-0.2, -0.6, 2.5), (0.9, 9, 2.75), 27)
    return 0.15


def _clock(x, y, z):
    ring, face = solid("#1E2A26", 0.4, 0.6), solid("#F6F2E4", 0.5)
    shapes.tube(ring, [(x, y, z + 1.0), (x, y, z + 0.45)], 0.035)
    shapes.lathe(ring, [(0.001, 0), (0.48, 0), (0.48, 0.16), (0.001, 0.16)], (x, y + 0.08, z), 40, rotation=(90, 0, 0))
    shapes.lathe(face, [(0.001, 0), (0.41, 0), (0.41, 0.01), (0.001, 0.01)], (x, y - 0.085, z), 40, rotation=(90, 0, 0))
    ink = solid("#14181A", 0.5)
    for i in range(12):
        angle = math.tau * i / 12
        shapes.box(ink, (0.035, 0.01, 0.08), (x + math.sin(angle) * 0.34, y - 0.1, z + math.cos(angle) * 0.34), (0, math.degrees(angle), 0))
    for angle, size in ((-60, 0.21), (60, 0.31)):
        a = math.radians(angle)
        shapes.box(ink, (0.04, 0.012, size), (x + math.sin(a) * size / 2, y - 0.11, z + math.cos(a) * size / 2), (0, angle, 0))


SCENES = {"train_is_back": train_is_back, "station": station}
