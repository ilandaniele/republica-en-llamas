"""Workshops, warehouses, server rooms and launch pads."""

import math
import random

from .. import shapes, stage, wheels
from ..shading import flag_cloth, glow, smoke, solid, wet_paving
from . import folk, props


def _hall(width=22.0, depth=26.0, height=8.0, wall="#8C8578", floor="#6E6A64"):
    """Floor, side walls and back wall of an industrial shed, open towards -Y."""
    shapes.slab(solid(floor, 0.45, grime=0.4, bump=0.1), width, depth + 8, 0.1, 0, depth / 2 - 4, -0.1)
    face = solid(wall, 0.9, grime=0.4, bump=0.3)
    shapes.slab(face, width, 0.3, height, 0, depth)
    for side in (-1, 1):
        shapes.slab(face, 0.3, depth + 8, height, side * width / 2, depth / 2 - 4)
    shapes.slab(solid("#4C4A46", 0.9), width, depth + 8, 0.2, 0, depth / 2 - 4, height)
    steel = solid("#4A5258", 0.5, 0.6)
    for i in range(6):
        y = 1 + i * 5
        for z in (height - 0.35, height - 1.3):
            shapes.box(steel, (width, 0.12, 0.12), (0, y, z))
        for k in range(12):
            x = -width / 2 + (k + 0.5) * width / 12
            shapes.box(steel, (0.07, 0.07, 1.6), (x, y, height - 0.82), (0, 55 if k % 2 else -55, 0))


def warehouse():
    """A shed for sale: shelves, a leaking roof and very good light."""
    stage.sky(props.DAY, 0.6)
    _hall(20, 24, 7)
    metal = solid("#C5552C", 0.5, 0.3, grime=0.3)
    rng = random.Random(9)
    for side in (-1, 1):
        for level in range(3):
            shapes.slab(metal, 2.0, 18, 0.1, side * 7.4, 12, 0.9 + level * 1.7)
        for i in range(7):
            shapes.slab(metal, 0.12, 0.12, 5.6, side * 6.4, 3 + i * 3)
        for level in range(3):
            y = 3.6
            while y < 20.6:
                if rng.random() < 0.78:
                    size = (rng.uniform(0.9, 1.4), rng.uniform(0.8, 1.2), rng.uniform(0.6, 1.2))
                    props.carton(side * 7.2, y, 1.0 + level * 1.7, size, rng.uniform(-6, 6), rng.choice(("#B98A56", "#A87C4C", "#C79A66")))
                y += 1.35
    for i, (x, y, n) in enumerate(((-3.2, 9.0, 3), (-1.9, 10.2, 2), (3.4, 11.5, 3), (2.4, 7.4, 1))):
        z = 0
        for k in range(n):
            z = props.crate(x, y, z, (1.15, 0.95, 0.75), i * 13 + k * 7)
    for i, x in enumerate((-4, 1.5)):
        shapes.panel(glow("#FFF0CC", 5), [(-1.6, 0), (1.6, 0), (1.6, 1.8), (-1.6, 1.8)], 23.8, (x, 0, 4.1))
    stage.light("SPOT", (6.5, 5, 6.8), "#FFE3B0", 6500, (-1.5, 10, 0), 0.25, 46, 0.5, )
    stage.light("AREA", (0, 2, 6.6), "#C9DCF0", 700, (0, 9, 0), 5, visible=False)
    puddle = solid("#1E2A30", 0.03)
    shapes.lathe(puddle, [(0.8, 0.004), (0.01, 0.006)], (0.5, 5.4, 0), 30, caps=False, scale=(1.4, 0.7, 1))
    shapes.lathe(solid("#3E78B5", 0.5), [(0.16, 0), (0.22, 0.34), (0.2, 0.34), (0.14, 0.03)], (0.6, 5.5, 0), 24, caps=False)
    folk.put(-1.3, 3.8, 32, folk.neighbour(1, **folk.SUIT, mood="glad", hair="bun", beard=False, old=False, gear=("tie",)), "point", hands={-1: (-0.55, -0.36, 1.45), 1: (0.24, -0.1, 0.95)})
    folk.person(1.0, 3.8, -30, "carry", 4, mood="worried", gear=("folder",))
    folk.officer(2.6, 5.6, -24, "worker", False, 5, "carry", mood="calm", gear=("hard_hat", "hi_vis", "box"))
    folk.officer(-2.7, 6.2, 24, "worker", False, 6, "gaze", mood="worried")
    stage.light("AREA", (-2, -1.5, 4), "#FFE4C0", 260, (0, 4, 1.2), 2.5, visible=False)
    haze = smoke("#FFF1D6", 0.018, 0.2, 9)
    shapes.slab(haze, 19, 22, 6.8, 0, 12.5, 0.05)
    stage.camera((-0.1, -1.5, 1.65), (0.1, 10, 2.2), 27)
    return 0.75


def servers():
    """The room where the whole register of the country was kept."""
    stage.sky([(0.0, "#03060A"), (1.0, "#060B14")], 0.4)
    shapes.slab(solid("#1B2128", 0.15, 0.3), 14, 40, 0.1, 0, 14, -0.1)
    shapes.slab(solid("#12161C", 0.8), 14, 40, 0.2, 0, 14, 4.4)
    shapes.slab(solid("#1A2028", 0.7), 14, 0.2, 4.6, 0, 27)
    rack = solid("#101418", 0.35, 0.6)
    rng = random.Random(7)
    lights = [glow(tone, 24) for tone in ("#3CE07A", "#3CE07A", "#49B4FF", "#49B4FF", "#FF3B30")]
    for side in (-1, 1):
        for i in range(12):
            y = 3.2 + i * 1.7
            shapes.slab(rack, 1.2, 1.55, 3.2, side * 3.0, y, bevel=0.02)
            for row in range(15):
                z = 0.25 + row * 0.195
                shapes.slab(solid("#232B33", 0.4, 0.4), 0.03, 1.4, 0.15, side * 2.39, y, z)
                for k in range(4):
                    if rng.random() < 0.62:
                        shapes.slab(rng.choice(lights), 0.02, 0.05, 0.045, side * 2.365, y - 0.55 + k * 0.13 + rng.uniform(0, 0.6), z + 0.05)
    for i in range(7):
        shapes.slab(glow("#BFE4FF", 5), 0.6, 1.7, 0.04, 0, 3 + i * 3.4, 4.34)
        stage.light("AREA", (0, 3 + i * 3.4, 4.2), "#8CC8FF", 60, (0, 3 + i * 3.4, 0), 1.2, visible=False)
    desk = solid("#39424C", 0.5)
    shapes.slab(desk, 1.7, 0.7, 0.05, -0.2, 6.2, 0.78)
    for px in (-0.95, 0.55):
        shapes.slab(desk, 0.06, 0.6, 0.78, px, 6.2)
    shapes.slab(solid("#0C0F12", 0.4), 1.15, 0.06, 0.72, -0.2, 6.35, 1.0)
    shapes.slab(glow("#C81E1E", 5), 1.07, 0.02, 0.64, -0.2, 6.31, 1.04)
    white = glow("#FFF2EE", 9)
    shapes.tube(white, [(-0.32, 6.29, 1.36), (-0.32, 6.29, 1.46), (-0.27, 6.29, 1.53), (-0.13, 6.29, 1.53), (-0.08, 6.29, 1.46)], 0.018, 8)
    shapes.slab(white, 0.34, 0.02, 0.25, -0.2, 6.29, 1.12)
    props.lamp((-0.2, 5.6, 1.4), "#FF4A3A", 45, 0.3)
    folk.person(1.35, 3.6, -30, "surrender", 5, mood="scared", colour="#4E9AA8", hands={-1: (-0.13, -0.1, 1.83), 1: (0.14, -0.1, 1.83)})
    folk.person(-1.55, 3.8, 30, "carry", 1, mood="worried", glasses=True, gear=("folder",), colour="#D9A02E")
    stage.light("AREA", (0, -0.5, 3.2), "#D0E4FF", 150, (0, 4, 1.3), 2, visible=False)
    stage.camera((0.0, -0.9, 1.6), (-0.1, 8, 1.55), 28)
    return 0.8


def _robot(x, y, turn, colour="#F07A1E"):
    """An articulated arm that welds."""
    paint, joint = solid(colour, 0.35, 0.1, coat=0.6), solid("#2B2F33", 0.4, 0.5)

    def build():
        shapes.lathe(joint, [(0.62, 0), (0.62, 0.14), (0.45, 0.2), (0.42, 0.55)], sides=32)
        shapes.lathe(paint, [(0.42, 0.5), (0.45, 0.95), (0.3, 1.2)], sides=32)
        points = ((0, 0, 1.15), (0.55, 0, 2.55), (2.0, 0, 2.75), (2.35, 0, 1.95))
        for a, b, size in zip(points, points[1:], (0.23, 0.17, 0.1)):
            shapes.tube(paint, [a, b], size, 14, 0.8)
        for spot, size in zip(points, (0.34, 0.28, 0.2, 0.13)):
            shapes.lathe(joint, [(0.001, -size), (size, -size), (size, size), (0.001, size)], spot, 24, rotation=(90, 0, 0))
        shapes.tube(joint, [points[-1], (2.42, 0, 1.4)], 0.05, 10, 0.5)
        shapes.tube(solid("#111214", 0.6), [(0.1, -0.3, 1.0), (0.2, -0.5, 2.0), (0.7, -0.34, 2.8), (1.8, -0.24, 3.0), (2.3, -0.1, 2.1)], 0.035)

    props.group(build, (x, y, 0), turn)


def robots():
    """The new machine takes four jobs and does not drink mate."""
    stage.sky(props.DAY, 0.4)
    _hall(24, 26, 8.5, "#7E8A90", "#5C6066")
    belt = solid("#1C1E20", 0.8)
    shapes.slab(solid("#F0B429", 0.5, grime=0.2), 20, 1.7, 0.75, 1, 9.2)
    shapes.slab(belt, 20, 1.4, 0.05, 1, 9.2, 0.75)
    for i in range(6):
        _engine(-6.4 + i * 3.1, 9.2, 0.8)
    _robot(-1.3, 11.2, -62)
    _robot(4.6, 11.4, -70)
    _robot(10.0, 11.4, -62)
    for x in (-0.1, 5.6):
        spot = (x, 9.3, 1.42)
        shapes.lathe(glow("#DDF0FF", 12), [(0.001, -0.07), (0.07, 0), (0.001, 0.07)], spot, 10, 80)
        props.lamp((x, 8.7, 1.7), "#BFE2FF", 420, 0.1)
        rng = random.Random(int(x * 10))
        for _ in range(46):
            a, r = rng.uniform(0, math.tau), rng.uniform(0.15, 1.0)
            tip = (x + math.cos(a) * r, 9.2 + math.sin(a) * r * 0.6, 1.42 + rng.uniform(-0.4, 0.5) * r)
            shapes.tube(glow("#FFB648", 5), [tip, tuple(t + (t - s) * 0.12 for t, s in zip(tip, spot))], 0.011, 4)
    line = ((-2.6, 4.1, 28, "crossed", "angry", ("hard_hat", "hi_vis")), (-1.3, 3.7, 14, "hold", "worried", ("hard_hat", "hi_vis", "mate")), (1.1, 3.8, -18, "hips", "worried", ("hard_hat", "hi_vis")), (2.4, 4.4, -34, "crossed", "angry", ("hard_hat", "hi_vis")))
    for i, (x, y, turn, pose, mood, gear) in enumerate(line):
        folk.officer(x, y, turn, "worker", False, i + 30, pose, mood=mood, gear=gear)
    for x in (-7, 0, 7):
        shapes.slab(glow("#EAF4FF", 9), 3.2, 0.3, 0.08, x, 7, 7.0)
        stage.light("AREA", (x, 7, 6.8), "#E4F0FF", 420, (x, 8, 0), 2.6, visible=False)
    stage.light("AREA", (0, -2, 4), "#FFE8CC", 420, (0, 4, 1.2), 3, visible=False)
    stage.camera((0.0, -1.3, 1.65), (0.5, 10, 2.2), 28)
    return 0.1


def _engine(x, y, z):
    block, detail = solid("#A9AEB4", 0.35, 0.8, grime=0.2), solid("#4C545C", 0.4, 0.7)
    shapes.slab(block, 1.2, 0.8, 0.5, x, y, z, bevel=0.03)
    for i in range(4):
        shapes.lathe(detail, [(0.1, 0), (0.1, 0.14), (0.05, 0.16)], (x - 0.42 + i * 0.28, y, z + 0.5), 16)
    shapes.lathe(detail, [(0.001, 0), (0.24, 0), (0.24, 0.08), (0.001, 0.08)], (x - 0.3, y - 0.4, z + 0.25), 24, rotation=(90, 0, 0))


def launch_pad():
    """Four people in orange look up at their rocket."""
    stage.sky(props.DUSK, 0.6, clouds=0.6, cloud_colour="#E39A84", sun_side=-25)
    shapes.ground(props.earth("#3E3A34", "#5E5648", 0.2), 500)
    props.hills(190, 18, "#54505E", 4)
    shapes.slab(solid("#8E8A84", 0.8, grime=0.4, bump=0.3), 26, 22, 1.0, 3, 40)
    white, black = solid("#F2F2EE", 0.35, coat=0.4, grime=0.1), solid("#22252A", 0.5)
    x, y = 3.0, 39
    body = [(1.7, 2.2), (1.7, 18), (1.7, 18.1), (1.35, 20), (1.35, 25), (1.0, 27.4), (0.4, 29), (0.02, 29.8)]
    shapes.lathe(white, body, (x, y, 0), 40, 40)
    for z, tall in ((8, 0.7), (17.2, 0.8)):
        shapes.lathe(black, [(1.73, z), (1.73, z + tall)], (x, y, 0), 40, caps=False)
    shapes.lathe(solid("#74ACDF", 0.4), [(1.72, 10.5), (1.72, 12)], (x, y, 0), 40, caps=False)
    shapes.lathe(solid("#74ACDF", 0.4), [(1.72, 13.5), (1.72, 15)], (x, y, 0), 40, caps=False)
    for side in (-1, 1):
        shapes.lathe(white, [(0.8, 2.0), (0.8, 13), (0.5, 14.6), (0.02, 15.6)], (x + side * 2.45, y - 0.2, 0), 28, 40)
    steel = solid("#B5452E", 0.6, 0.4, grime=0.3)
    for px in (6.8, 9.2):
        for py in (39, 41.4):
            shapes.slab(steel, 0.28, 0.28, 28, x + px - 1.2, py)
    for level in range(14):
        z = 2 + level * 2
        for py in (39, 41.4):
            shapes.box(steel, (2.4, 0.14, 0.14), (x + 6.8, py, z))
            shapes.box(steel, (3.1, 0.1, 0.1), (x + 6.8, py, z + 1), (0, 40 if level % 2 else -40, 0))
    for z in (12, 21):
        shapes.box(steel, (5, 0.7, 0.35), (x + 3.4, y, z))
    for px, tone in ((-7, "#FFE4B8"), (13, "#FFE4B8")):
        shapes.slab(glow("#FFF3D6", 6), 0.9, 0.2, 0.6, px, 30, 1.2)
        stage.light("SPOT", (px, 30, 2), tone, 26000, (x, y, 13), 0.3, 42, 0.7)
    mist = smoke("#FFFFFF", 0.22, 0.3, 4.5)
    shapes.slab(mist, 24, 12, 4.6, 3, 38, 1.0)
    crew = ((-2.5, 3.9, 64, "gaze", "glad", "short"), (-1.4, 3.6, 18, "wave", "glad", "bun"), (0.0, 3.8, 2, "hips", "glad", "curly"), (1.4, 3.7, -24, "cheer", "glad", "messy"))
    for i, (px, py, turn, pose, mood, hair) in enumerate(crew):
        folk.put(px, py, turn, folk.neighbour(i + 2, **{**folk.CREW, "hair": hair}, mood=mood, beard=i == 2, old=False, glasses=False), pose)
    for px in (-0.75, 0.75):
        shapes.lathe(solid("#F4F4F2", 0.25, coat=0.6), [(0.01, -0.15), (0.13, -0.08), (0.16, 0.03), (0.11, 0.13), (0.01, 0.17)], (px, 3.2, 0.15), 20, 80)
        shapes.lathe(solid("#20283A", 0.1, coat=0.6), [(0.01, -0.1), (0.1, -0.05), (0.1, 0.05), (0.01, 0.1)], (px, 3.11, 0.17), 20, 80)
    stage.light("AREA", (-3, -2, 4), "#FFDDB8", 520, (0, 4, 1.2), 3, visible=False)
    props.flagpole(flag_cloth(), -6.2, 12, 6.5, 2.6, 0, 3, 0.2)
    stage.camera((-0.4, -1.2, 1.2), (0.7, 18, 5.2), 25)
    return 0.5


def workshop():
    """A small garage opens its shutter for the first time."""
    stage.sky(props.GOLDEN, 0.7, clouds=0.5, cloud_colour="#FFE2C4", sun_side=40)
    props.sun("#FFD7A4", 3.4, (0.7, 0.8, -0.6))
    shapes.ground(wet_paving("#6A655E", 0.3, 0.42), 200)
    shapes.slab(solid("#9C958A", 0.8, grime=0.35, bump=0.3), 60, 3.4, 0.14, 0, 6.9, 0, bevel=0.03)
    wall = solid("#3E8A86", 0.9, grime=0.3, bump=0.3)
    shapes.pierced_wall(wall, 13, 5.4, shapes.arch_outline(7.0, 3.6, False), 0.14, 0.4, (0, 8.6, 0))
    from .. import buildings

    buildings.house(6.5, 8.6, 8, "#D2C7B0", 5.2, 5)
    buildings.house(-14.5, 8.6, 8, "#C48A5A", 5.6, 6)
    inside = solid("#D8D2C2", 0.9, grime=0.3)
    shapes.slab(inside, 9, 0.2, 5, 0, 15)
    for side in (-1, 1):
        shapes.slab(inside, 0.2, 6.4, 5, side * 4.4, 11.9)
    shapes.slab(solid("#7A756C", 0.6, grime=0.4), 9, 6.4, 0.14, 0, 11.9)
    shutter = solid("#B9BEC2", 0.45, 0.6, grime=0.2)
    for i in range(6):
        shapes.box(shutter, (7.1, 0.06, 0.13), (0, 8.75, 3.72 - i * 0.14), (18, 0, 0))
    shapes.slab(solid("#F2C230", 0.6), 7.6, 0.14, 1.0, 0, 8.5, 4.1, bevel=0.02)
    for i, width in enumerate((1.3, 0.8, 1.7, 1.1)):
        shapes.slab(solid("#1B2A4A", 0.6), width, 0.03, 0.34, -2.55 + (0, 1.35, 2.95, 4.65)[i], 8.41, 4.42)
    props.group(lambda: wheels.sedan("#D8452E"), (1.5, 11.6, 0.42), -58)
    for px in (-0.4, 3.0):
        shapes.slab(solid("#2E5E9C", 0.5, 0.3), 0.3, 0.5, 0.5, px, 11.4, 0.0)
    bench = solid("#7A4E2C", 0.8, grime=0.3)
    shapes.slab(bench, 2.6, 0.8, 0.08, -2.9, 14.2, 0.95)
    for i in range(14):
        shapes.slab(solid(("#C8372C", "#2E5E9C", "#C9CDD2", "#F2C230")[i % 4], 0.5, 0.3), 0.07, 0.03, 0.24 + 0.1 * (i % 3), -3.9 + i * 0.17, 14.85, 1.7)
    for i in range(5):
        shapes.lathe(solid("#121315", 0.9), [(0.2, 0), (0.34, 0.03), (0.34, 0.2), (0.2, 0.22)], (-3.6, 10.2, 0.14 + i * 0.23), 26)
    for x in (-1.6, 2.0):
        shapes.slab(glow("#FFF2D8", 18), 1.6, 0.16, 0.06, x, 11.6, 4.3)
        stage.light("AREA", (x, 11.6, 4.2), "#FFE9C4", 260, (x, 11.6, 0), 1.5, visible=False)
    team = ((-1.7, 3.9, 22, "wave", "messy"), (-0.3, 3.7, 4, "hips", "bun"), (1.1, 3.8, -18, "cheer", "curly"))
    for i, (x, y, turn, pose, hair) in enumerate(team):
        folk.officer(x, y, turn, "worker", False, i + 4, pose, mood="glad", hair=hair, gear=("army_belt",))
    folk.person(3.3, 4.9, -34, "clap", 7, mood="glad")
    stage.camera((0.0, -1.6, 1.55), (0.0, 9, 2.3), 28)
    return 0.15


def ribbon():
    """The bridge that nobody thought would be finished waits for its ribbon to be cut."""
    stage.sky(props.DAY, 0.85, clouds=0.7, cloud_colour="#FFFFFF", sun_side=35)
    props.sun("#FFE9C8", 4.4, (0.6, 0.8, -0.65))
    shapes.ground(solid("#2E6E8C", 0.08, bump=0.5, scale=0.3), 600, -5)
    props.hills(230, 26, "#7C8E6C", 5)
    shapes.slab(solid("#4A4C50", 0.8, grime=0.2, bump=0.2), 9, 180, 0.3, 0, 84, -0.3)
    shapes.slab(props.earth("#8A7A54", "#7E8A4C", 0.3), 90, 14, 5, 0, -2.6, -5.02)
    white = solid("#ECEAE2", 0.6, grime=0.1)
    for i in range(24):
        shapes.slab(white, 0.18, 2.2, 0.012, 0, 5 + i * 5)
    for side in (-1, 1):
        shapes.slab(white, 0.25, 180, 0.7, side * 4.6, 84)
        for y in (30, 78):
            shapes.slab(white, 0.9, 1.4, 30, side * 4.7, y, -5)
            for k in range(1, 9):
                for way in (-1, 1):
                    shapes.tube(solid("#D8372C", 0.5), [(side * 4.7, y, 24 - k * 0.5), (side * 4.6, y + way * k * 2.7, 0.7)], 0.05, 6)
    for y in (30, 78):
        shapes.slab(white, 10.2, 1.2, 1.0, 0, y, 14)
    ribbon_cloth = solid("#D8372C", 0.5, sheen=0.5)
    points = [(-4.4 + i * 0.55, 4.5, 1.02 - 0.16 * math.sin(math.pi * i / 16)) for i in range(17)]
    for offset in range(5):
        shapes.tube(ribbon_cloth, [(px, py, z + offset * 0.03) for px, py, z in points], 0.024, 6)
    for side in (-1, 1):
        loop = [(0, 4.4, 0.92), (side * 0.2, 4.38, 1.08), (side * 0.38, 4.4, 1.02), (side * 0.36, 4.4, 0.86), (side * 0.18, 4.4, 0.84), (0, 4.4, 0.92)]
        shapes.tube(ribbon_cloth, loop, 0.045, 8)
        shapes.tube(ribbon_cloth, [(0, 4.4, 0.9), (side * 0.12, 4.38, 0.66), (side * 0.2, 4.38, 0.42)], 0.04, 8)
        shapes.lathe(solid("#C9A24A", 0.3, 0.9), [(0.2, 0), (0.05, 0.06), (0.04, 1.05), (0.08, 1.1)], (side * 4.4, 4.5, 0), 16)
    folk.put(0.0, 4.95, 0, folk.neighbour(3, **folk.SUIT, hair="short", beard=False, mood="glad", gear=("tie",)), "carry", hands={-1: (-0.1, -0.5, 1.02), 1: (0.12, -0.5, 1.02)})
    for i, (x, y, turn, pose) in enumerate(((-1.3, 5.1, 12, "clap"), (-2.5, 5.4, 18, "cheer"), (1.3, 5.1, -12, "clap"), (2.5, 5.4, -18, "wave"), (-3.6, 6.3, 20, "clap"), (3.6, 6.3, -20, "cheer"))):
        folk.officer(x, y, turn, "worker", False, i + 50, pose, mood="glad")
    props.flagpole(flag_cloth(), -4.0, 9.5, 5.6, 2.2, 0, 4, 0.18)
    props.flagpole(flag_cloth(), 4.0, 9.5, 5.6, 2.2, 0, 9, 0.18)
    stage.camera((0.0, -1.3, 1.6), (0.1, 12, 3.4), 27)
    return 0.0


SCENES = {
    "warehouse": warehouse,
    "servers": servers,
    "robots": robots,
    "launch_pad": launch_pad,
    "workshop": workshop,
    "ribbon": ribbon,
}
