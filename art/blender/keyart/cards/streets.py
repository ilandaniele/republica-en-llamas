"""Things that happen on a pavement or in a square."""

import math
import random

from .. import buildings, shapes, stage, street
from ..scenes.barrio import bus, hanging_lamp, jacaranda
from ..shading import flag_cloth, glow, solid, wet_paving, window_pane
from . import props


def _pavement(y=5.1, depth=4.2):
    shapes.slab(solid("#8B857C", 0.75, grime=0.35, bump=0.3), 90, depth, 0.14, 0, y, 0, bevel=0.03)


def _houses(x, y, rows):
    for i, (width, colour, height) in enumerate(rows):
        x = buildings.house(x, y, width, colour, height, i + 11)


ROW = ((7.5, "#B98A5E", 5.2), (6.4, "#8FA7A6", 6.0), (8.6, "#C9A24F", 5.4), (7.0, "#B5645A", 5.8), (8.0, "#D2C7B0", 5.2), (7.0, "#7F9486", 6.2))


def last_bus():
    """The last service of the day at a stop where everybody waits."""
    stage.sky(props.DUSK, 0.45, clouds=0.6, cloud_colour="#C97F7A", sun_side=-30)
    shapes.ground(wet_paving("#4A4744", 0.16, 0.5), 200)
    _pavement()
    _houses(-24, 7.2, ROW)
    steel, roof = solid("#3C4A52", 0.4, 0.7), solid("#C7472E", 0.5, grime=0.2)
    for px in (-6.6, -2.6):
        shapes.slab(steel, 0.09, 0.09, 2.5, px, 5.4, 0.14)
    shapes.slab(roof, 4.8, 1.7, 0.14, -4.6, 5.0, 2.62, bevel=0.03)
    shapes.slab(solid("#B9D4DA", 0.2), 4.0, 0.04, 1.7, -4.6, 5.45, 0.7)
    shapes.box(glow("#FFE2B0", 14), (3.6, 0.1, 0.05), (-4.6, 4.8, 2.58))
    stage.light("AREA", (-4.6, 4.8, 2.5), "#FFD9A0", 160, (-4.6, 4.4, 0), 2.4, visible=False)
    _plastic_chair(-6.9, 3.7)
    spots = [(-5.9, 4.6, 40), (-5.1, 4.3, 60), (-4.3, 4.8, 80), (-3.5, 4.2, 75), (-2.8, 4.7, 90), (-2.0, 4.3, 85), (-1.2, 4.8, 80), (-0.4, 4.4, 95), (0.4, 4.7, 90)]
    props.standing([(x, y, turn) for x, y, turn in spots])
    for obj in [o for o in _people() if o.location.z == 0]:
        obj.location.z = 0.14
    bus(7.0, 1.0)
    hanging_lamp(-9.5, 1.0)
    stage.camera((-7.6, -6.4, 1.65), (0.2, 4.0, 1.7), 27)
    return 0.55


def _people():
    import bpy

    return [obj for obj in bpy.data.objects if obj.name.startswith("part") and obj.data and len(obj.data.materials) == 4]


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
    _pavement(3.4, 7)
    shapes.slab(solid("#8C7B6A", 0.95, grime=0.55, bump=0.6), 16, 0.4, 4.2, 0, 6.2)
    rng = random.Random(4)
    wax = solid("#F3E6C8", 0.5)
    for i in range(105):
        x, y = rng.gauss(0, 1.7), 5.8 - abs(rng.gauss(0, 0.95)) - 0.15
        tall = rng.uniform(0.06, 0.26)
        shapes.lathe(wax, [(0.034, 0), (0.03, tall)], (x, y, 0.14), 10)
        shapes.lathe(glow("#FFB04A", 55), [(0.001, 0), (0.014, 0.02), (0.001, 0.075)], (x, y, 0.15 + tall), 8, 80)
    for i in range(9):
        x, z = -2.0 + i * 0.5, 1.15 + 0.62 * (i % 2) + rng.uniform(-0.05, 0.05)
        shapes.box(solid("#EFE9DA", 0.7), (0.4, 0.02, 0.52), (x, 5.97, z), (0, rng.uniform(-4, 4), 0))
        shapes.box(solid(("#58616E", "#6E5C52", "#4E5A52")[i % 3], 0.8), (0.32, 0.02, 0.42), (x, 5.955, z))
        shapes.lathe(solid("#C99A78", 0.8), [(0.001, 0), (0.075, 0), (0.075, 0.01), (0.001, 0.01)], (x, 5.94, z + 0.05), 20, rotation=(90, 0, 0), scale=(0.85, 1.1, 1))
        shapes.lathe(solid("#2D3440", 0.8), [(0.001, 0), (0.13, 0), (0.13, 0.01), (0.001, 0.01)], (x, 5.94, z - 0.14), 20, rotation=(90, 0, 0), scale=(1, 0.6, 1))
    for i in range(16):
        _bouquet(rng, rng.gauss(0, 1.9), rng.uniform(5.2, 5.85))
    props.standing([(-2.7, 3.3, 165), (-1.95, 3.0, 175), (2.4, 3.2, 200), (3.1, 3.5, 205), (3.8, 3.1, 210)], ("stand",))
    props.lamp((0, 4.7, 0.9), "#FF9C46", 210, 0.8)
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


def curfew():
    """A patrol stops somebody on an empty avenue."""
    stage.sky(props.NIGHT, 0.7, clouds=0.4, cloud_colour="#24324E")
    shapes.ground(wet_paving("#3E3D3C", 0.16, 0.52), 200)
    for side in (-1, 1):
        shapes.slab(solid("#7D776E", 0.75, grime=0.35, bump=0.3), 3.4, 120, 0.14, side * 8.2, 40, 0, bevel=0.03)
        for i in range(6):
            buildings.office(side * 10, 6 + i * 13, 12, 12, 13 + (i * 7) % 9, 30 + i, -side * 90, 0.2)
    for i in range(5):
        street.lamp_post(-6.9, 8 + i * 12, 5.0, 1, "#FFB876", 26)
        props.lamp((-6.9, 8 + i * 12, 5.0), "#FFB06A", 900, 0.3)
    props.map_model("apc", (2.6, 11.0, 0), 6.4, 200)
    for x in (1.6, 3.4):
        shapes.lathe(glow("#FFF2D0", 90), [(0.001, 0), (0.13, 0), (0.13, 0.04), (0.001, 0.04)], (x, 7.7, 1.15), 18, rotation=(90, 0, 0))
        stage.light("SPOT", (x, 7.6, 1.15), "#FFEBC4", 1500, (x - 2.2, -4, 0.3), 0.12, 44, 0.7)
    for px in (-3.6, 0.6):
        _barrier(px, 6.4)
    props.officer(-1.5, 5.0, -10, "army", seed=6)
    props.officer(0.1, 5.6, -25, "army", seed=7)
    props.officer(4.9, 6.4, -30, "army", seed=8)
    props.person(-1.9, 1.7, 190, "cheer", 8)
    props.lamp((-2.6, 3.4, 3.4), "#FFE2B0", 160, 0.5)
    stage.camera((-3.6, -3.2, 1.7), (0.7, 8, 1.6), 30)
    return 0.7


def _barrier(x, y):
    for i in range(6):
        shapes.box(solid("#C8372C" if i % 2 else "#F1EEE4", 0.6), (0.4, 0.05, 0.22), (x - 1.0 + i * 0.4, y, 0.95))
    for side in (-1, 1):
        shapes.box(solid("#3B3E42", 0.6), (0.06, 0.5, 0.06), (x + side * 0.9, y, 0.03))
        shapes.slab(solid("#3B3E42", 0.6), 0.06, 0.06, 1.0, x + side * 0.9, y)
    shapes.lathe(glow("#FF8A1E", 40), [(0.001, 0), (0.07, 0.02), (0.05, 0.13), (0.001, 0.15)], (x, y, 1.08), 12, 80)


def arrest():
    """A police control at the side of the road, over one broken light."""
    stage.sky(props.NIGHT, 0.7)
    shapes.ground(wet_paving("#3E3D3C", 0.16, 0.5), 200)
    _pavement(7.6, 4)
    _houses(-24, 9.6, ROW)
    props.map_model("police_car", (-3.4, 4.6, 0), 4.6, 70)
    _car(3.4, 4.3, "#7C2F2A")
    for x, colour in ((-3.9, "#2F6BFF"), (-2.9, "#FF2A2A")):
        shapes.slab(glow(colour, 9), 0.5, 0.3, 0.16, x, 4.7, 1.36)
        props.lamp((x, 4.2, 2.3), colour, 300, 0.2)
    props.officer(-0.3, 3.0, 75, "police", armed=False, seed=5)
    props.officer(0.2, 4.2, 60, "police", seed=6)
    props.person(1.0, 2.9, 180, "cheer", 4)
    props.lamp((0.4, 0.5, 3.4), "#FFD9A8", 130, 0.6)
    hanging_lamp(0.6, 3.0, 5.2)
    stage.camera((0.1, -4.6, 1.55), (0.2, 5, 1.45), 30)
    return 0.6


def _car(x, y, colour):
    """An old saloon seen from the side, with one lamp out."""
    paint = solid(colour, 0.3, 0.2, coat=0.7, grime=0.25)
    outline = [(-2.1, 0.35), (2.1, 0.35), (2.15, 0.78), (1.95, 0.95), (1.05, 1.02), (0.55, 1.5), (-0.95, 1.5), (-1.45, 1.02), (-2.05, 0.95), (-2.15, 0.7)]
    shell = shapes.panel(paint, outline, 0, (x, y, 0))
    shell.modifiers.new("thick", "SOLIDIFY").thickness = 1.7
    glass = [(-1.25, 1.05), (0.85, 1.05), (0.45, 1.42), (-0.9, 1.42)]
    shapes.panel(solid("#10151B", 0.1), glass, -0.01, (x, y - 0.0, 0))
    shapes.slab(paint, 0.07, 0.03, 0.42, x - 0.2, y - 0.02, 1.02)
    for px in (-1.35, 1.35):
        props.wheel(x + px, y - 0.02, 0.36, 0.36)
    shapes.slab(glow("#FF3A22", 25), 0.08, 0.12, 0.14, x - 2.12, y - 0.05, 0.72)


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
    _truck(5.9, 7.0)
    for x, y, turn in ((-3.0, 6.9, -60), (-1.4, 6.6, 20), (2.3, 6.9, 150), (-4.6, 6.2, 40), (3.4, 8.8, 60)):
        props.officer(x, y, turn, "army", seed=int(x * 10) + 90)
    props.standing([(-1.9, 4.9, 180), (-1.2, 4.7, 170)], ("stand",))
    small = props.person(3.1, 5.0, 130, "wave", 9, size=0.68)
    small.location.z = 0
    jacaranda(-12, 14, 8, 3)
    street.palm(12, 15, 9, 4)
    stage.camera((-1.2, -2.6, 1.7), (0.7, 9, 2.1), 30)
    return 0.25


def _fountain(x, y):
    stone = solid("#D5CCBA", 0.8, grime=0.35, bump=0.3)
    shapes.lathe(stone, [(2.3, 0), (2.35, 0.5), (2.5, 0.56), (2.5, 0.66), (2.1, 0.66), (2.05, 0.3)], (x, y, 0), 40, 35, caps=False)
    shapes.lathe(solid("#5FA3B8", 0.08), [(0.01, 0.5), (2.1, 0.5)], (x, y, 0), 40, caps=False)
    shapes.lathe(stone, [(0.4, 0.2), (0.22, 0.7), (0.2, 1.5), (0.9, 1.75), (0.95, 1.85), (0.2, 1.8), (0.14, 2.4), (0.42, 2.55), (0.05, 2.7)], (x, y, 0), 28, 40)


def _truck(x, y, turn=-24, canvas="#58643F"):
    """An army lorry with its canvas up."""

    def build():
        green, dark = solid("#4C5836", 0.7, grime=0.3), solid("#15181A", 0.4)
        shapes.slab(green, 5.6, 2.1, 0.3, 0, 0, 0.75)
        shapes.slab(green, 1.6, 2.1, 1.35, -2.1, 0, 0.95, bevel=0.08)
        shapes.slab(green, 0.9, 1.9, 0.8, -3.2, 0, 0.75, bevel=0.08)
        shapes.slab(dark, 0.9, 2.13, 0.55, -2.15, 0, 1.62)
        shapes.slab(dark, 0.05, 1.7, 0.55, -2.91, 0, 1.62)
        cloth = solid(canvas, 0.95, grime=0.3, bump=0.3)
        profile = [(1.08, 0), (1.08, 1.1), (0.8, 1.55), (0, 1.7), (-0.8, 1.55), (-1.08, 1.1), (-1.08, 0)]
        shapes.run(cloth, profile, (-1.2, 0, 1.05), (2.8, 0, 1.05))
        for px in (-2.9, 1.0, 2.2):
            props.wheel(px, -0.85, 0.52, 0.52)
            props.wheel(px, 1.12, 0.52, 0.52)

    props.group(build, (x, y, 0), turn)


def police_camp():
    """Unpaid officers sleep in front of the governor's palace."""
    stage.sky(props.NIGHT, 0.9, clouds=0.4, cloud_colour="#2A3A5C")
    shapes.ground(wet_paving("#55524E", 1.0, 0.5), 200)
    props.map_model("statehouse", (0, 22, 0), 24, 0)
    for x in (-8, 0, 8):
        stage.light("SPOT", (x, 11, 0.3), "#FFC98A", 1700, (x * 0.8, 21, 6), 0.4, 80, 0.8)
    for x, y, turn, tone in ((-6.2, 7.6, 12, "#2E5E9C"), (-2.7, 8.6, 5, "#2B568E"), (0.9, 8.6, -4, "#2E5E9C"), (4.4, 7.8, -10, "#2B568E")):
        props.group(lambda: props.tent(tone, lit="#FFCF90"), (x, y, 0), turn, 1.1)
    for x, turn, colour in ((-8.6, 62, "#2F6BFF"), (8.3, -62, "#2F6BFF")):
        props.map_model("police_car", (x, 6.0, 0), 4.6, turn)
        props.lamp((x, 5.2, 2.4), colour, 500, 0.2)
        shapes.slab(glow(colour, 12), 0.9, 0.3, 0.16, x, 6.0, 1.4)
    props.campfire(-0.4, 5.2, 420)
    for x, y, turn in ((-1.7, 5.4, 80), (-1.2, 6.3, 20), (0.9, 5.7, -70), (0.4, 6.5, -20), (3.1, 5.6, 30)):
        props.officer(x, y, turn, "police", armed=False, seed=int(x * 10) + 40)
    stage.camera((-0.6, -2.4, 1.8), (0.2, 9, 2.4), 28)
    return 0.6


def empty_lot():
    """A vacant block between houses, with a goal made of sticks and a developer's sign."""
    stage.sky(props.DAY, 0.8, clouds=0.7, cloud_colour="#FFFFFF", sun_side=50)
    props.sun("#FFE9C8", 4.2, (0.7, 0.8, -0.75))
    shapes.ground(props.earth("#7A6242", "#6F8440", 0.35), 200)
    _houses(-26, 15, ROW[:2])
    _houses(9.5, 15, ROW[3:5])
    for i, x in enumerate((-15, 0, 14)):
        buildings.office(x, 34, 13, 10, 20 + 6 * (i % 2), 50 + i, 0, 0.25)
    shapes.slab(solid("#9C5F45", 0.95, grime=0.5, bump=0.6), 24, 0.3, 2.3, -1, 15)
    rng = random.Random(8)
    weeds = solid("#5E7A34", 0.9)
    for _ in range(420):
        x, y = rng.uniform(-13, 13), rng.uniform(2.5, 14.6)
        if abs(x) < 3 and 5 < y < 11:
            continue
        tall = rng.uniform(0.12, 0.5)
        for _ in range(3):
            shapes.tube(weeds, [(x, y, 0), (x + rng.uniform(-0.2, 0.2), y + rng.uniform(-0.2, 0.2), tall)], 0.02, 4, 0.2)
    pole = solid("#D8D2C4", 0.8)
    for x in (-1.6, 1.6):
        shapes.slab(pole, 0.09, 0.09, 2.0, x, 12)
    shapes.slab(pole, 3.29, 0.09, 0.09, 0, 12, 1.95)
    shapes.lathe(solid("#F2EFE6", 0.5), [(0.001, 0), (0.09, 0.05), (0.11, 0.11), (0.09, 0.17), (0.001, 0.22)], (0.8, 7.0, 0), 16, 80)
    for x, y, turn, pose in ((-0.6, 7.6, -110, "wave"), (1.9, 6.4, 60, "cheer"), (-2.2, 5.2, -140, "stand"), (0.1, 11.4, 0, "cheer")):
        props.person(x, y, turn, pose, int(x * 10) + 40, size=0.7)
    _developer_sign(6.4, 8.6)
    stage.camera((-2.6, -2.4, 1.6), (1.0, 9, 1.9), 28)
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
    props.map_model("statehouse", (0, 24, 0), 26, 0)
    dark = flag_cloth(("#2A2A30", "#B23A2C", "#2A2A30"))
    props.flagpole(dark, -3.4, 11, 8.6, 3.8, -8, 3, 0.12)
    for x, turn in ((-4.9, 25), (-3.4, 5), (0.2, -15)):
        props.officer(x, 6.6, turn, "rebel", seed=int(x * 10) + 80)
    props.map_model("barricade", (6.6, 12, 0), 5, 10)
    for i in range(9):
        props.person(1.9 + i * 0.68, 6.4 + 0.12 * (i % 2), 90, "stand", i + 60)
    shapes.slab(solid("#6B4A2E", 0.8), 1.7, 0.8, 0.78, 8.7, 6.5)
    props.person(9.5, 6.6, -90, "stand", 71)
    stage.camera((-1.6, -3.2, 1.6), (0.9, 11, 3.6), 29)
    return 0.45


def mothers():
    """Two families of the war share a bench under a tree."""
    stage.sky(props.GOLDEN, 0.75, clouds=0.5, cloud_colour="#FFE2C4", sun_side=-50)
    props.sun("#FFD29A", 4.0, (0.9, 0.5, -0.5))
    shapes.ground(props.earth("#A58A66", "#8C8A5A", 0.4), 200)
    street.lawn(-6, 11, 9, 5, 2, 3500)
    street.lawn(7, 11.5, 9, 5, 3, 3500)
    buildings.cabildo(0, 40)
    jacaranda(-3.4, 8.4, 8.5, 5)
    plank, iron = solid("#7A4E2C", 0.7, grime=0.2), solid("#1D2422", 0.5, 0.6)
    for i in range(4):
        shapes.slab(plank, 5.0, 0.11, 0.05, 0.6, 5.7 + i * 0.14, 0.45)
    for i in range(3):
        shapes.box(plank, (5.0, 0.05, 0.11), (0.6, 5.62 - i * 0.03, 0.6 + i * 0.13), (10, 0, 0))
    for x in (-1.7, 0.6, 2.9):
        shapes.slab(iron, 0.07, 0.6, 0.45, x, 5.95)
    for i, (x, tone) in enumerate(((-1.3, "#8E3B45"), (-0.45, "#4B6A8C"), (0.45, "#5E7350"), (1.35, "#A77A3C"), (2.3, "#6A5480"))):
        props.group(lambda: _seated(0, 0, tone, i), (x, 6.0, 0), 180)
    shapes.box(solid("#F6F1E2", 0.8), (0.36, 0.02, 0.25), (3.0, 5.62, 0.6), (-12, 0, 6))
    for x, y, turn, kind in ((-2.6, 12.5, 15, "army"), (-1.6, 12.8, -10, "army"), (3.4, 12.4, 5, "rebel"), (4.4, 12.9, -12, "rebel")):
        props.officer(x, y, turn, kind, seed=int(x * 10) + 60)
    street.lamp_post(5.2, 7.6, 4.4, 1, strength=2)
    stage.camera((0.0, 1.0, 1.75), (0.7, 7.5, 1.15), 32)
    return 0.2


def _seated(x, y, dress, seed):
    """Somebody who sits with their hands on their knees."""
    cloth, skin = solid(dress, 0.9, sheen=0.4), solid(("#C68F6D", "#A56F4E", "#D9A585")[seed % 3], 0.6)
    hair = solid(("#D9D4CC", "#3A2A20", "#8F8A84")[seed % 3], 0.8)
    trousers = solid("#2B2E36", 0.9)
    shapes.lathe(cloth, [(0.17, 0), (0.18, 0.12), (0.15, 0.3), (0.19, 0.47), (0.12, 0.56), (0.05, 0.6)], (x, y, 0.5), 20, 80, scale=(1, 0.72, 1))
    shapes.lathe(skin, [(0.045, 0), (0.05, 0.08), (0.085, 0.13), (0.092, 0.21), (0.07, 0.3), (0.01, 0.33)], (x, y - 0.01, 1.07), 20, 80)
    shapes.lathe(hair, [(0.09, 0.0), (0.105, 0.09), (0.085, 0.18), (0.01, 0.22)], (x, y + 0.03, 1.21), 20, 80)
    if seed % 2 == 0:
        shapes.lathe(hair, [(0.01, 0), (0.06, 0.04), (0.06, 0.09), (0.01, 0.13)], (x, y + 0.12, 1.3), 14, 80)
    for side in (-1, 1):
        shapes.tube(trousers, [(x + side * 0.09, y, 0.56), (x + side * 0.1, y - 0.44, 0.54), (x + side * 0.1, y - 0.47, 0.06)], 0.075, 12, 0.7)
        shapes.tube(cloth, [(x + side * 0.19, y, 0.98), (x + side * 0.23, y - 0.1, 0.74), (x + side * 0.1, y - 0.34, 0.66)], 0.052, 10, 0.8)
        shapes.lathe(skin, [(0.001, 0), (0.045, 0.03), (0.001, 0.07)], (x + side * 0.09, y - 0.37, 0.64), 10, 80)
        shapes.slab(solid("#17130F", 0.5), 0.1, 0.25, 0.08, x + side * 0.1, y - 0.53)


SCENES = {
    "last_bus": last_bus,
    "candles": candles,
    "curfew": curfew,
    "arrest": arrest,
    "soldiers_in_square": soldiers_in_square,
    "police_camp": police_camp,
    "empty_lot": empty_lot,
    "another_flag": another_flag,
    "mothers": mothers,
}
