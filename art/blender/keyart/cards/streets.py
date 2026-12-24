"""Things that happen on a pavement or in a square."""

import math
import random

from .. import buildings, city, shapes, stage, street, wheels
from ..scenes.barrio import bus, hanging_lamp, jacaranda
from ..shading import flag_cloth, glow, solid, wet_paving
from . import folk, props


def pavement(y=5.1, depth=4.2):
    shapes.slab(solid("#8B857C", 0.75, grime=0.35, bump=0.3), 90, depth, 0.14, 0, y, 0, bevel=0.03)


def houses(x, y, rows):
    for i, (width, colour, height) in enumerate(rows):
        x = buildings.house(x, y, width, colour, height, i + 11)


ROW = ((7.5, "#B98A5E", 5.2), (6.4, "#8FA7A6", 6.0), (8.6, "#C9A24F", 5.4), (7.0, "#B5645A", 5.8), (8.0, "#D2C7B0", 5.2), (7.0, "#7F9486", 6.2))


def last_bus():
    """The last service of the day at a stop where everybody waits."""
    stage.sky(props.DUSK, 0.45, clouds=0.6, cloud_colour="#C97F7A", sun_side=-30)
    shapes.ground(wet_paving("#4A4744", 0.16, 0.5), 200)
    pavement()
    houses(-24, 7.2, ROW)
    steel, roof = solid("#3C4A52", 0.4, 0.7), solid("#C7472E", 0.5, grime=0.2)
    for px in (-6.6, -2.6):
        shapes.slab(steel, 0.09, 0.09, 2.5, px, 5.4, 0.14)
    shapes.slab(roof, 4.8, 1.7, 0.14, -4.6, 5.0, 2.62, bevel=0.03)
    shapes.slab(solid("#B9D4DA", 0.2), 4.0, 0.04, 1.7, -4.6, 5.45, 0.7)
    shapes.box(glow("#FFE2B0", 14), (3.6, 0.1, 0.05), (-4.6, 4.8, 2.58))
    stage.light("AREA", (-4.6, 4.8, 2.5), "#FFD9A0", 160, (-4.6, 4.4, 0), 2.4, visible=False)
    _plastic_chair(-6.9, 3.7)
    shapes.slab(solid("#8A5A34", 0.7), 3.6, 0.4, 0.06, -4.6, 5.1, 0.56)
    folk.person(-5.1, 5.05, 8, "seat", 7, z=0.14, mood="calm", gear=("scarf",))
    folk.person(-4.3, 5.05, 14, "seat", 9, z=0.14, mood="worried", gear=("backpack",))
    waiting = ((-3.7, 3.7, 4, "hold", 1), (-2.8, 4.3, 24, "rest", 2), (-2.0, 3.6, 34, "crossed", 4), (-1.2, 4.3, 44, "wave", 3), (-0.4, 3.7, 50, "hips", 5), (0.5, 4.3, 56, "rest", 6), (1.4, 3.9, 60, "stand", 8))
    for i, (x, y, turn, pose, seed) in enumerate(waiting):
        folk.person(x, y, turn, pose, seed + 20, z=0.14, mood=("worried", "calm", "angry")[i % 3])
    folk.put(-3.1, 3.4, 10, folk.child(2, colour="#F2C230", gear=("backpack",)), "stand", 0.14)
    bus(7.0, 1.0)
    hanging_lamp(-9.5, 1.0)
    stage.camera((-6.4, -2.0, 1.65), (-0.9, 4.2, 1.75), 29)
    return 0.6


def _plastic_chair(x, y, turn=25):
    white = solid("#F2F1EA", 0.45)

    def build():
        shapes.slab(white, 0.5, 0.48, 0.04, 0, 0, 0.42, bevel=0.01)
        shapes.box(white, (0.5, 0.04, 0.5), (0, 0.25, 0.7), (-10, 0, 0), 0.015)
        for px in (-0.21, 0.21):
            for py in (-0.2, 0.2):
                shapes.slab(white, 0.045, 0.045, 0.42, px, py)

    props.group(build, (x, y, 0.14), turn)


def candles():
    """Flowers, photographs and melted wax where the attack was."""
    stage.sky(props.NIGHT, 0.6)
    shapes.ground(wet_paving("#4A4744", 0.16, 0.5), 200)
    pavement(3.4, 7)
    shapes.slab(solid("#8C7B6A", 0.95, grime=0.55, bump=0.6), 16, 0.4, 4.2, 0, 6.2)
    rng = random.Random(4)
    wax = solid("#F3E6C8", 0.5)
    for i in range(105):
        x, y = rng.gauss(0, 1.15), 5.8 - abs(rng.gauss(0, 0.95)) - 0.15
        tall = rng.uniform(0.06, 0.26)
        shapes.lathe(wax, [(0.034, 0), (0.03, tall)], (x, y, 0.14), 10)
        shapes.lathe(glow("#FFB43C", 6), [(0.001, 0), (0.014, 0.02), (0.001, 0.075)], (x, y, 0.15 + tall), 8, 80)
    for i in range(9):
        x, z = -2.0 + i * 0.5, 1.15 + 0.62 * (i % 2) + rng.uniform(-0.05, 0.05)
        shapes.box(solid("#EFE9DA", 0.7), (0.4, 0.02, 0.52), (x, 5.97, z), (0, rng.uniform(-4, 4), 0))
        shapes.box(solid(("#58616E", "#6E5C52", "#4E5A52")[i % 3], 0.8), (0.32, 0.02, 0.42), (x, 5.955, z))
        shapes.lathe(solid("#C99A78", 0.8), [(0.001, 0), (0.075, 0), (0.075, 0.01), (0.001, 0.01)], (x, 5.94, z + 0.05), 20, rotation=(90, 0, 0), scale=(0.85, 1.1, 1))
        shapes.lathe(solid("#2D3440", 0.8), [(0.001, 0), (0.13, 0), (0.13, 0.01), (0.001, 0.01)], (x, 5.94, z - 0.14), 20, rotation=(90, 0, 0), scale=(1, 0.6, 1))
    for i in range(16):
        _bouquet(rng, rng.gauss(0, 1.25), rng.uniform(5.2, 5.85))
    for x, y, turn, pose, seed, gear in (
        (-3.3, 4.7, 42, "mourn", 1, ("candle",)), (-2.5, 4.0, 62, "kneel", 5, ()), (-4.1, 5.2, 30, "mourn", 7, ("scarf",)),
        (3.2, 4.8, -42, "mourn", 4, ("portrait",)), (2.4, 3.9, -60, "kneel", 3, ("candle",)), (4.1, 5.2, -34, "mourn", 15, ("flat_cap",)),
    ):
        folk.person(x, y, turn, pose, seed, z=0.14, mood="worried", gear=gear)
    folk.put(-1.9, 4.7, 40, folk.child(1, colour="#8A5A9C", mood="worried"), "mourn", 0.14)
    props.lamp((0, 4.7, 0.9), "#FF9C46", 260, 0.8)
    stage.light("AREA", (-7, -2, 6), "#4F74B8", 180, (0, 4, 0), 4, visible=False)
    stage.camera((0.1, -0.7, 1.5), (0.1, 5.6, 1.0), 30)
    return 0.7


def _bouquet(rng, x, y):
    paper = solid("#D8D2C2", 0.8)
    lean = rng.uniform(-35, 35)
    shapes.lathe(paper, [(0.02, 0), (0.11, 0.34)], (x, y, 0.16), 12, rotation=(50, 0, lean), caps=False)
    for _ in range(9):
        spot = (x + rng.uniform(-0.12, 0.12) + math.sin(math.radians(lean)) * 0.2, y - 0.27 + rng.uniform(-0.05, 0.05), 0.42 + rng.uniform(-0.09, 0.09))
        colour = rng.choice(("#D83A44", "#F2F0E6", "#F0B43A", "#D978A8"))
        shapes.lathe(solid(colour, 0.8), [(0.001, -0.03), (0.045, 0), (0.001, 0.03)], spot, 8, 80)


def arrest():
    """A police control at the side of the road, over one broken light."""
    stage.sky(props.NIGHT, 0.7)
    shapes.ground(wet_paving("#3E3D3C", 0.16, 0.5), 200)
    pavement(7.6, 4)
    houses(-24, 9.6, ROW)
    props.group(lambda: wheels.sedan(police=True, lights=3.0), (-3.6, 6.0, 0), 58)
    props.group(lambda: wheels.sedan("#B8443A", lights=1.5), (3.7, 5.4, 0), -66)
    for x, colour in ((-3.9, "#2F6BFF"), (-3.0, "#2F6BFF")):
        props.lamp((x, 4.9, 2.3), colour, 300, 0.2)
    folk.officer(-1.05, 2.9, 48, "police", seed=5, mood="angry", gear=("police_cap", "police_kit", "folder"), pose="carry")
    folk.officer(-2.3, 3.7, 34, "police", seed=6, mood="calm", pose="hips")
    folk.person(0.75, 3.0, -38, "surrender", 5, mood="scared", colour="#D9A02E")
    folk.person(2.3, 3.9, -30, "crossed", 1, mood="worried")
    props.lamp((0.4, 0.5, 3.4), "#FFD9A8", 260, 0.6)
    hanging_lamp(0.6, 3.0, 5.2)
    stage.camera((0.0, -1.3, 1.6), (0.1, 5, 1.6), 28)
    return 0.7


def soldiers_in_square():
    """A column camps round the fountain of a provincial square."""
    stage.sky(props.GOLDEN, 0.75, clouds=0.5, cloud_colour="#FFE2C4", sun_side=60)
    props.sun("#FFD9A6", 4.2, (-0.8, 0.7, -0.55))
    shapes.ground(solid("#B79C78", 0.95, grime=0.25, bump=0.4), 200)
    for x, y in ((-9, 10), (9.5, 11), (0, 16)):
        street.lawn(x, y, 8, 5, int(x) + 20, 2500)
    buildings.cabildo(2, 44)
    _fountain(0.4, 8.6)
    for x, y, turn in ((-6.4, 8.2, 14), (-8.8, 11.5, 14), (6.9, 10.6, -16)):
        props.group(lambda: props.tent("#5E6B45"), (x, y, 0), turn, 1.15)
    props.group(wheels.lorry, (6.2, 9.4, 0), -28)
    folk.officer(-0.65, 3.6, -62, "army", False, 11, "kneel", mood="glad")
    folk.put(-1.65, 3.45, 62, folk.child(0, colour="#F2C230", mood="glad"), "clap")
    folk.person(-2.75, 4.3, 44, "carry", 1, mood="glad", gear=("box",))
    folk.officer(1.35, 4.9, -18, "army", False, 13, "hold", mood="glad", gear=("army_helmet", "army_belt", "mate"))
    folk.officer(2.5, 4.1, -40, "army", False, 14, "crossed", mood="calm")
    folk.officer(-3.9, 6.2, 28, "army", True, 15)
    folk.officer(4.2, 6.4, -30, "army", True, 16)
    folk.person(3.4, 5.4, -46, "rest", 7, mood="worried", gear=("flat_cap",))
    jacaranda(-12, 14, 8, 3)
    street.palm(12, 15, 9, 4)
    stage.camera((-0.3, -1.2, 1.65), (0.3, 9, 2.2), 28)
    return 0.25


def _fountain(x, y):
    stone = solid("#D5CCBA", 0.8, grime=0.35, bump=0.3)
    shapes.lathe(stone, [(2.3, 0), (2.35, 0.5), (2.5, 0.56), (2.5, 0.66), (2.1, 0.66), (2.05, 0.3)], (x, y, 0), 40, 35, caps=False)
    shapes.lathe(solid("#5FA3B8", 0.08), [(0.01, 0.5), (2.1, 0.5)], (x, y, 0), 40, caps=False)
    shapes.lathe(stone, [(0.4, 0.2), (0.22, 0.7), (0.2, 1.5), (0.9, 1.75), (0.95, 1.85), (0.2, 1.8), (0.14, 2.4), (0.42, 2.55), (0.05, 2.7)], (x, y, 0), 28, 40)


def empty_lot():
    """A vacant block between houses, with a goal made of sticks and a developer's sign."""
    stage.sky(props.DAY, 0.8, clouds=0.7, cloud_colour="#FFFFFF", sun_side=50)
    props.sun("#FFE9C8", 4.2, (0.7, 0.8, -0.75))
    shapes.ground(props.earth("#7A6242", "#6F8440", 0.35), 200)
    houses(-26, 15, ROW[:2])
    houses(9.5, 15, ROW[3:5])
    for i, x in enumerate((-15, 0, 14)):
        buildings.office(x, 34, 13, 10, 20 + 6 * (i % 2), 50 + i, 0, 0.25)
    shapes.slab(solid("#9C5F45", 0.95, grime=0.5, bump=0.6), 24, 0.3, 2.3, -1, 15)
    rng = random.Random(8)
    weeds = [solid(colour, 0.9) for colour in ("#6E8A3C", "#86A048", "#5C7A38")]
    for _ in range(520):
        x, y = rng.uniform(-13, 13), rng.uniform(2.5, 14.6)
        if abs(x) < 2.6 and 2.5 < y < 10:
            continue
        tall = rng.uniform(0.12, 0.5)
        for _ in range(3):
            tip = (x + rng.uniform(-0.2, 0.2), y + rng.uniform(-0.2, 0.2), tall)
            shapes.tube(rng.choice(weeds), [(x, y, 0), tip], 0.016, 4, 0.2).pass_index = 1
    pole = solid("#D8D2C4", 0.8)
    for x in (-1.6, 1.6):
        shapes.slab(pole, 0.09, 0.09, 2.0, x, 9.6)
    shapes.slab(pole, 3.29, 0.09, 0.09, 0, 9.6, 1.95)
    shapes.lathe(solid("#F2EFE6", 0.5), [(0.001, 0), (0.09, 0.05), (0.11, 0.11), (0.09, 0.17), (0.001, 0.22)], (0.35, 3.2, 0), 16, 80)
    players = ((-0.55, 3.7, 42, "walk", 0, "#74ACDF"), (1.35, 3.9, -40, "cheer", 1, "#D8362A"), (-1.9, 5.0, 30, "wave", 2, "#D8362A"), (0.4, 8.9, 0, "cheer", 3, "#F2C230"), (2.5, 5.8, -30, "walk", 5, "#74ACDF"))
    for x, y, turn, pose, seed, shirt in players:
        folk.put(x, y, turn, folk.child(seed, top="tee", colour=shirt, mood="glad"), pose)
    folk.person(-3.2, 4.4, 34, "crossed", 4, mood="worried")
    folk.person(-4.0, 5.2, 28, "hips", 7, mood="angry")
    _developer_sign(4.7, 8.2)
    city.tree(-7.5, 12, 6.5, 3)
    city.tree(9.5, 13, 6.5, 5)
    stage.camera((-0.3, -1.7, 1.45), (0.5, 7, 1.75), 28)
    return 0.1


def _developer_sign(x, y):
    """A board that promises towers."""

    def build():
        for px in (-1.6, 1.6):
            shapes.slab(solid("#6A4A30", 0.9), 0.12, 0.12, 3.5, px, 0.1)
        shapes.slab(solid("#EDF1F2", 0.6), 4.0, 0.08, 2.3, 0, 0, 1.3)
        shapes.slab(solid("#7DB7E0", 0.7), 3.8, 0.02, 2.1, 0, -0.05, 1.4)
        for i, tall in enumerate((1.3, 1.75, 1.05)):
            px = -1.1 + i * 0.85
            shapes.slab(solid(("#E9EEF0", "#C9D6DC", "#F4F1E8")[i], 0.6), 0.6, 0.02, tall, px, -0.07, 1.4)
            for row in range(int(tall / 0.22)):
                shapes.slab(solid("#4A6C86", 0.4), 0.46, 0.02, 0.09, px, -0.085, 1.5 + row * 0.22)
        shapes.slab(solid("#C8372C", 0.6), 0.85, 0.02, 0.85, 1.35, -0.07, 1.5)

    props.group(build, (x, y, 0), -20)


def another_flag():
    """At dawn the town hall flies a flag nobody voted for."""
    stage.sky([(0.45, "#2A2622"), (0.5, "#D9A184"), (0.56, "#9A8792"), (0.7, "#5B6A88"), (1.0, "#2A3A5A")], 0.7, clouds=0.9, cloud_colour="#8E7F8A")
    props.sun("#FFC49A", 1.6, (0.8, 0.8, -0.35))
    shapes.ground(wet_paving("#6A655E", 1.0, 0.5), 200)
    city.government_house(0.0, 46)
    for x in (-13, 13):
        city.tree(x, 24, 7, int(x) + 20)
    dark = flag_cloth(("#2A2A30", "#B23A2C", "#2A2A30"))
    props.flagpole(dark, -1.9, 11, 8.2, 3.4, -8, 3, 0.12)
    folk.officer(-1.9, 3.5, 22, "rebel", True, 3, mood="angry")
    folk.officer(-3.3, 4.6, 30, "rebel", True, 5, mood="calm", hair="long", beard=False)
    folk.officer(0.2, 4.2, -4, "rebel", False, 6, "hips", mood="glad")
    folk.officer(-0.9, 6.8, 6, "rebel", True, 8)
    props.barricade(-4.6, 7.6, 8)
    props.barricade(-1.8, 8.4, 3)
    shapes.slab(solid("#8A5A34", 0.8), 1.5, 0.8, 0.78, 2.35, 4.7)
    shapes.box(solid("#F6F2E4", 0.8), (0.3, 0.4, 0.012), (2.2, 4.6, 0.79), (0, 0, 10))
    folk.officer(2.2, 5.6, 0, "rebel", False, 9, "lookout", mood="angry")
    for i, (x, y, turn) in enumerate(((3.3, 4.0, -46), (4.0, 4.9, -40), (4.7, 5.8, -36), (5.5, 6.6, -34), (6.2, 7.5, -30))):
        folk.person(x, y, turn, ("mourn", "crossed", "rest", "hold", "stand")[i], i + 11, mood=("worried", "scared", "angry")[i % 3])
    stage.light("AREA", (-3, -3, 4), "#FFD8B8", 380, (0, 4, 1.2), 3, visible=False)
    stage.camera((0.2, -1.6, 1.6), (0.5, 9, 3.0), 26)
    return 0.6


def mothers():
    """Two families of the war share a bench under a tree."""
    stage.sky(props.GOLDEN, 0.75, clouds=0.5, cloud_colour="#FFE2C4", sun_side=-50)
    props.sun("#FFD29A", 4.0, (0.9, 0.5, -0.5))
    shapes.ground(props.earth("#A58A66", "#8C8A5A", 0.4), 200)
    street.lawn(-6, 11, 9, 5, 2, 3500)
    street.lawn(7, 11.5, 9, 5, 3, 3500)
    buildings.cabildo(0, 40)
    jacaranda(-3.4, 8.4, 8.5, 5)
    plank, iron = solid("#A8683A", 0.7, grime=0.2), solid("#1D2422", 0.5, 0.6)
    for i in range(4):
        shapes.slab(plank, 5.2, 0.11, 0.05, 0.2, 4.1 + i * 0.14, 0.42)
    for i in range(3):
        shapes.box(plank, (5.2, 0.05, 0.11), (0.2, 4.64 + i * 0.03, 0.62 + i * 0.14), (-10, 0, 0))
    for x in (-2.2, 0.2, 2.6):
        shapes.slab(iron, 0.07, 0.6, 0.45, x, 4.35)
    greys = dict(hair_colour="#D8D2C8", brow_colour="#A8A096", old=True, beard=False)
    sitters = (
        (-1.75, 14, "carry", dict(greys, hair="bun", colour="#8A5A9C", mood="worried", gear=("portrait",))),
        (-0.85, 30, "seat", dict(hair="long", beard=False, old=False, colour="#4E8A5E", mood="worried")),
        (0.2, -26, "seat", dict(greys, hair="bun", colour="#B8443A", mood="worried", glasses=True)),
        (1.15, -8, "carry", dict(greys, hair="long", colour="#3E6EA8", mood="calm", gear=("portrait",))),
        (2.1, -20, "seat", dict(hair="bald", hair_colour="#E2DED6", old=True, colour="#7A6A54", mood="worried", gear=("flat_cap",))),
    )
    for i, (x, turn, hands, look) in enumerate(sitters):
        changes = dict(hands={-1: (-0.1, -0.36, 0.86), 1: (0.1, -0.36, 0.86)}) if hands == "carry" else {}
        folk.put(x, 4.3, turn, folk.neighbour(i + 1, **look), "seat", -0.02, **changes)
    folk.put(3.1, 4.0, -30, folk.child(1, colour="#F2C230", mood="worried"), "stand")
    for x, y, turn, kind in ((-3.6, 9.5, 20, "army"), (-2.4, 10.2, 5, "army"), (3.6, 9.4, -10, "rebel"), (4.7, 10.0, -22, "rebel")):
        folk.officer(x, y, turn, kind, False, int(x * 10) + 60, "mourn", mood="worried")
    street.lamp_post(5.2, 8.6, 4.4, 3, strength=1.5)
    stage.camera((0.1, -1.1, 1.5), (0.25, 7.5, 1.75), 30)
    return 0.2


SCENES = {
    "last_bus": last_bus,
    "candles": candles,
    "arrest": arrest,
    "soldiers_in_square": soldiers_in_square,
    "empty_lot": empty_lot,
    "another_flag": another_flag,
    "mothers": mothers,
}
