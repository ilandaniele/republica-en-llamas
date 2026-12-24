"""Moments that only make sense for somebody with a past."""

import math
import random

from .. import buildings, desk, shapes, stage, street
from ..scenes.barrio import hanging_lamp, jacaranda
from ..shading import glow, solid, wet_paving
from . import props
from .camps import STARRY, _forest
from .streets import _car, _houses, _pavement, _seated, _truck, ROW


def photo_queue():
    """A line of neighbours with their phones up, and one who did not come for a photo."""
    stage.sky(props.DAY, 0.8, clouds=0.6, cloud_colour="#FFFFFF", sun_side=-40)
    props.sun("#FFE4BC", 4.0, (-0.7, 0.8, -0.65))
    shapes.ground(wet_paving("#77726A", 1.0, 0.45), 200)
    _pavement(8.6, 4)
    _houses(-22, 10.6, ROW)
    jacaranda(-7.5, 8.2, 7.5, 6)
    props.standing([(-0.9 + i * 0.85, 5.4 + i * 0.34, 25) for i in range(9)], ("phone", "phone", "wave"))
    host = props.person(-2.0, 4.2, 215, "wave", 3)
    host.data.materials[0] = solid("#F0B429", 0.8, sheen=0.3)
    props.person(-3.6, 5.0, 70, "stand", 22)
    bucket = solid("#3E78B5", 0.5)
    for i, x in enumerate((-4.3, -3.95)):
        shapes.lathe(bucket, [(0.12, 0), (0.17, 0.3), (0.155, 0.3), (0.11, 0.02)], (x, 4.7 + i * 0.25, 0), 22, caps=False)
    stage.camera((-1.7, -0.6, 1.65), (0.2, 7, 1.6), 30)
    return 0.05


def lost_truck():
    """A lorry across the road with its lights on and nobody at the wheel."""
    stage.sky(props.NIGHT, 0.9, clouds=0.4, cloud_colour="#2A3A5C")
    shapes.ground(props.earth("#3A3524", "#4C4A2E", 0.3, 0.8), 400)
    shapes.slab(wet_paving("#3E3D3C", 0.3, 0.45), 8.4, 160, 0.04, 0, 60, 0)
    for i in range(20):
        shapes.slab(solid("#D8D2C0", 0.7), 0.16, 2.4, 0.012, 0, 3 + i * 6, 0.04)
    turn = 32
    _truck(1.0, 11.5, turn, "#7A5236")
    nose = math.radians(turn)
    for side in (-0.65, 0.65):
        spot = (1.0 - 3.68 * math.cos(nose) - side * math.sin(nose), 11.5 - 3.68 * math.sin(nose) + side * math.cos(nose), 1.2)
        shapes.lathe(glow("#FFF1CC", 60), [(0.001, -0.12), (0.12, 0), (0.001, 0.12)], spot, 16, 80)
        stage.light("SPOT", (spot[0] - 0.2, spot[1], spot[2]), "#FFE8BE", 1700, (-9, 1 + side * 3, 0.2), 0.1, 50, 0.6)
    for i, (x, y, turn) in enumerate(((3.3, 8.6, 20), (4.2, 9.4, -12), (2.2, 7.7, 41))):
        props.carton(x, y, 0.04, (0.95, 0.75, 0.65), turn)
    shapes.box(solid("#101216", 0.3), (0.12, 0.22, 0.02), (1.05, 5.4, 0.06), (0, 0, 24))
    shapes.box(glow("#8FD0FF", 14), (0.1, 0.19, 0.004), (1.05, 5.4, 0.073), (0, 0, 24))
    props.lamp((1.05, 5.3, 0.4), "#8FD0FF", 9, 0.1)
    stage.light("AREA", (4, 0, 7), "#6F92D8", 1500, (0, 10, 0), 5, visible=False)
    props.person(-1.9, 4.6, 185, "stand", 9)
    stage.camera((0.1, 0.6, 1.5), (0.2, 11, 1.35), 28)
    return 0.7


def _boot(x, y, turn, lean=0):
    leather, sole = solid("#4A2E1C", 0.55, grime=0.5, bump=0.4, scale=8), solid("#15120F", 0.9)

    def build():
        shapes.lathe(leather, [(0.075, 0.05), (0.08, 0.16), (0.085, 0.36), (0.075, 0.36), (0.06, 0.12)], (0, 0.05, 0), 20, 80, caps=False)
        shapes.lathe(leather, [(0.001, -0.16), (0.06, -0.12), (0.078, 0), (0.07, 0.12), (0.001, 0.15)], (0, -0.04, 0.09), 18, 80, (90, 0, 0))
        shapes.slab(sole, 0.15, 0.33, 0.035, 0, -0.035)
        for i in range(4):
            shapes.box(solid("#C9B48A", 0.9), (0.09, 0.012, 0.01), (0, -0.035 - 0.002 * i, 0.17 + i * 0.045), (0, 14 if i % 2 else -14, 0))

    root = props.group(build, (x, y, 0), turn)
    root.rotation_euler.x = math.radians(lean)


def drying_boots():
    """Boots by the fire of somebody who crossed the river three times."""
    stage.sky(STARRY, 1.0, clouds=0.3, cloud_colour="#33446C")
    shapes.ground(props.earth("#3E3222", "#4C5230", 0.9, 0.9), 300)
    stage.light("SUN", (10, -20, 30), "#7C9AE0", 0.35, (0, 0, 0), 2)
    _forest(5, 20)
    props.campfire(0.75, 2.9, 170, 0.75)
    for i, (x, y, turn) in enumerate(((-0.42, 1.75, 28), (-0.12, 1.9, 8))):
        _boot(x, y, turn)
    stone = solid("#6E6860", 0.95, grime=0.4, bump=0.6)
    for i in range(11):
        a = i * math.tau / 11
        shapes.lathe(stone, [(0.01, 0), (0.13, 0.03), (0.1, 0.12), (0.01, 0.15)], (0.75 + math.cos(a) * 0.62, 2.9 + math.sin(a) * 0.62, 0), 9, 40, (0, 0, i * 33), (1.2, 1, 1))
    log = solid("#4A3222", 0.95, grime=0.4, bump=0.8)
    shapes.tube(log, [(-2.4, 4.0, 0.2), (-0.4, 4.5, 0.2)], 0.2, 16)
    props.group(lambda: _seated(0, 0, "#5A6440", 1), (-1.3, 4.25, -0.05), 28)
    for x, y, turn in ((2.7, 5.4, -40), (3.5, 5.0, -55)):
        props.officer(x, y, turn, "army", armed=False, seed=int(x * 10))
    props.group(lambda: props.tent("#6B7148"), (5.6, 8.4, 0), -20)
    props.group(lambda: props.tent("#6B7148", lit="#FFC27A"), (-5.0, 9.4, 0), 22)
    stage.camera((-0.25, -0.35, 0.72), (0.15, 3.2, 0.62), 28, 2.2, 5.6)
    return 0.8


def split_meeting():
    """Half the room wants rifles, the other half wants candidates."""
    stage.sky(props.NIGHT, 0.4)
    wall, floor = solid("#6E7F72", 0.95, grime=0.4, bump=0.3), solid("#6B5440", 0.6, grime=0.4)
    shapes.slab(floor, 13, 14, 0.1, 0, 4, -0.1)
    shapes.slab(wall, 13, 0.2, 4.4, 0, 9)
    for side in (-1, 1):
        shapes.slab(wall, 0.2, 14, 4.4, side * 6, 4)
    shapes.slab(solid("#3E3A34", 0.9), 13, 14, 0.1, 0, 4, 4.4)
    table = solid("#7A4E2C", 0.6, grime=0.3)
    shapes.slab(table, 4.2, 1.1, 0.08, 0, 5.4, 0.76, bevel=0.01)
    for px in (-1.9, 1.9):
        shapes.slab(table, 0.1, 0.9, 0.76, px, 5.4)
    metal, stock = solid("#1A1C1E", 0.35, 0.7), solid("#5A3820", 0.55)
    for i in range(3):
        y = 5.1 + i * 0.24
        shapes.box(stock, (0.4, 0.05, 0.11), (-1.75, y, 0.88), (0, 0, 5))
        shapes.box(metal, (0.85, 0.045, 0.07), (-1.15, y + 0.05, 0.89), (0, 0, 5))
    for i in range(5):
        desk.paper(0.7 + 0.27 * i, 5.25 + 0.12 * (i % 2), 0.846, i * 9 - 16, i, 0.24, 0.33)
    shapes.lathe(solid("#7A2A22", 0.4), [(0.05, 0), (0.05, 0.05), (0.02, 0.07), (0.02, 0.14), (0.035, 0.18), (0.001, 0.2)], (1.2, 5.65, 0.84), 18, 60)
    for i, (x, y) in enumerate(((-3.6, 5.6), (-2.9, 6.6), (-2.0, 6.9), (-4.3, 6.8))):
        props.officer(x, y, 35 - i * 8, "rebel", seed=i + 3)
    for i, (x, y) in enumerate(((3.4, 5.5), (2.9, 6.6), (2.0, 6.9), (4.2, 6.7))):
        props.person(x, y, -35 + i * 8, ("stand", "wave", "stand", "phone")[i], i * 7 + 5)
    for x, tone in ((-2.8, "#C23A2A"), (2.8, "#3E78B5")):
        shapes.slab(solid(tone, 0.8), 2.3, 0.03, 1.1, x, 8.86, 2.4)
        for i, wide in enumerate((1.6, 1.1)):
            shapes.slab(solid("#F1EBDC", 0.8), wide, 0.02, 0.16, x, 8.83, 3.02 - i * 0.34)
    shapes.lathe(glow("#FFE2AC", 24), [(0.01, 0), (0.09, 0.08), (0.01, 0.2)], (0, 5.4, 3.0), 16, 80)
    shapes.lathe(solid("#20342A", 0.5), [(0.4, 0.05), (0.12, 0.28), (0.04, 0.3)], (0, 5.4, 3.0), 28, caps=False)
    shapes.tube(metal, [(0, 5.4, 3.3), (0, 5.4, 4.4)], 0.012, 6)
    props.lamp((0, 5.2, 2.85), "#FFD08A", 330, 0.2)
    props.person(0.0, 2.7, 180, "stand", 12)
    stage.camera((0.0, -0.7, 1.75), (0, 5.8, 1.5), 28)
    return 0.6


def barracks_gate():
    """An old friend from the bunk below stands guard at the barracks."""
    stage.sky(props.GOLDEN, 0.75, clouds=0.5, cloud_colour="#FFE2C4", sun_side=45)
    props.sun("#FFD29A", 4.0, (0.75, 0.75, -0.5))
    shapes.ground(props.earth("#A08258", "#8C8A50", 0.25), 300)
    shapes.slab(solid("#6A6862", 0.85, grime=0.3, bump=0.2), 6, 80, 0.05, 0, 34)
    wall, green = solid("#D8CDB0", 0.95, grime=0.4, bump=0.3), solid("#4C5836", 0.7, grime=0.2)
    for side in (-1, 1):
        shapes.slab(wall, 13, 0.4, 2.7, side * 9.9, 12)
        shapes.slab(green, 13.1, 0.44, 0.9, side * 9.9, 12)
        shapes.slab(wall, 0.8, 0.8, 4.2, side * 3.5, 12)
    shapes.slab(green, 7.9, 0.6, 0.8, 0, 12, 4.2)
    for i, width in enumerate((1.5, 0.7, 2.0)):
        shapes.slab(solid("#F1EBDC", 0.8), width, 0.03, 0.3, (-1.9, -0.6, 1.0)[i], 11.68, 4.45)
    for i in range(12):
        shapes.box(solid("#C8372C" if i % 2 else "#F1EEE4", 0.6), (0.5, 0.1, 0.14), (-2.8 + i * 0.5, 10.6, 1.1))
    shapes.slab(green, 0.35, 0.35, 1.25, -3.1, 10.6)
    shapes.slab(green, 1.3, 1.3, 2.4, 4.6, 10.2)
    shapes.slab(solid("#15181A", 0.3), 0.8, 0.04, 0.8, 4.6, 9.54, 1.2)
    shapes.slab(solid("#3A4429", 0.8), 1.6, 1.6, 0.14, 4.6, 10.2, 2.4)
    for side in (-1, 1):
        buildings.house(side * 9 - 5, 24, 10, "#D8CDB0", 5.0, 30 + side)
    props.flagpole(_flag(), 7.0, 14.5, 8.5, 3.0, 0, 5, 0.18)
    _truck(-1.0, 20, 78)
    props.officer(0.7, 5.5, 50, "army", armed=False, seed=4, pose="wave")
    props.person(-0.7, 5.2, -110, "stand", 15)
    props.officer(3.2, 9.2, -8, "army", seed=8)
    stage.camera((-1.4, -0.4, 1.65), (0.6, 9, 2.0), 30)
    return 0.1


def _flag():
    from ..shading import flag_cloth

    return flag_cloth()


def broken_promise():
    """A printed promise, laminated on the door of a street that is still dark."""
    stage.sky(props.NIGHT, 0.6)
    shapes.ground(wet_paving("#4A4744", 0.4, 0.45), 200)
    _pavement(3.6, 3.4)
    shapes.slab(solid("#4E7F8C", 0.95, grime=0.5, bump=0.5), 14, 0.4, 5, 0, 5.4)
    frame, door = solid("#D8CFBA", 0.8, grime=0.2), solid("#7A3A24", 0.6, grime=0.3, bump=0.3)
    shapes.slab(frame, 2.5, 0.16, 3.1, 0.4, 5.16)
    for side in (-1, 1):
        shapes.slab(door, 1.05, 0.1, 2.85, 0.4 + side * 0.54, 5.06, 0.14)
        for z in (0.35, 2.05):
            shapes.slab(solid("#5E2A1A", 0.6), 0.72, 0.03, 0.75, 0.4 + side * 0.54, 5.0, z)
    shapes.slab(frame, 3.4, 0.1, 0.6, 0.4, 5.14, 3.35)
    shapes.slab(solid("#23395B", 0.6), 2.9, 0.03, 0.24, 0.4, 5.07, 3.53)
    sheet = shapes.box(solid("#F6F1E2", 0.15, coat=0.9), (0.62, 0.012, 0.84), (0.0, 4.96, 1.5), (0, -3, 0))
    ink = solid("#1A1A22", 0.7)
    shapes.box(solid("#C8372C", 0.5), (0.46, 0.01, 0.09), (-0.01, 4.95, 1.82), (0, -3, 0))
    for i in range(6):
        shapes.box(ink, (0.44 - 0.09 * (i % 3), 0.01, 0.022), (-0.02, 4.95, 1.66 - i * 0.075), (0, -3, 0))
    for px in (-0.29, 0.29):
        for pz in (-0.4, 0.4):
            shapes.box(solid("#C9A24A", 0.4), (0.09, 0.012, 0.05), (px, 4.945, 1.5 + pz), (0, 45 * px * pz * 10, 0))
    assert sheet
    stage.light("SPOT", (-0.5, 1.2, 1.5), "#FFF1D0", 330, (0.1, 5, 1.5), 0.06, 30, 0.6)
    props.person(-1.35, 3.5, 200, "phone", 6)
    props.person(2.3, 3.3, 170, "stand", 17)
    iron = solid("#2A2E30", 0.5, 0.6)
    shapes.tube(iron, [(3.9, 4.4, 0), (3.9, 4.4, 4.0), (3.5, 4.1, 4.3), (3.0, 3.9, 4.3)], 0.05)
    shapes.lathe(solid("#4A4E50", 0.4), [(0.22, 0), (0.1, 0.16), (0.03, 0.2)], (3.0, 3.9, 4.12), 20)
    stage.light("AREA", (-5, -2, 5), "#5F86C8", 480, (0, 5, 1), 3, visible=False)
    stage.camera((0.25, 0.2, 1.6), (0.35, 5, 1.72), 27)
    return 0.7


def drone_sale():
    """A delegation in dark glasses inspects a drone and asks the price."""
    stage.sky(props.DAY, 0.8, clouds=0.5, cloud_colour="#FFFFFF", sun_side=-30)
    props.sun("#FFE8C4", 4.2, (-0.6, 0.8, -0.65))
    shapes.ground(solid("#8E8C86", 0.85, grime=0.3, bump=0.2), 400)
    hangar, dark = solid("#A9B2B6", 0.5, 0.5, grime=0.3), solid("#22282C", 0.9)
    profile = [(math.cos(a) * 8, math.sin(a) * 6.5) for a in (math.pi * i / 24 for i in range(25))]
    shapes.run(hangar, profile, (-3, 17, 0), (-3, 34, 0))
    shapes.panel(dark, [(x * 0.94, y * 0.94) for x, y in profile], 16.95, (-3, 0, 0))
    props.map_model("drone", (0.9, 8.6, 1.0), 6.2, 32)
    for x, y in ((0.0, 8.0), (1.9, 8.2), (0.9, 10.2)):
        shapes.slab(solid("#3B3E42", 0.6), 0.09, 0.09, 1.2, x, y)
    props.map_model("drone", (-4.6, 16.4, 0.9), 5.6, 20)
    suit = [solid(tone, 0.7) for tone in ("#23262E", "#2E2A2A", "#1E2A3A")]
    for i, (x, y, turn) in enumerate(((-2.6, 6.8, -85), (-3.2, 7.9, -75), (-1.8, 6.0, -120))):
        guest = props.person(x, y, turn, "stand", i * 6 + 1)
        guest.data.materials[0] = guest.data.materials[1] = suit[i]
        a, size = math.radians(turn), guest.scale.z
        shapes.box(solid("#050608", 0.1), (0.17, 0.05, 0.045), (x + math.sin(a) * 0.09, y - math.cos(a) * 0.09, 1.63 * size), (0, 0, turn))
    props.person(3.9, 6.7, 70, "wave", 9)
    props.flagpole(_flag(), 6.6, 13, 6.5, 2.5, 0, 8, 0.15)
    stage.camera((-0.4, -0.2, 1.7), (0.4, 9, 1.7), 29)
    return 0.05


def _bank(side, edge=4.2):
    return [(side * edge, -4, -1.6), (side * edge, 60, -1.6), (side * (edge + 1.6), 60, 0.0), (side * (edge + 1.6), -4, 0.0), (side * 60, 60, 0.0), (side * 60, -4, 0.0)]


def blocked_stream():
    """Fridges, branches and half a car block the stream behind the houses."""
    stage.sky([(0.45, "#4A4844"), (0.5, "#B9B4AA"), (0.6, "#8A9098"), (1.0, "#5A646E")], 0.95, clouds=0.9, cloud_colour="#5E666E")
    props.sun("#FFF0DC", 1.2, (0.5, 0.8, -0.7), 12)
    soil = props.earth("#5E4C34", "#66703C", 0.35, 0.9)
    for side in (-1, 1):
        shapes.place(shapes.mesh_from(_bank(side), [(0, 1, 2, 3), (3, 2, 4, 5)]), soil)
    shapes.slab(solid("#5A4A34", 0.06, bump=0.35, scale=0.6), 9, 70, 0.1, 0, 30, -1.1)
    props.group(lambda: _car(0, 0, "#5E7F8C"), (-0.4, 8.9, -1.35), 9)
    rng = random.Random(3)
    white, rust = solid("#D8D8D0", 0.4, grime=0.5), solid("#8A4A2C", 0.9, grime=0.5)
    for x, y, z, tilt in ((-2.7, 7.9, -1.0, 24), (1.9, 7.6, -1.1, -34), (2.9, 8.7, -0.9, 62)):
        shapes.box(white, (0.75, 0.7, 1.65), (x, y, z + 0.6), (10, tilt, 14), 0.05)
        shapes.box(solid("#8E9290", 0.4), (0.7, 0.03, 0.03), (x, y - 0.37, z + 0.8), (10, tilt, 14))
    bark = solid("#4A3626", 0.95, bump=0.7)
    for _ in range(46):
        x, y = rng.uniform(-3.7, 3.7), rng.uniform(6.8, 9.2)
        a, size = rng.uniform(-0.6, 0.6), rng.uniform(0.7, 2.0)
        shapes.tube(bark, [(x, y, -1.0), (x + math.cos(a) * size, y - 0.3, -0.9 + rng.uniform(0, 0.9))], rng.uniform(0.02, 0.08), 7, 0.4)
    for _ in range(16):
        shapes.lathe(solid(rng.choice(("#3E78B5", "#D8D2C2", "#C8372C", "#22252A")), 0.7), [(0.01, 0), (0.22, 0.08), (0.18, 0.3), (0.01, 0.38)], (rng.uniform(-3.6, 3.6), rng.uniform(6.3, 7.6), -1.05), 10, 50)
    for i in range(3):
        shapes.lathe(solid("#121315", 0.9), [(0.2, 0), (0.34, 0.03), (0.34, 0.2), (0.2, 0.22)], (-1.6 + i * 1.6, 6.6 - 0.2 * i, -1.0), 24, rotation=(28 * i, 18, 0))
    props.group(lambda: _digger(rust), (7.3, 11.0, 0), 28)
    _houses(-30, 26, ROW[:3])
    _houses(8, 26, ROW[2:5])
    props.standing([(-6.4, 7.4, 60), (-7.2, 8.4, 70), (-6.6, 9.4, 80)], ("stand", "phone", "wave"))
    stage.camera((-0.9, -1.2, 1.5), (0.4, 9, -0.1), 27)
    return 0.35


def _digger(rust):
    """A bulldozer whose blade looks at -X."""
    yellow, dark = solid("#E8A21E", 0.5, grime=0.4), solid("#1A1B1C", 0.8)
    for side in (-0.85, 0.85):
        shapes.slab(dark, 2.9, 0.5, 0.75, 0, side, 0, bevel=0.25)
    shapes.slab(yellow, 2.5, 1.2, 0.9, -0.1, 0, 0.6, bevel=0.06)
    shapes.slab(yellow, 0.12, 1.3, 1.3, 0.1, 0, 1.4)
    for px in (0.1, 1.2):
        for side in (-0.55, 0.55):
            shapes.slab(yellow, 0.09, 0.09, 1.3, px, side, 1.4)
    shapes.slab(yellow, 1.5, 1.4, 0.1, 0.65, 0, 2.7)
    shapes.slab(solid("#1C2A30", 0.1), 1.0, 1.0, 0.9, 0.65, 0, 1.6)
    shapes.box(rust, (0.12, 2.6, 1.0), (-1.95, 0, 0.5), (0, 12, 0))
    for side in (-0.9, 0.9):
        shapes.tube(yellow, [(0.2, side, 0.55), (-1.9, side, 0.4)], 0.08, 8)


def flooded_street():
    """The water came in where they had warned; people wait on the roofs."""
    stage.sky([(0.45, "#3A4248"), (0.5, "#8E9AA2"), (0.62, "#5E6A74"), (1.0, "#36424E")], 0.9, clouds=1.0, cloud_colour="#3E4850")
    shapes.ground(solid("#6E5A40", 0.05, bump=0.6, scale=0.35), 300, 0.85)
    _houses(-22, 14, tuple((w, c, h * 0.62) for w, c, h in ROW))
    for i, (x, y, z, turn, pose) in enumerate(((-7.0, 15.6, 3.8, 10, "wave"), (-5.9, 15.4, 3.8, 0, "phone"), (-4.7, 15.7, 3.8, -5, "cheer"), (1.2, 15.6, 3.7, 5, "phone"), (2.2, 15.4, 3.7, 0, "cheer"), (9.0, 15.6, 3.6, -8, "wave"))):
        props.person(x, y, turn, pose, i * 7 + 3, z=z)
    _car(4.6, 9.4, "#8E8E86")
    for x in (-6.6, 7.6):
        shapes.slab(solid("#4A3626", 0.9), 0.16, 0.16, 7, x, 10.5)
        shapes.slab(solid("#4A3626", 0.9), 1.5, 0.1, 0.1, x, 10.5, 6.3)
    shapes.tube(solid("#121416", 0.8), [(-6.6, 10.5, 6.4), (0, 10.5, 5.7), (7.6, 10.5, 6.4)], 0.02, 5)
    boat = solid("#D8602A", 0.4, coat=0.4)
    shapes.tube(boat, [(-3.9, 7.2, 0.98), (-0.4, 7.4, 0.98), (0.3, 7.95, 1.02), (-0.4, 8.5, 0.98), (-3.9, 8.6, 0.98), (-3.9, 7.2, 0.98)], 0.26, 14)
    shapes.slab(solid("#3A3A3A", 0.8), 3.4, 1.1, 0.06, -2.1, 7.9, 0.88)
    for i, x in enumerate((-3.1, -1.4)):
        props.officer(x, 7.9, -60 + 30 * i, "worker", armed=False, seed=i + 4, pose=("stand", "wave")[i], z=0.9)
    rng = random.Random(5)
    for _ in range(14):
        props.carton(rng.uniform(-6, 7), rng.uniform(4, 9), 0.72, (0.5, 0.4, 0.35), rng.uniform(0, 90))
    rain = solid("#C9DCE8", 0.2)
    for _ in range(260):
        x, y, z = rng.uniform(-8, 8), rng.uniform(1.5, 12), rng.uniform(0.9, 7)
        shapes.tube(rain, [(x, y, z), (x - 0.05, y, z - 0.42)], 0.005, 3)
    stage.light("AREA", (-4, 0, 9), "#C9DCF0", 900, (0, 12, 1), 6, visible=False)
    stage.camera((-0.6, -0.6, 2.4), (0.0, 12, 2.7), 27)
    return 0.45


def night_shift():
    """An open factory gate at night and a machine that waits for hands."""
    stage.sky(props.NIGHT, 0.8, clouds=0.4, cloud_colour="#2A3A5C")
    shapes.ground(wet_paving("#4A4744", 0.4, 0.45), 200)
    brick = solid("#7E4232", 0.95, grime=0.5, bump=0.5)
    shapes.pierced_wall(brick, 22, 7, shapes.arch_outline(6.4, 4.4, False), 0, 0.5, (0, 9, 0))
    for i in range(6):
        x = (-9.4, -7.2, -5.0, 5.0, 7.2, 9.4)[i]
        shapes.slab(glow("#FFC46E", 2.6), 1.3, 0.05, 1.5, x, 8.7, 4.4)
        for k in (-0.33, 0.33):
            shapes.slab(solid("#2A2420", 0.7), 0.06, 0.07, 1.5, x + k, 8.67, 4.4)
    shapes.slab(solid("#6E6A64", 0.5, grime=0.4), 9, 9, 0.1, 0, 13.6, -0.05)
    shapes.slab(solid("#8C8578", 0.9, grime=0.4), 9, 0.3, 6, 0, 18)
    for side in (-1, 1):
        shapes.slab(solid("#8C8578", 0.9, grime=0.4), 0.3, 9, 6, side * 4.5, 13.6)
        shapes.slab(solid("#3E5A54", 0.6, 0.4, grime=0.5), 0.12, 3.1, 4.3, side * 3.3, 7.3)
    green, steel = solid("#2F6E52", 0.45, 0.2, grime=0.3), solid("#B5BABE", 0.3, 0.9)
    shapes.slab(green, 3.0, 1.6, 1.1, 0.6, 14.5, bevel=0.06)
    shapes.slab(green, 0.9, 1.4, 3.1, 1.6, 14.7, 0, bevel=0.06)
    shapes.slab(green, 2.7, 1.2, 0.7, 0.7, 14.6, 2.7, bevel=0.06)
    shapes.lathe(steel, [(0.24, 0), (0.24, 1.0)], (-0.1, 14.4, 1.7), 24)
    shapes.lathe(steel, [(0.001, 0), (0.75, 0), (0.75, 0.18), (0.001, 0.18)], (2.35, 13.95, 1.9), 34, rotation=(90, 0, 0))
    shapes.lathe(glow("#FF3A22", 30), [(0.001, 0), (0.07, 0.03), (0.001, 0.09)], (1.6, 13.98, 2.4), 14, 80)
    for x in (-2, 2):
        shapes.slab(glow("#FFE7BC", 16), 1.8, 0.2, 0.07, x, 12.5, 5.2)
        stage.light("AREA", (x, 12.5, 5.1), "#FFD79A", 520, (x * 0.4, 12, 0), 1.6, visible=False)
    boss = props.person(-1.1, 7.2, -65, "phone", 5)
    boss.data.materials[0] = solid("#C9CDD2", 0.8)
    props.person(0.5, 6.7, 120, "stand", 8)
    for i, (x, y) in enumerate(((-2.6, 13.4), (3.1, 12.6))):
        props.officer(x, y, 160 + i * 40, "worker", armed=False, seed=i + 5)
    hanging_lamp(-5.4, 6.0, 5.0)
    stage.camera((-1.5, -1.6, 1.65), (0.1, 9, 2.4), 28)
    return 0.5


def ruling():
    """Eleven lines, one stamp and a gavel over the map of the disputed land."""
    stage.sky([(0.0, "#0E0C0A"), (1.0, "#3A3026")], 0.5)
    shapes.box(desk.wood("#2A1710", "#6B3F26"), (2.8, 1.7, 0.06), (0, 0.1, -0.03), bevel=0.01)
    shapes.box(solid("#E2D3A8", 0.9, grime=0.15, scale=8), (0.95, 0.62, 0.002), (-0.16, 0.14, 0.001), (0, 0, 7))
    fields = ("#A9B86E", "#C9B25E", "#8CA85E", "#BFA24E", "#9CB87A")
    root = props.group(lambda: _plots(fields), (-0.16, 0.14, 0.003), 7)
    assert root
    desk.paper(0.24, -0.02, 0.006, -8, 11, 0.23, 0.32)
    seal = solid("#23395B", 0.7)
    shapes.lathe(seal, [(0.022, 0), (0.026, 0), (0.026, 0.0008), (0.022, 0.0008)], (0.28, -0.12, 0.0085), 30, caps=False)
    wood, brass = solid("#5E2E18", 0.35, coat=0.6), solid("#C9A24A", 0.25, 0.95)
    shapes.lathe(wood, [(0.001, 0), (0.085, 0), (0.09, 0.012), (0.08, 0.026), (0.001, 0.028)], (-0.33, -0.14, 0.002), 34, 50)
    shapes.lathe(wood, [(0.001, -0.075), (0.04, -0.075), (0.045, -0.055), (0.036, -0.03), (0.036, 0.03), (0.045, 0.055), (0.04, 0.075), (0.001, 0.075)], (-0.33, -0.14, 0.072), 30, 40, (90, 0, 58))
    for side in (-0.03, 0.03):
        a = math.radians(58)
        shapes.lathe(brass, [(0.0375, -0.003), (0.0375, 0.003)], (-0.33 + math.sin(a) * side, -0.14 - math.cos(a) * side, 0.072), 30, caps=False, rotation=(90, 0, 58))
    shapes.tube(wood, [(-0.33, -0.14, 0.075), (-0.08, 0.02, 0.05)], 0.011, 12, 1.3)
    desk.mate(0.52, 0.22, 0, 30)
    desk.pile(-0.62, 0.36, 0, 4, 12, 5)
    stage.light("AREA", (-1.2, 0.8, 1.2), "#FFD6A0", 34, (0, 0, 0), 0.6, visible=False)
    stage.light("AREA", (1.5, 0.2, 1.1), "#8FB0E8", 12, (0, 0, 0), 0.8, visible=False)
    stage.camera((0.02, -0.72, 0.6), (-0.02, 0.05, 0.0), 34)
    return 0.3


def _plots(tones):
    rng = random.Random(4)
    x = -0.4
    while x < 0.38:
        width = rng.uniform(0.1, 0.19)
        y = -0.25
        while y < 0.2:
            tall = rng.uniform(0.09, 0.17)
            shapes.box(solid(rng.choice(tones), 0.9), (width - 0.008, tall - 0.008, 0.001), (x + width / 2, y + tall / 2, 0))
            y += tall
        x += width
    shapes.tube(solid("#4E8FB8", 0.6), [(-0.45, 0.1, 0.001), (-0.2, 0.03, 0.001), (0.05, 0.1, 0.001), (0.42, -0.06, 0.001)], 0.006, 6)
    shapes.tube(solid("#C8372C", 0.6), [(-0.1, -0.28, 0.002), (-0.06, 0.0, 0.002), (0.08, 0.28, 0.002)], 0.0035, 6)


SCENES = {
    "photo_queue": photo_queue,
    "lost_truck": lost_truck,
    "drying_boots": drying_boots,
    "split_meeting": split_meeting,
    "barracks_gate": barracks_gate,
    "broken_promise": broken_promise,
    "drone_sale": drone_sale,
    "blocked_stream": blocked_stream,
    "flooded_street": flooded_street,
    "night_shift": night_shift,
    "ruling": ruling,
}
