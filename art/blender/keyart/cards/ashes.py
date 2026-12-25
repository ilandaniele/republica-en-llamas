"""After the bomb: ash, ruins, frost in January, soup and the first shadow in years."""

import math
import random

from .. import buildings, city, shapes, stage, wheels
from ..scenes.barrio import jacaranda
from ..shading import glow, solid, wet_paving
from . import folk, props
from .danger import PALE_ROW
from .sirens import GREY_SEA
from .streets import houses, pavement
from .vivid import choppy_water, rescue_boat

ASH = [(0.45, "#2E2A28"), (0.5, "#B49A80"), (0.55, "#8E8078"), (0.7, "#5E5856"), (1.0, "#3A3838")]
WINTER = [(0.45, "#4A4E52"), (0.5, "#C8CCC8"), (0.56, "#9CA6AA"), (0.72, "#74808A"), (1.0, "#525E6A")]


def _flakes(count, near=1.2, far=14.0, seed=1, colour="#D8D2CA", size=0.03):
    """Ash or snow hanging in the air, never right in front of the lens."""
    rng = random.Random(seed)
    flake = solid(colour, 0.95)
    for _ in range(count):
        y = rng.uniform(near, far)
        spread = 1.2 + y * 0.6
        spot = (rng.uniform(-spread, spread), y, rng.uniform(0.2, 1.2 + y * 0.42))
        big = size * rng.uniform(0.6, 1.4) * (0.5 + y * 0.12)
        shapes.box(flake, (big, big * 0.3, big), spot, (rng.uniform(0, 90), 0, rng.uniform(0, 90))).pass_index = 1


def _broken_block(x, y, width, height, seed, tone):
    """What is left of a building: walls with holes that end in teeth."""
    rng = random.Random(seed)
    stone, dark = solid(tone, 0.95, grime=0.7, bump=0.6), solid("#1C1816", 0.95)
    columns = max(3, round(width / 1.3))
    for i in range(columns):
        tall = height * rng.uniform(0.25, 1.0)
        spot = x - width / 2 + (i + 0.5) * width / columns
        shapes.slab(stone, width / columns + 0.02, 1.0, tall, spot, y)
        for floor in range(int(tall // 2.6)):
            shapes.slab(dark, width / columns * 0.5, 0.1, 1.3, spot, y - 0.5, 0.7 + floor * 2.6)
    for _ in range(14):
        size = rng.uniform(0.3, 1.3)
        spot = (x + rng.uniform(-0.7, 0.7) * width, y - rng.uniform(0.6, 3.0), size * 0.2)
        shapes.box(stone, (size, size * 0.8, size * 0.6), spot, (rng.uniform(-30, 30), rng.uniform(-30, 30), rng.uniform(0, 90)), 0.03)


def erased_city():
    """Nobody can recognise a street."""
    stage.sky(ASH, 0.7, clouds=0.8, cloud_colour="#6A605A", sun_side=12, sun_glow="#FFB070")
    props.sun("#FFB888", 1.6, (-0.2, -0.9, -0.3))
    shapes.ground(props.earth("#4A423C", "#7A6E62", 0.3, 0.9), 600)
    rng = random.Random(7)
    for i in range(46):
        y = rng.uniform(30, 120)
        x = rng.uniform(-0.75, 0.75) * y
        _broken_block(x, y, rng.uniform(5, 12), rng.uniform(3, 15) * (0.6 + y / 160), i, rng.choice(("#8A7E72", "#6E655E", "#9A8C7C", "#5E5854")))
    for x, y, turn in ((-6.6, 12.5, 12), (-1.8, 14.5, -4), (3.4, 14.0, 4)):
        props.group(lambda: props.tent("#E8E4D8", 4.0, 5.0, 2.6, "#FFD9A0"), (x, y, 0), turn)
        shapes.box(solid("#C8342A", 0.7), (0.9, 0.05, 0.26), (x + 1.3, y - 0.3, 2.9))
        shapes.box(solid("#C8342A", 0.7), (0.26, 0.05, 0.9), (x + 1.3, y - 0.3, 2.9))
    props.group(lambda: wheels.lorry("#F0EEE6", "#E4E2DA", lights=3.0), (7.6, 13.6, 0), -34)
    props.group(lambda: wheels.lorry("#6B7848"), (-11.6, 16.0, 0), 40)
    folk.officer(-1.9, 5.2, 172, "army", False, 5, "hips", mood="worried")
    folk.put(0.15, 4.2, 176, folk.neighbour(34, **folk.SUIT, hair="short", hair_colour="#C9C4BA", old=True, beard=False, mood="worried"), "mourn")
    folk.person(1.5, 5.4, 190, "crossed", 9, mood="worried", top="coat", colour="#F2F2EC")
    for i, (x, y, turn) in enumerate(((-4.4, 9.0, 60), (2.9, 9.4, -40), (0.7, 11.0, 20), (5.0, 10.2, 160))):
        folk.person(x, y, turn, ("walk", "carry", "walk", "kneel")[i], 20 + i, mood="worried", **folk.RESCUE, gear=("rescue_helmet",))
    _flakes(90, seed=3)
    stage.camera((0.0, -1.0, 2.6), (0.0, 16, 2.9), 28)
    return 1.25


def ash_rain():
    """A grey powder that does not wet. The dogs stay in."""
    stage.sky(ASH, 0.75, clouds=0.9, cloud_colour="#8A7E78")
    shapes.ground(props.earth("#8C8680", "#A8A29A", 0.7, 0.4), 200)
    shapes.slab(solid("#B8B2AA", 0.95, bump=0.3), 80, 5, 0.14, 0, 6.6)
    houses(-22, 9.0, tuple((width, tone, tall) for (width, _, tall), tone in zip(PALE_ROW, ("#9C968C", "#8A9294", "#A8A294", "#868E88", "#ACA69A", "#868C94"))))
    for x in (-5.9, 5.9):
        props.group(lambda: wheels.sedan("#A8A29A"), (x, 5.4, 0), 88)
        shapes.box(solid("#C4BEB6", 0.95, bump=0.4), (3.2, 1.4, 0.16), (x, 5.4, 0.98), bevel=0.07)
    folk.person(-0.75, 3.5, 20, "hold", 3, mood="scared", top="jacket", colour="#D9A02E", gear=("scarf",), hands={-1: (0.05, -0.27, 1.25), 1: (0.12, -0.3, 1.34)})
    red = solid("#C83A2C", 0.6)
    umbrella = [(0.001, 0.42), (0.35, 0.36), (0.66, 0.2), (0.86, -0.02), (0.84, -0.03), (0.64, 0.16), (0.34, 0.32), (0.001, 0.38)]
    shapes.lathe(red, umbrella, (-0.62, 3.2, 1.95), 10, 20)
    shapes.tube(solid("#2A2420", 0.5), [(-0.62, 3.2, 1.2), (-0.62, 3.2, 2.4)], 0.016, 8)
    folk.put(0.25, 3.4, 4, folk.child(1, mood="worried", colour="#74ACDF", gear=("scarf",)), "stand")
    folk.person(2.4, 5.4, -24, "gaze", 6, z=0.14, mood="scared", colour="#8A5A9C")
    folk.person(-3.0, 6.0, 26, "phone", 9, z=0.14, mood="worried")
    props.dog(1.75, 6.9, 0.14, -30)
    for i in range(5):
        shapes.slab(solid("#6E6862", 0.95), 0.2, 0.1, 0.012, 0.9 + (i % 2) * 0.22, 2.7 + i * 0.5, 0.004)
    _flakes(330, 1.6, 13, 5)
    stage.light("AREA", (0, -1, 4.4), "#FFE0C0", 230, (0, 4, 1.2), 3, visible=False)
    stage.camera((0.0, -1.6, 1.6), (0.1, 6, 2.0), 28)
    return 0.6


def geiger_ward():
    """The nurse passes the counter over the clothes and the noise goes up."""
    stage.sky([(0.0, "#0C1418"), (1.0, "#2A3C44")], 0.5)
    shapes.slab(solid("#9CB0AC", 0.35, grime=0.2), 14, 18, 0.1, 0, 6, -0.1)
    tile = solid("#DCE6E0", 0.4, grime=0.15)
    shapes.slab(tile, 14, 0.3, 4.6, 0, 12)
    for side in (-1, 1):
        shapes.slab(tile, 0.3, 18, 4.6, side * 5.8, 6)
    shapes.slab(solid("#5E9A94", 0.5), 14, 0.34, 1.2, 0, 11.98)
    shapes.slab(solid("#EEF2EE", 0.9), 14, 18, 0.1, 0, 6, 4.6)
    curtain = solid("#8FC0C4", 0.9, bump=0.2)
    for x in (-3.7, 3.7):
        for i in range(12):
            shapes.lathe(curtain, [(0.13, 0), (0.12, 2.7)], (x + (1 if x < 0 else -1) * 0.0, 4.6 + i * 0.24, 0.5), 10)
    steel, sheet = solid("#C9CFD2", 0.3, 0.7), solid("#F4F4EE", 0.9, bump=0.2)
    for bed, (x, y, turn) in enumerate(((0.35, 4.5, 90), (-2.4, 9.6, 0), (0.2, 9.8, 0), (2.8, 9.6, 0))):
        def build():
            shapes.box(sheet, (1.0, 2.1, 0.2), (0, 0, 0.66), bevel=0.07)
            shapes.box(sheet, (0.7, 0.4, 0.14), (0, 0.8, 0.82), bevel=0.06)
            for px in (-0.48, 0.48):
                for py in (-1.05, 1.05):
                    shapes.tube(steel, [(px, py, 0), (px, py, 1.0)], 0.025, 8)
            for py in (-1.05, 1.05):
                shapes.tube(steel, [(-0.48, py, 1.0), (0.48, py, 1.0)], 0.025, 8)
            if bed:
                shapes.box(solid("#7FB0C8", 0.95, bump=0.3), (0.9, 1.3, 0.24), (0, -0.25, 0.82), bevel=0.1)
        props.group(build, (x, y, 0), turn)
    patient = dict(hair="bald", hair_colour="#C9B8A8", colour="#BCD4DC", top="tee", trousers="#BCD4DC", beard=False, glasses=False, old=False)
    folk.person(0.35, 4.2, 6, "seat", 8, z=0.3, mood="worried", **patient)
    folk.person(-1.15, 3.7, 58, "stretch", 1, mood="worried", top="coat", colour="#F6F6F2", gear=("stethoscope",), hair="bun")
    shapes.box(solid("#E8B52E", 0.45), (0.17, 0.3, 0.17), (-0.36, 3.36, 1.12), (0, 0, 58), 0.03)
    shapes.box(glow("#FF5A3A", 5), (0.03, 0.18, 0.1), (-0.32, 3.26, 1.2), (0, 0, 58))
    shapes.tube(solid("#22262A", 0.5), [(-0.3, 3.4, 1.1), (-0.1, 3.5, 0.9), (0.12, 3.7, 1.15)], 0.022, 8)
    folk.person(1.8, 4.5, -44, "crossed", 5, mood="worried", top="coat", colour="#F6F6F2", glasses=True)
    shapes.tube(steel, [(1.15, 5.2, 0), (1.15, 5.2, 2.2), (0.95, 5.2, 2.2)], 0.022, 8)
    shapes.box(solid("#D8ECF0", 0.15), (0.2, 0.08, 0.32), (0.95, 5.2, 1.98), bevel=0.04)
    for x in (-2, 2):
        shapes.slab(glow("#F0FAFF", 4), 1.0, 2.6, 0.06, x, 6, 4.5)
        stage.light("AREA", (x, 6, 4.3), "#E8F6FF", 300, (x, 5, 0), 2.4, visible=False)
    stage.light("AREA", (0, -1, 3.4), "#FFE8D0", 160, (0, 4, 1.2), 2.4, visible=False)
    stage.camera((0.0, -0.9, 1.6), (0.1, 6, 1.4), 30)
    return 0.2


def bunker_seller():
    """A bed, an air filter and tins for six months. Three places left, since last week."""
    stage.sky(props.DUSK, 0.65, clouds=0.6, cloud_colour="#D0908A", sun_side=-30)
    props.sun("#FFCAA0", 1.8, (-0.7, 0.7, -0.45))
    shapes.ground(props.earth("#6E7A44", "#8E8E50", 0.4), 200)
    houses(-22, 15, PALE_ROW)
    jacaranda(-6.2, 9.6, 6.0)
    concrete, steel = solid("#A8A49A", 0.9, grime=0.4, bump=0.4), solid("#5A6A58", 0.5, 0.4, grime=0.3)
    for x, y, w, d in ((0.9, 6.0, 0.35, 2.6), (3.3, 6.0, 0.35, 2.6), (2.1, 7.15, 2.7, 0.35), (2.1, 4.85, 2.7, 0.3)):
        shapes.slab(concrete, w, d, 0.55, x, y)
    shapes.slab(solid("#14100C", 0.95), 2.1, 2.0, 0.02, 2.1, 6.0, 0.02)
    shapes.slab(glow("#FFC46A", 2.6), 1.9, 1.8, 0.02, 2.1, 6.0, 0.05)
    props.lamp((2.1, 6.0, 0.6), "#FFB45A", 200, 0.4)
    for i in range(3):
        shapes.tube(steel, [(1.75, 5.2 + 0.01 * i, 0.25 + i * 0.28), (2.45, 5.2 + 0.01 * i, 0.25 + i * 0.28)], 0.03, 8)
    for side in (-1, 1):
        shapes.tube(steel, [(2.1 + side * 0.35, 5.2, 0), (2.1 + side * 0.35, 5.2, 1.15)], 0.035, 8)
    shapes.box(steel, (2.3, 0.14, 2.3), (2.1, 7.6, 1.45), (-18, 0, 0), 0.05)
    ring = [(2.1 + math.cos(a) * 0.36, 7.38, 1.4 + math.sin(a) * 0.36) for a in (i * math.tau / 24 for i in range(25))]
    shapes.tube(solid("#C8B23A", 0.4, 0.4), ring, 0.035, 8)
    rng = random.Random(3)
    for level in range(4):
        for i in range(6 - level):
            tone = rng.choice(("#C83A2C", "#D9A02E", "#3E6EA8", "#4E8A5E"))
            spot = (-3.6 + i * 0.27 + level * 0.135, 5.2, level * 0.3)
            shapes.lathe(solid("#C9CDD2", 0.3, 0.8), [(0.001, 0), (0.12, 0), (0.12, 0.29), (0.001, 0.29)], spot, 18)
            shapes.lathe(solid(tone, 0.6), [(0.122, 0.04), (0.124, 0.05), (0.124, 0.24), (0.122, 0.25)], spot, 18, caps=False)
    folk.put(-0.35, 3.7, 4, folk.neighbour(35, **{**folk.SUIT, "colour": "#8A5A2E", "trousers": "#6E4826"}, mood="glad", hair="short", beard=False, old=False, gear=("tie",)), "surrender", hands={-1: (-0.55, -0.45, 1.3), 1: (0.5, -0.5, 1.4)})
    shapes.box(solid("#F6F2E4", 0.8), (0.24, 0.012, 0.32), (0.13, 3.14, 1.5), (0, 0, 10))
    shapes.box(solid("#C83A2C", 0.7), (0.2, 0.014, 0.07), (0.128, 3.135, 1.58), (0, 0, 10))
    folk.person(-2.0, 4.6, 40, "hold", 1, mood="worried", gear=("folder",))
    folk.person(1.55, 3.7, -48, "crossed", 5, mood="worried", colour="#4E8A5E")
    folk.put(-2.7, 4.1, 44, folk.child(0, mood="worried", colour="#74ACDF"), "stand")
    stage.light("AREA", (0, -1, 4.2), "#FFE0C0", 200, (0, 4, 1.2), 2.4, visible=False)
    stage.camera((0.0, -1.3, 1.65), (0.1, 6, 1.45), 29)
    return 0.4


def empty_shelves():
    """Candles, salt and cat food: what there was."""
    stage.sky(props.DAY, 0.4)
    shapes.slab(solid("#D8D6CC", 0.25, grime=0.25), 16, 30, 0.1, 0, 11, -0.1)
    shapes.slab(solid("#E8E8E0", 0.9), 16, 30, 0.1, 0, 11, 4.4)
    shapes.slab(solid("#C8C4B8", 0.9), 16, 0.3, 4.6, 0, 22)
    shapes.slab(solid("#C83A2C", 0.6), 16, 0.1, 0.9, 0, 21.8, 3.2)
    metal, back = solid("#E4E6E2", 0.4, 0.3, grime=0.15), solid("#B8BCB8", 0.6)
    rng = random.Random(6)
    for side in (-1, 1):
        shapes.slab(back, 0.1, 17, 2.7, side * 3.35, 11.5)
        for level in range(5):
            shapes.slab(metal, 0.72, 17, 0.05, side * 2.95, 11.5, 0.22 + level * 0.52)
            shapes.slab(solid("#E8C23A", 0.6), 0.02, 17, 0.08, side * 2.58, 11.5, 0.2 + level * 0.52)
            for _ in range(3):
                if rng.random() < 0.55:
                    tone = rng.choice(("#C83A2C", "#3E6EA8", "#D9A02E", "#4E8A5E"))
                    shapes.box(solid(tone, 0.6), (0.18, 0.14, 0.26), (side * 2.85, rng.uniform(3.6, 18), 0.4 + level * 0.52), (0, 0, rng.uniform(-30, 30)), 0.01)
    for _ in range(16):
        props.carton(rng.uniform(-2.2, 2.2), rng.uniform(5.5, 15), 0, (0.4, 0.3, 0.06), rng.uniform(0, 180))
    for i in range(5):
        shapes.slab(glow("#F4FAFF", 5 if i != 2 else 0.6), 0.4, 2.0, 0.06, 0, 3 + i * 3.8, 4.32)
        stage.light("AREA", (0, 3 + i * 3.8, 4.2), "#EEF6FF", 190 if i != 2 else 20, (0, 3 + i * 3.8, 0), 1.6, visible=False)

    def trolley():
        wire = solid("#B8C0C4", 0.3, 0.8)
        for z in (0.55, 0.7, 0.85, 1.0):
            w = 0.24 + (z - 0.55) * 0.14
            shapes.tube(wire, [(-w, -0.4, z), (w, -0.4, z), (w, 0.4, z), (-w, 0.4, z), (-w, -0.4, z)], 0.012, 5)
        for i in range(9):
            shapes.tube(wire, [(-0.24 + i * 0.06, -0.4, 0.55), (-0.3 + i * 0.075, -0.4, 1.0)], 0.007, 4)
        shapes.slab(wire, 0.48, 0.8, 0.02, 0, 0, 0.54)
        shapes.tube(solid("#C83A2C", 0.5), [(-0.3, 0.52, 1.05), (0.3, 0.52, 1.05)], 0.025, 8)
        for sx in (-0.2, 0.2):
            for sy in (-0.35, 0.35):
                props.wheel(sx, sy, 0.07, 0.07, width=0.04)
                shapes.tube(wire, [(sx, sy, 0.1), (sx, sy, 0.55)], 0.012, 5)
        for i in range(5):
            shapes.lathe(solid("#F6E8C8", 0.6), [(0.03, 0), (0.03, 0.34)], (-0.16 + i * 0.07, 0.1, 0.57), 10)
        shapes.box(solid("#4E8A5E", 0.6), (0.3, 0.26, 0.24), (0.03, -0.18, 0.7), (0, 0, 12), 0.03)

    props.group(trolley, (-0.75, 3.9, 0), 16)
    folk.person(-0.95, 4.75, 14, "hold", 1, mood="worried", colour="#D9A02E", hands={-1: (-0.24, -0.42, 1.06), 1: (0.24, -0.42, 1.06)})
    folk.person(1.1, 3.9, -26, "carry", 5, mood="worried", gear=("box",), colour="#3E70AE")
    folk.put(0.2, 4.6, 10, folk.child(2, mood="worried", colour="#B8443A"), "stand")
    folk.person(1.9, 6.6, 246, "stretch", 7, mood="angry")
    folk.person(-1.7, 8.2, 100, "point", 9, mood="worried")
    folk.person(0.6, 10.5, 190, "walk", 12, mood="scared")
    stage.light("AREA", (0, -1, 3.2), "#FFE8D0", 150, (0, 4, 1.2), 2.4, visible=False)
    stage.camera((0.0, -0.9, 1.6), (0.0, 8, 1.6), 28)
    return 0.05


def stranded_ship():
    """Eight hundred people on a cargo ship, and no harbour answers."""
    stage.sky(WINTER, 0.8, clouds=0.9, cloud_colour="#8E9AA0", sun_side=10, sun_glow="#F0D8B0")
    props.sun("#FFE4C4", 2.0, (0.3, 0.8, -0.5))
    choppy_water(240.0, 560, GREY_SEA)
    hull, red = solid("#33465A", 0.6, 0.2, grime=0.7, bump=0.2), solid("#8A2E26", 0.7, grime=0.6)

    def ship():
        for tone, low, high, wide in ((red, -0.6, 0.6, 2.7), (hull, 0.6, 4.2, 3.0)):
            outline = [(-wide, 12), (-wide, -9), (-wide * 0.6, -13), (0, -15.5), (wide * 0.6, -13), (wide, -9), (wide, 12)]
            count = len(outline)
            verts = [(x * (1 if z == low else 1.05), y * (1 if z == low else 1.03), z) for z in (low, high) for x, y in outline]
            faces = [(i, (i + 1) % count, (i + 1) % count + count, i + count) for i in range(count)] + [tuple(range(count, count * 2))]
            shapes.place(shapes.mesh_from(verts, faces), tone)
        white = solid("#D8D2C4", 0.8, grime=0.5)
        for level in range(3):
            shapes.slab(white, 5.0 - level * 0.7, 4.0 - level * 0.5, 1.7, 0, 8.6, 4.2 + level * 1.7)
            for i in range(6):
                shapes.slab(solid("#1E2A34", 0.3), 0.05, 0.4, 0.6, -2.52 + level * 0.35, 7.2 + i * 0.52, 4.8 + level * 1.7)
        shapes.lathe(solid("#C8703A", 0.7, grime=0.4), [(0.6, 0), (0.55, 2.6)], (0, 9.2, 9.3), 20)
        for y in (-7, 0):
            shapes.tube(solid("#D9A02E", 0.6, grime=0.3), [(0, y, 4.2), (0, y, 9.4)], 0.16, 10)
            shapes.tube(solid("#D9A02E", 0.6), [(0, y, 5.2), (-1.8, y + 3.4, 8.8)], 0.09, 8)
        rng = random.Random(8)
        coats = [solid(tone, 0.9) for tone in ("#B8443A", "#3E6EA8", "#D9A02E", "#E8E2D2", "#4E8A5E", "#8A5A9C", "#C8703A", "#5A6672")]
        skins = [solid(tone, 0.8) for tone in folk.SKINS]
        for _ in range(210):
            x, y = rng.uniform(-2.8, -0.6), rng.uniform(-11.5, 6)
            shapes.box(rng.choice(coats), (0.42, 0.5, 1.15), (x, y, 4.8), bevel=0.1)
            shapes.box(rng.choice(skins), (0.26, 0.26, 0.3), (x, y, 5.55), bevel=0.08)

    props.group(ship, (3.4, 25, -0.4), 74)
    props.group(rescue_boat, (-2.3, 7.4, 0.05), 28)
    folk.person(-2.5, 7.6, 160, "wave", 5, z=0.42, mood="worried", colour="#D9481C", gear=("life_vest",))
    folk.person(-1.7, 6.7, 190, "point", 1, z=0.42, mood="worried", colour="#3E70AE", gear=("life_vest",))
    stage.camera((0.0, -3.0, 2.6), (0.6, 18, 3.0), 30)
    return 0.15


def january_frost():
    """The tomatoes woke up black under a sun like a white coin."""
    stage.sky(WINTER, 0.8, clouds=0.9, cloud_colour="#A8AEB0")
    shapes.lathe(glow("#FFF8EC", 5), [(0.001, 0), (4.4, 0), (0.001, 0.2)], (12, 130, 40), 48, rotation=(90, 0, 0)).pass_index = 1
    shapes.ground(props.earth("#B8BCBC", "#8E8A82", 0.7, 0.6), 400)
    props.hills(170, 24, "#8E9AA4", 9, snow="#E8ECEE")
    cane, dead = solid("#A88A5C", 0.9), solid("#3A3A2C", 0.95, bump=0.4)
    frost, black = solid("#E8F0F2", 0.7), solid("#2E1614", 0.3, coat=0.5)
    rng = random.Random(4)
    for row in range(4):
        x0 = (-4.9, -2.4, 2.4, 4.9)[row]
        for i in range(11):
            y = 3.4 + i * 1.5
            shapes.tube(cane, [(x0, y, 0), (x0 + rng.uniform(-0.08, 0.08), y, 1.6)], 0.025, 6)
            for _ in range(9 if i < 6 else 5):
                z = rng.uniform(0.25, 1.4)
                spot = (x0 + rng.gauss(0, 0.17), y + rng.gauss(0, 0.2), z)
                shapes.lathe(rng.choice((dead, dead, frost)), [(0.01, 0), (0.14, 0.04), (0.01, 0.08)], spot, 7, 20, (rng.uniform(-60, 60), rng.uniform(-60, 60), rng.uniform(0, 180)), (1.2, 0.5, 1))
            for _ in range(3 if i < 6 else 1):
                size = rng.uniform(0.06, 0.085)
                spot = (x0 + rng.choice((-1, 1)) * rng.uniform(0.1, 0.24), y - 0.16, rng.uniform(0.35, 1.1))
                shapes.lathe(black, [(0.001, -size), (size * 0.8, -size * 0.5), (size, 0), (size * 0.8, size * 0.5), (0.001, size * 0.8)], spot, 14, 180)
        for z in (0.7, 1.3):
            shapes.tube(solid("#8E979A", 0.4, 0.6), [(x0, 3.4, z), (x0, 18.4, z)], 0.008, 4)
    buildings.house(-14, 32, 9, "#C4BCA8", 4.2, 24)
    folk.person(-0.75, 4.2, 22, "kneel", 7, mood="worried", colour="#5E6E8C", top="jacket", gear=("flat_cap", "scarf"), old=True, hair_colour="#E2DED6")
    folk.person(0.75, 4.9, -14, "mourn", 1, mood="worried", colour="#8A3E34", top="jacket", gear=("scarf", "beanie"))
    folk.put(1.45, 4.3, -26, folk.child(3, mood="worried", colour="#D9A02E", top="jacket", gear=("beanie",)), "hold")
    for i in range(6):
        size = 0.075
        spot = (-0.95 + (i % 3) * 0.17, 3.42 + (i // 3) * 0.15, size)
        shapes.lathe(black, [(0.001, -size), (size * 0.8, -size * 0.5), (size, 0), (size * 0.8, size * 0.5), (0.001, size * 0.8)], spot, 14, 180)
    _flakes(120, 1.6, 16, 9, "#F4F8FA", 0.026)
    stage.light("AREA", (0, -1, 4), "#FFE8D4", 260, (0, 4, 1), 3, visible=False)
    stage.camera((0.0, -1.2, 1.55), (0.2, 8, 1.7), 28)
    return 0.05


def soup_line():
    """Three blocks of people for one hot plate."""
    stage.sky(WINTER, 0.7, clouds=0.9, cloud_colour="#7E8A92")
    shapes.ground(props.earth("#A8AAA8", "#8A8C8C", 0.8, 0.4), 200)
    shapes.slab(solid("#9A9C9A", 0.9, grime=0.3), 90, 5.5, 0.14, 0, 9.4)
    houses(-22, 12.2, tuple((width, tone, tall) for (width, _, tall), tone in zip(PALE_ROW, ("#8C8A84", "#7A868C", "#98948A", "#7A827E", "#9C988E", "#7A808A"))))
    table = solid("#7A5434", 0.8, grime=0.3, bump=0.3)
    shapes.slab(table, 2.9, 0.8, 0.07, -1.5, 4.3, 0.8, bevel=0.01)
    for x in (-2.8, -0.2):
        shapes.slab(table, 0.1, 0.7, 0.8, x, 4.3)
    pot = solid("#A8AEB2", 0.3, 0.8, grime=0.3)
    shapes.lathe(pot, [(0.001, 0), (0.38, 0), (0.4, 0.55), (0.43, 0.57), (0.4, 0.59), (0.37, 0.5), (0.001, 0.48)], (-1.75, 4.35, 0.87), 36)
    shapes.lathe(solid("#C8783A", 0.4), [(0.001, 0), (0.37, 0)], (-1.75, 4.35, 1.37), 30, caps=False)
    rng = random.Random(3)
    for _ in range(16):
        t = rng.random()
        size = 0.07 + t * 0.16
        shapes.lathe(solid("#EEF0EE", 0.95), [(0.001, -size), (size * 0.8, -size * 0.5), (size, 0), (size * 0.8, size * 0.5), (0.001, size)], (-1.75 + rng.gauss(0, 0.12 + t * 0.1), 4.4, 1.55 + t * 0.95), 10, 180).pass_index = 1
    for i in range(4):
        shapes.lathe(solid("#E8E4DA", 0.4), [(0.001, 0), (0.07, 0), (0.13, 0.07), (0.12, 0.07), (0.001, 0.02)], (-1.0 + i * 0.27, 4.15, 0.87), 18)
    folk.person(-1.75, 5.1, 6, "hold", 1, mood="calm", colour="#B8443A", gear=("scarf", "beanie"), hands={-1: (-0.1, -0.5, 1.32), 1: (0.16, -0.55, 1.36)})
    folk.person(-0.65, 5.2, -4, "carry", 5, mood="worried", colour="#4E8A5E", gear=("beanie",))
    coats = ("#5E6E8C", "#7A5A44", "#6E6E72", "#8A4A3E", "#5A6E60", "#7E6A8A", "#6A5E4E", "#4E6474", "#80705A")
    gears = (("scarf",), ("beanie",), ("blanket",), ("flat_cap", "scarf"), ("beanie", "scarf"), ("blanket",))
    for i in range(16):
        t = i / 15
        x, y = 0.55 + 7.2 * t ** 0.8, 4.4 + 5.4 * t ** 1.2
        folk.person(x, y, 66 + (i % 3) * 8, ("mourn", "rest", "stand", "hold")[i % 4], i + 10, mood="worried", top="jacket", colour=coats[i % 9], gear=gears[i % 6])
    folk.put(1.35, 3.8, 50, folk.child(1, mood="worried", colour="#D9A02E", top="jacket", gear=("beanie",)), "hold")
    shapes.slab(solid("#5A5450", 0.8), 3.6, 0.3, 3.4, -5.3, 11.6)
    shapes.slab(glow("#FFD48A", 3), 2.6, 0.1, 0.8, -5.3, 11.4, 2.2)
    props.lamp((-5.3, 10.4, 2.8), "#FFC470", 240, 0.4)
    for x in (-6.5, -4.2):
        folk.officer(x, 10.6, 14, "police", True, int(x) + 20, "crossed", mood="calm")
    _flakes(130, 1.6, 16, 2, "#F0F2F2", 0.024)
    stage.light("AREA", (-2, -1, 4), "#FFD8B0", 280, (-0.5, 4, 1.2), 2.6, visible=False)
    stage.camera((0.0, -1.5, 1.7), (0.3, 7, 1.7), 28)
    return 0.4


def last_silos():
    """The wheat that other countries no longer have, and four ships waiting for it."""
    stage.sky(WINTER, 0.8, clouds=0.8, cloud_colour="#98A2A6", sun_side=-25, sun_glow="#F4D8A0")
    props.sun("#FFDCA0", 2.6, (-0.7, 0.6, -0.5))
    shapes.ground(props.earth("#8A7E5E", "#A89868", 0.3), 90)
    sea = solid("#4E626C", 0.15)
    shapes.slab(sea, 600, 300, 0.05, 0, 195, 0.0)
    steel, roof = solid("#C9CDCC", 0.4, 0.6, grime=0.3), solid("#A8AEB0", 0.4, 0.6, grime=0.2)
    for i, x in enumerate((-10.6, -5.6, 5.6, 10.6)):
        y = 20 + (i % 2) * 2.5
        for k in range(8):
            shapes.lathe(steel, [(2.3, 0), (2.34, 0.06), (2.34, 1.0), (2.3, 1.06)], (x, y, k * 1.06), 40, caps=False)
        shapes.lathe(roof, [(2.45, 0), (0.4, 1.3), (0.4, 1.6), (0.001, 1.7)], (x, y, 8.5), 40)
    for x in (-8, 8):
        shapes.tube(solid("#D9A02E", 0.6), [(x, 19, 8.8), (x, 19, 11.4), (x * 0.2, 30, 12.4)], 0.18, 8)
    for i, x in enumerate((-15, -4.5, 6, 17)):
        def ship():
            shapes.slab(solid(("#8A2E26", "#33465A", "#3E5A44", "#4A3A5A")[i], 0.6, grime=0.5), 11, 2.4, 2.4, bevel=0.3)
            shapes.slab(solid("#E4DFD2", 0.7, grime=0.3), 2.2, 2.0, 2.6, 3.7, 0, 2.4)
            shapes.lathe(solid("#C83A2C", 0.6), [(0.4, 0), (0.36, 1.3)], (3.9, 0, 5.0), 14)
            shapes.tube(solid("#D9A02E", 0.6), [(-2, 0, 2.4), (-2, 0, 6)], 0.13, 8)
        props.group(ship, (x, 58 + i * 5, 0), (i % 2) * 8)
    grain = solid("#E0B04A", 0.95, bump=0.6, scale=6)
    shapes.lathe(grain, [(3.2, 0), (2.2, 0.75), (1.0, 1.5), (0.001, 2.0)], (0.0, 10.4, 0), 48, 60, scale=(1.3, 1, 1))
    rng = random.Random(1)
    for i in range(9):
        shapes.box(solid("#D8CBA4", 0.95, bump=0.3), (0.62, 0.4, 0.26), (-3.9 + (i % 3) * 0.66, 6.4, 0.13 + (i // 3) * 0.25), (0, 0, rng.uniform(-8, 8)), 0.09)
    folk.person(-1.5, 4.4, 24, "crossed", 7, mood="calm", colour="#5E6E44", gear=("flat_cap",), top="jacket")
    for i, (x, y, turn, pose) in enumerate(((0.4, 4.0, -14, "point"), (1.4, 4.9, -24, "hold"), (2.5, 4.2, -34, "surrender"), (3.4, 5.4, -36, "point"))):
        look = folk.neighbour(36 + i, **{**folk.SUIT, "colour": ("#2E3448", "#5A2E3E", "#3A4A44", "#54483E")[i]}, mood=("worried", "glad", "shout", "worried")[i], beard=False, gear=("folder",) if pose == "hold" else ("scarf",))
        folk.put(x, y, turn, look, pose, **({"hands": {-1: (-0.5, -0.45, 1.3), 1: (0.45, -0.5, 1.35)}} if pose == "surrender" else {}))
    props.group(lambda: wheels.lorry("#C8B27A", "#B8443A"), (-6.6, 11.6, 0), 58)
    stage.camera((0.0, -1.4, 1.75), (0.1, 12, 2.9), 28)
    return 0.05


def first_shadows():
    """The sun is back, and a girl asks what that thing on the floor is."""
    stage.sky([(0.45, "#8A8C80"), (0.5, "#A8DCF8"), (0.51, "#58B0F0"), (0.56, "#2F8CE0"), (1.0, "#1E62B8")], 0.95, clouds=0.25, cloud_colour="#FFFFFF")
    props.sun("#FFD890", 6.0, (-0.32, -0.9, -0.36), 0.5)
    shapes.ground(solid("#D2C6AE", 0.9, grime=0.2, bump=0.2), 300)
    for side in (-1, 1):
        shapes.slab(solid("#C4B89E", 0.9, grime=0.2), 5, 120, 0.12, side * 9.5, 46)
        y = 4.0
        for i, (width, tone, tall) in enumerate(PALE_ROW[:5]):
            props.group(lambda: buildings.house(0, 0, width, tone, tall, i + side * 7), (side * 11.2, y + (0 if side > 0 else width), 0), -90 if side > 0 else 90)
            y += width + 0.1
    for i in range(3):
        jacaranda(-7.4, 12 + i * 10, 6.0)
        city.tree(7.6, 10 + i * 10, 6.0, i + 3, ("#5A8E3E", "#7EB04A", "#A8CC6A"))
    girl = folk.child(1, mood="glad", colour="#C83A2C", top="tee")
    folk.put(-0.1, 4.4, 18, girl, "point", hands={-1: (-0.42, -0.42, 0.9), 1: (0.26, -0.08, 0.9)}, head=(-6, 20, 0))
    crowd = ((-1.6, 5.4, 14, "gaze", 3), (1.4, 5.2, -10, "cheer", 1), (2.6, 6.4, -20, "gaze", 5), (-2.9, 6.6, 24, "cheer", 6), (0.6, 7.4, 0, "wave", 9), (-1.0, 8.4, 8, "clap", 7), (3.9, 8.0, -24, "clap", 4), (-4.4, 8.6, 26, "gaze", 10))
    for x, y, turn, pose, seed in crowd:
        folk.person(x, y, turn, pose, seed, mood="glad")
    props.dog(1.5, 3.9, 0, -20)
    stage.light("AREA", (0, -2, 4), "#CFE4FF", 620, (0, 5, 1.2), 4, visible=False)
    stage.camera((0.0, -2.2, 2.3), (0.0, 7, 1.2), 28)
    return 0.05


SCENES = {
    "erased_city": erased_city, "ash_rain": ash_rain, "geiger_ward": geiger_ward, "bunker_seller": bunker_seller,
    "empty_shelves": empty_shelves, "stranded_ship": stranded_ship, "january_frost": january_frost, "soup_line": soup_line,
    "last_silos": last_silos, "first_shadows": first_shadows,
}
