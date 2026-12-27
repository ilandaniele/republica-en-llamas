"""Where a game can begin today: one wide picture for each starting point."""

import math
import random
from pathlib import Path

import bpy

from .. import city, desk, shapes, stage
from ..shading import flag_cloth, glow, solid, wet_paving
from ..wheels import _shell, _wheel
from . import eras, extras, folk, props
from .cartel import _thug
from .globe import AMBER, official
from .neighbours import _wheat
from .rails import _track
from .sirens import GREY_SEA, _red_phone
from .vivid import choppy_water

EARTH = Path(__file__).resolve().parents[4] / "apps/web/public/textures/earth.webp"


def default():
    """The exchange is shut, the line on the big screen falls and a broker holds his head."""
    stage.sky(props.NIGHT, 0.4)
    extras.room(17, 14, 7.5, "#3E4A62", solid("#4A4650", 0.2, grime=0.15, coat=0.4), "#262C3A")
    shapes.slab(solid("#0C1018", 0.4), 13.4, 0.2, 5.1, 0, 13.6, 1.75, bevel=0.05)
    grid = glow("#1E3A5A", 0.9)
    for i in range(6):
        shapes.slab(grid, 12.6, 0.02, 0.03, 0, 13.47, 2.2 + i * 0.85)
    for i in range(12):
        shapes.slab(grid, 0.03, 0.02, 4.5, -6.05 + i * 1.1, 13.47, 2.0)
    values = (6.0, 6.25, 5.7, 5.95, 5.2, 5.45, 4.7, 4.85, 3.9, 3.3, 3.45, 2.5, 2.15)
    points = [(-6.0 + i * 0.96, 13.4, z) for i, z in enumerate(values)]
    shapes.tube(glow("#FF3A2A", 6), points, 0.1, 8)
    extras.arrow(glow("#FF3A2A", 6), (5.1, 2.6), (5.95, 2.0), 13.36, 0.1)
    for x in (-7.2, 7.2):
        shapes.lathe(solid("#8A8494", 0.6, grime=0.2), [(0.6, 0), (0.6, 0.3), (0.42, 0.5), (0.38, 6.6), (0.6, 7.0), (0.6, 7.5)], (x, 11, 0), 24)
    props.lamp((0, 11.8, 4.2), "#FF5A48", 520, 2.0)
    wood = desk.wood("#3A2418", "#6E4630", 0.35)
    for x, y in ((-4.6, 8.4), (0, 8.8), (4.6, 8.4), (-4.4, 5.4), (4.4, 5.4)):
        shapes.slab(wood, 2.7, 0.9, 0.95, x, y, bevel=0.03)
        for k in (-0.7, 0.7):
            shapes.box(solid("#14181F", 0.4), (1.1, 0.08, 0.68), (x + k, y + 0.1, 1.42), (0, 0, k * 14), 0.02)
            shapes.box(glow("#1E2E44", 0.7), (1.0, 0.02, 0.58), (x + k, y + 0.04, 1.42), (0, 0, k * 14))
    props.group(lambda: (shapes.slab(solid("#8A3A2E", 0.6), 0.6, 0.6, 0.12, 0, 0, 0.42, bevel=0.04), shapes.slab(solid("#8A3A2E", 0.6), 0.6, 0.1, 0.7, 0, 0.3, 0.5, bevel=0.04), shapes.slab(solid("#2A2E36", 0.5), 0.1, 0.1, 0.42)), (0.0, 5.45, 0))
    broker = dict(top="shirt", colour="#D8E4F0", trousers="#2E3650", hair="short", hair_colour="#3A2418", beard=False, old=False, glasses=False)
    folk.person(0.0, 5.4, 0, "seat", 3, 0.06, mood="scared", height=1.06, lean=26, head=(22, 0, 0), hands={-1: (-0.15, -0.36, 1.24), 1: (0.15, -0.36, 1.24)}, elbows={-1: (-1, -0.3, -0.7), 1: (1, -0.3, -0.7)}, grip={-1: "open", 1: "open"}, gear=("tie",), **broker)
    rng = random.Random(8)
    for _ in range(80):
        x, y = rng.uniform(-6, 6), rng.uniform(2.6, 9)
        if abs(x) > 0.5 or y < 4.2:
            shapes.box(solid(rng.choice(("#F4F1E8", "#E8E0CC", "#C8DCEC")), 0.9), (0.24, 0.32, 0.008), (x, y, 0.012), (0, 0, rng.uniform(0, 180)))
    props.flagpole(flag_cloth(), -6.3, 9.8, 5.2, 1.8, 0, 3, 0.8)
    folk.officer(5.6, 7.0, -30, "police", False, 5, "crossed", mood="calm")
    stage.light("SPOT", (0.6, 2.0, 6.6), "#FFE4C0", 1900, (0, 5.4, 0.8), 0.3, 44, 0.7, visible=False)
    stage.light("AREA", (0, 6.5, 7.2), "#8EB0F0", 900, (0, 8, 0), 6, visible=False)
    extras.fill("#B8C8F0", 420, 5)
    stage.camera((0.0, -0.9, 1.95), (0.0, 8, 2.65), 28)
    return 0.75


def _stack(x, y, columns, levels, seed, turn=0.0):
    """Containers in a pile, with ribs, long side to the camera."""
    rng = random.Random(seed)

    def build():
        for column in range(columns):
            for level in range(levels - (column + seed) % 2):
                tone = solid(rng.choice(extras.BOXES), 0.55, 0.2, grime=0.35)
                left = column * 6.2
                shapes.slab(tone, 6.0, 2.4, 2.5, left, 0, level * 2.55)
                for i in range(14):
                    shapes.slab(tone, 0.14, 0.1, 2.2, left - 2.75 + i * 0.423, -1.2, level * 2.55 + 0.15)

    props.group(build, (x, y, 0), turn)


def _gantry(tone, height=17.0, reach=15.0):
    """A quay crane whose arm goes out towards +X over the water."""
    steel, dark = solid(tone, 0.45, 0.2, coat=0.3, grime=0.15), solid("#2A3038", 0.5)
    for y in (-3, 3):
        for x in (-7, 0):
            shapes.slab(steel, 0.75, 0.75, height, x, y)
        shapes.tube(steel, [(-7, y, 1), (0, y, height * 0.55)], 0.2, 6)
        shapes.slab(steel, 7.7, 0.6, 0.8, -3.5, y, height * 0.55)
        shapes.slab(steel, reach + 14, 0.5, 0.9, (reach - 14) / 2, y * 0.4, height)
        shapes.tube(steel, [(0, y, height), (-0.6, y * 0.4, height + 7)], 0.28, 6)
        shapes.tube(steel, [(-0.6, y * 0.4, height + 7), (reach * 0.9, y * 0.4, height + 0.8)], 0.13, 6)
        shapes.tube(steel, [(-0.6, y * 0.4, height + 7), (-12, y * 0.4, height + 0.8)], 0.13, 6)
    for x in (-7, 0):
        shapes.slab(steel, 0.6, 6.7, 0.8, x, 0, height - 0.6)
    for i in range(10):
        shapes.slab(steel, 0.25, 2.6, 0.3, -12 + i * (reach + 11) / 9, 0, height + 0.2)
    shapes.slab(solid("#E8E4D8", 0.6), 4.0, 3.2, 2.6, -9, 0, height + 0.9, bevel=0.05)
    hook = reach * 0.66
    shapes.slab(solid("#E8E4D8", 0.6), 1.6, 1.8, 1.6, hook - 1.6, 0, height - 1.8, bevel=0.05)
    for y in (-0.9, 0.9):
        shapes.tube(dark, [(hook, y, height), (hook, y, height - 6)], 0.06, 5)
    shapes.slab(solid(tone, 0.55, grime=0.3), 5.0, 2.4, 2.4, hook, 0, height - 8.6)
    for i in range(11):
        shapes.slab(solid(tone, 0.55, grime=0.3), 0.14, 0.1, 2.1, hook - 2.2 + i * 0.44, -1.2, height - 8.45)


def trade_war():
    """Two giant cranes face each other over a small ship with the Argentine flag."""
    stage.sky(props.GOLDEN, 0.75, clouds=0.8, cloud_colour="#E8A890", sun_side=0)
    props.sun("#FFD8A8", 3.6, (0.45, 0.85, -0.6))
    choppy_water(260.0, 520, ("#1E3E54", "#2A5268", "#3A6A80", "#4E8498", "#A8CCD0", "#E8F0EC"))
    stone = solid("#9A948C", 0.9, grime=0.35, bump=0.3)
    for side, tone in ((-1, "#C8322C"), (1, "#2A5EB0")):
        shapes.slab(stone, 40, 60, 3.0, side * 34, 44, -1.4)
        props.group(lambda: _gantry(tone, 17, 12.4), (side * 17.4, 32, 1.6), 0 if side < 0 else 180)
        props.group(lambda: _stack(0, 0, 4, 3, 4 + side), (side * 34 - 9.3, 40, 1.6))
        props.group(lambda: _stack(0, 0, 4, 4, 7 + side), (side * 38 - 9.3, 47, 1.6))
        for i in range(8):
            shapes.lathe(solid("#23262C", 0.9), [(0.4, 0), (0.55, 0.1), (0.55, 0.5), (0.4, 0.6)], (side * 13.8, 18 + i * 4, 0.6), 14, rotation=(0, side * 90, 0))

    def ship():
        extras.hull("#2E5E8A", 13, 1.7, 1.9)
        white = solid("#F4F1E8", 0.6)
        shapes.slab(white, 2.4, 2.6, 2.3, 4.0, 0, 1.9, bevel=0.08)
        shapes.slab(solid("#1E2A34", 0.2), 2.44, 2.2, 0.5, 4.0, 0, 3.2)
        shapes.lathe(solid("#D8702E", 0.5), [(0.4, 0), (0.36, 1.1)], (4.9, 0, 4.2), 16)
        for i, tone in enumerate(("#E0A02E", "#74ACDF", "#F4F1E8", "#4E8A5E")):
            shapes.slab(solid(tone, 0.6, grime=0.2), 1.75, 2.2, 1.2, -3.9 + i * 1.9, 0, 1.9)
        shapes.tube(solid("#C9CDD2", 0.4, 0.8), [(3.2, 0, 4), (3.2, 0, 8.4)], 0.06, 6)
        shapes.banner_cloth(flag_cloth(), 3.4, 2.1, (3.2, 0, 6.2), (0, 0, 0), 0.16, 3, 0.1)

    props.group(ship, (0.0, 21, 0.1), 24)
    extras.fill("#FFD8B8", 300, 5)
    stage.camera((0.0, -5.0, 3.4), (0.0, 26, 8.6), 27)
    return 0.15


def cartel():
    """At night in a river port, armed men wait by their pickups next to the containers."""
    stage.sky(props.NIGHT, 0.9, clouds=0.5, cloud_colour="#2E3E5E")
    shapes.ground(wet_paving("#4A4E58", 0.2, 0.6), 60)
    shapes.slab(solid("#16283E", 0.06), 300, 120, 0.05, 0, 86, 0.0)
    for x, y, turn, colour in ((-3.9, 7.8, 34, "#B8322A"), (4.1, 7.9, -34, "#D8D2C4")):
        props.group(lambda: extras.pickup(colour, 5.0), (x, y, 0), turn)
    _stack(-15.5, 13.5, 2, 3, 3)
    _stack(9.2, 13.5, 2, 3, 6)
    props.group(lambda: extras.container_ship(38, 4, 4, "#5A3038", 5, 2), (2, 40, 0), 6)
    props.group(lambda: _gantry("#C8832E", 13, 9), (-13, 34, 0), 24)
    rng = random.Random(7)
    lights = glow("#FFD48A", 6)
    for _ in range(46):
        shapes.box(lights, (0.4, 0.1, 0.4), (rng.uniform(-90, 90), 125, rng.uniform(1.5, 5)))
    for x in (-6.8, 6.6):
        shapes.tube(solid("#3A4048", 0.5), [(x, 12, 0), (x, 12, 6.6), (x - math.copysign(1.4, x), 11.6, 6.8)], 0.08, 6)
        shapes.box(glow("#FFC878", 8), (0.7, 0.3, 0.1), (x - math.copysign(1.4, x), 11.6, 6.7))
        stage.light("SPOT", (x - math.copysign(1.4, x), 11.4, 6.6), "#FFBE70", 3200, (x * 0.5, 8, 0), 0.4, 80, 0.6, visible=False)
    for x, y, turn, pose, seed, colour, gear in ((-1.75, 5.2, 20, "hold", 2, "#2A2E38", ("rifle", "mask")), (-0.35, 5.9, 0, "crossed", 5, "#5A2A2E", ("shades",)), (1.2, 5.1, -14, "hold", 7, "#2E3A34", ("rifle", "bandana")), (2.4, 5.9, -24, "phone", 4, "#3A3040", ("phone",)), (-5.2, 5.4, 36, "lookout", 8, "#2A3040", ("rifle", "mask"))):
        _thug(x, y, turn, pose, seed, colour, gear=gear)
    _thug(-2.9, 9.6, 30, "hold", 9, "#23262E", z=0.75, gear=("rifle", "mask"))
    for x, y, z in ((0.1, 4.4, 0), (0.85, 4.25, 0), (0.45, 4.35, 0.46)):
        props.crate(x, y, z, (0.7, 0.5, 0.45), 6, "#8A6238")
    props.flagpole(flag_cloth(), 8.0, 10.6, 6.6, 2.2, 0, 3, 0.4)
    stage.light("AREA", (0, 26, 9), "#5A8AE0", 900, (0, 8, 1), 10, visible=False)
    stage.light("SPOT", (0.5, 0.5, 6.0), "#FFD0A0", 1100, (0, 6.4, 1.0), 0.5, 70, 0.8, visible=False)
    extras.fill("#9AB0E8", 420, 5)
    stage.camera((0.0, -1.4, 1.75), (0.0, 9, 2.6), 28)
    return 1.0


def split():
    """Two flags, one road: soldiers and rebels look at each other over the barricade."""
    stage.sky(props.DUSK, 0.75, clouds=0.8, cloud_colour="#8A5A6A", sun_side=8)
    props.sun("#FFB88A", 2.6, (0.2, 0.8, -0.5))
    shapes.ground(props.earth("#7A6844", "#A08C5A", 0.3, 0.7), 500)
    shapes.slab(solid("#5E5C5E", 0.85, grime=0.3, bump=0.2), 200, 8.6, 0.05, 0, 6.2)
    for i in range(18):
        if abs(i * 3 - 25.5) > 2:
            shapes.slab(solid("#F2C230", 0.7), 1.6, 0.16, 0.02, i * 3 - 25.5, 6.2, 0.05)
    for y, columns in ((3.7, 3), (5.4, 3), (7.1, 3), (8.8, 3)):
        extras.sandbags(0.0, y, 90, columns, 4)
    tyre = solid("#1E2024", 0.95)
    for i, (x, y, z) in enumerate(((-0.55, 3.2, 0), (0.45, 3.1, 0), (-0.05, 3.15, 0.26), (0.5, 4.6, 0), (-0.6, 6.2, 0), (0.6, 7.9, 0))):
        shapes.lathe(tyre, [(0.24, 0), (0.42, 0.02), (0.46, 0.13), (0.42, 0.24), (0.24, 0.26)], (x, y, z), 20)
    shapes.tube(solid("#6A4A30", 0.9), [(-0.9, 5.0, 0.2), (0.7, 4.5, 1.9)], 0.08, 6)
    shapes.tube(solid("#6A4A30", 0.9), [(0.9, 6.0, 0.2), (-0.6, 5.6, 2.0)], 0.08, 6)
    for side, cloth in ((-1, flag_cloth()), (1, flag_cloth(AMBER))):
        shapes.tube(solid("#C9CDD2", 0.4, 0.7), [(side * 2.2, 8.6, 0), (side * 2.2, 8.6, 6.0)], 0.05, 8)
        wide = 2.9
        shapes.banner_cloth(cloth, wide, 1.8, (2.2 if side > 0 else -2.2 - wide, 8.6, 4.1), (0, 0, 0), 0.12, 4, 0.1)
    soldiers = ((-1.75, 4.2, "hold"), (-2.8, 4.9, "aim"), (-1.7, 6.0, "aim"), (-3.9, 4.3, "hold"), (-3.0, 6.7, "hold"), (-4.6, 5.9, "stand"), (-4.0, 7.8, "hold"))
    for i, (x, y, pose) in enumerate(soldiers):
        folk.officer(x, y, 84, "army", True, i + 2, pose, mood="angry")
        folk.officer(-x, y + 0.1, -84, "rebel", True, i + 11, pose, mood="angry")
    props.group(lambda: extras.tank(), (-8.6, 13.5, 0), 62)
    props.group(lambda: extras.pickup("#B8702E", 2.0), (7.4, 12.5, 0), -58)
    props.fire_drum(-5.2, 9.6)
    props.fire_drum(5.2, 9.6)
    props.hills(160, 14, "#6A5A72", 5)
    for x, y in ((-15, 26), (16, 28), (-22, 38), (24, 42)):
        city.tree(x, y, 7, int(x) + 40)
    extras.fill("#FFD0B0", 300, 5)
    stage.camera((0.0, -1.6, 1.9), (0.0, 9, 2.6), 27)
    return 0.35


def _lighthouse(x, y, z, height=11.0):
    """A striped tower with its lamp lit and one beam."""
    red, white = solid("#C8322C", 0.6, grime=0.2), solid("#F0ECE0", 0.7, grime=0.25)
    step = height / 7
    for i in range(7):
        wide, thin = 1.5 - i * 0.09, 1.5 - (i + 1) * 0.09
        shapes.lathe(white if i % 2 else red, [(wide, 0), (thin, step)], (x, y, z + i * step), 26, caps=False)
    top = z + height
    dark = solid("#23262C", 0.5)
    shapes.lathe(dark, [(0.001, 0), (1.3, 0), (1.3, 0.25), (0.001, 0.25)], (x, y, top), 24)
    shapes.lathe(glow("#FFE9A8", 14), [(0.6, 0), (0.6, 1.3)], (x, y, top + 0.25), 18).pass_index = 1
    shapes.lathe(red, [(0.95, 0), (0.001, 0.9)], (x, y, top + 1.55), 20)
    props.lamp((x, y - 2, top + 1), "#FFE0A0", 1500, 0.6)


def malvinas():
    """Grey warships off windy islands, with a lighthouse and sentries on the coast."""
    stage.sky([(0.45, "#10161E"), (0.5, "#C8C4AC"), (0.54, "#7E8A94"), (0.65, "#3E4C5E"), (1.0, "#121826")], 0.62, clouds=1.0, cloud_colour="#2C3646", sun_side=-10, sun_glow="#F0DCA0")
    props.group(lambda: choppy_water(300.0, 560, GREY_SEA), (0, 0, -3.2))
    turf = props.earth("#5E6238", "#8A8450", 0.4, 1.0)
    rock = solid("#5A5E62", 0.95, grime=0.4, bump=0.6)
    shapes.slab(turf, 60, 11.5, 5, 0, 2.6, -5.0)
    rng = random.Random(5)
    for i in range(34):
        eras.ball(rock, -17 + i * 1.05, 8.3 + rng.uniform(-0.4, 0.4), -0.5 + rng.uniform(-0.2, 0.1), rng.uniform(0.5, 0.95), 0.7)
    for x, y, wide, tall in ((-34, 62, 26, 9), (-20, 68, 16, 6), (44, 92, 30, 10)):
        eras.ball(solid("#4E5648", 0.95, bump=0.6), x, y, -4.4, wide, tall / wide)
    _lighthouse(-19, 48, 1.6, 12)
    for x, y, length, turn in ((9, 40, 25, 12), (30, 62, 25, 8), (-1, 88, 25, 10)):
        props.map_model("destroyer", (x, y, -3.1), length, turn)
    folk.officer(-2.7, 5.2, 150, "army", True, 3, "hold", gear=("army_helmet", "backpack", "rifle"))
    folk.officer(-1.5, 5.6, 165, "army", False, 6, "point", gear=("army_helmet",))
    folk.officer(2.9, 4.7, -14, "army", True, 8, "hold", mood="worried", gear=("army_helmet", "rifle", "scarf"))
    extras.sandbags(-2.3, 6.4, 0, 6, 3)
    extras.sandbags(3.6, 5.8, -12, 5, 3)
    props.flagpole(flag_cloth(), 0.75, 6.6, 5.4, 2.5, 0, 6, 0.0)
    straw = solid("#C8B870", 0.9)
    for _ in range(46):
        x, y = rng.uniform(-7, 7), rng.uniform(2.6, 7.6)
        for k in range(3):
            shapes.tube(straw, [(x + k * 0.07, y, 0), (x + k * 0.1 + 0.16, y, 0.2), (x + k * 0.12 + 0.42, y, 0.26 + k * 0.05)], 0.028, 4, 0.3)
    stage.light("SUN", (-6, 20, 14), "#F0E0B8", 1.6, (0, 0, 0), 6)
    extras.fill("#C8D4E8", 380, 5)
    stage.camera((0.0, -2.0, 1.9), (0.0, 12, 2.7), 27)
    return 0.15


def _land():
    """The cells of a coarse world map that are land, from the texture of the game globe."""
    image = bpy.data.images.load(str(EARTH), check_existing=True)
    wide, tall = image.size
    pixels = image.pixels[:]
    for row in range(4, 42):
        for column in range(110):
            at = (tall - 1 - int((row + 0.5) * tall / 50)) * wide + int((column + 0.5) * wide / 110)
            red, green, blue = pixels[at * image.channels : at * image.channels + 3]
            if red + green > 1.15 * blue and red > 0.7 * blue:
                yield column, row


def _light_map(y, low, width):
    """The world made of small lamps, with Argentina brighter than the rest."""
    step = width / 110
    spots = {"world": [], "home": []}
    for column, row in _land():
        home = 33 <= column <= 37 and 31 <= row <= 40
        spots["home" if home else "world"].append((-width / 2 + (column + 0.5) * step, low + (42 - row) * step))
    for name, material, half in (("world", glow("#2E9AB0", 1.6), 0.33), ("home", glow("#A8DCFF", 7), 0.46)):
        verts, faces = [], []
        for x, z in spots[name]:
            base = len(verts)
            verts += [(x + a * half * step, y, z + b * half * step) for a, b in ((-1, -1), (1, -1), (1, 1), (-1, 1))]
            faces.append((base, base + 1, base + 2, base + 3))
        shapes.place(shapes.mesh_from(verts, faces), material).pass_index = 1


def brink():
    """A dark command room: the world in lamps on the wall and a red telephone on the table."""
    stage.sky(props.NIGHT, 0.3)
    extras.room(17, 11, 6.6, "#26303E", solid("#2E343E", 0.2, coat=0.4), "#1A202A")
    shapes.slab(solid("#080E16", 0.5), 13.0, 0.16, 4.7, 0, 10.8, 1.5, bevel=0.06)
    _light_map(10.68, 1.6, 11.4)
    alarm = glow("#FF3A28", 4)
    for start, end, lift in (((-3.3, 4.55), (2.3, 4.75), 0.75), ((0.5, 4.8), (-2.7, 4.1), 1.0), ((3.5, 4.3), (-3.9, 4.5), 1.2)):
        arc = [(start[0] + (end[0] - start[0]) * t / 16, 10.6, start[1] + (end[1] - start[1]) * t / 16 + lift * math.sin(math.pi * t / 16)) for t in range(17)]
        shapes.tube(alarm, arc, 0.03, 6).pass_index = 1
        for x, z in (start, end):
            shapes.lathe(alarm, [(0.001, 0), (0.12, 0)], (x, 10.58, z), 20, rotation=(90, 0, 0), caps=False)
    table = desk.wood("#2E1C14", "#5E3C2A", 0.2)
    shapes.slab(table, 7.4, 2.0, 0.12, 0, 4.2, 0.82, bevel=0.03)
    shapes.slab(solid("#1E1614", 0.6), 6.4, 1.2, 0.82, 0, 4.3)
    props.group(lambda: _red_phone(0, 0, 0), (0.0, 3.75, 0.94), 6, 2.0)
    stage.light("SPOT", (0.2, 2.6, 5.4), "#FFE4C8", 620, (0, 3.8, 1.0), 0.15, 24, 0.4, visible=False)
    for x in (-1.7, 1.9):
        shapes.box(solid("#F4F1E8", 0.9), (0.5, 0.36, 0.012), (x, 3.7, 0.95), (0, 0, x * 6))
    for x, y, turn, pose, seed, colour in ((-2.7, 5.4, 28, "lookout", 3, "#4E5E44"), (2.7, 5.4, -28, "phone", 6, "#3A4A70")):
        folk.person(x, y, turn, pose, seed, mood="worried", top="jacket", colour=colour, lining="#D8D0B0", trousers=colour, gear=("medals", "tie") if pose != "phone" else ("phone", "medals"), hair="short", beard=False)
    official(-1.25, 5.8, 14, "hips", 8, "#3E4860", mood="scared", gear=("tie",))
    official(1.2, 5.9, -10, "hold", 4, "#5A3A4A", mood="scared", gear=())
    props.flagpole(flag_cloth(), -5.0, 8.4, 4.4, 1.7, 0, 3, 0.75)
    for side in (-1, 1):
        stage.light("SPOT", (side * 3.0, 2.0, 5.2), "#FFD0A0", 1300, (side * 2.0, 5.5, 1.5), 0.3, 44, 0.7, visible=False)
    extras.fill("#9AB8E0", 220, 5)
    stage.camera((0.0, -0.4, 2.0), (0.0, 6, 2.05), 28)
    return 0.45


def _ambulance():
    """An ambulance that looks at -Y: white, with a red band, a cross and blue lamps."""
    white, red, glass = solid("#F4F4F0", 0.3, coat=0.6), solid("#D8322A", 0.5), solid("#1E2E3E", 0.1, coat=0.6)
    _shell(white, [(-2.6, 0.45), (-2.7, 0.95), (-2.35, 1.3), (-1.55, 1.42), (-0.95, 2.2), (-0.7, 2.5), (2.6, 2.5), (2.65, 0.45)], 1.02, 0.08)
    shapes.slab(red, 2.07, 3.2, 0.26, 0, 1.0, 1.05)
    shapes.box(glass, (1.7, 0.05, 0.95), (0, -1.32, 1.82), (-37, 0, 0))
    for side in (-1, 1):
        shapes.box(glass, (0.03, 0.85, 0.6), (side * 1.02, -0.45, 1.8))
        for size in ((0.05, 0.2, 0.66), (0.05, 0.66, 0.2)):
            shapes.box(red, size, (side * 1.03, 1.35, 1.85))
        for y in (-1.7, 1.75):
            _wheel(side * 1.06, y, 0.42, 0.26)
        shapes.box(glow("#FFF0C8", 5), (0.34, 0.06, 0.2), (side * 0.68, -2.68, 0.98))
        shapes.box(glow("#3E8AFF", 9), (0.5, 0.26, 0.17), (side * 0.45, -0.5, 2.6)).pass_index = 1
    for size in ((0.13, 0.03, 0.4), (0.4, 0.03, 0.13)):
        shapes.box(red, size, (0, -1.95, 1.39), (-76, 0, 0))
    shapes.slab(solid("#2A2E34", 0.6), 1.9, 0.1, 0.28, 0, -2.68, 0.5)


def epidemic():
    """Tents in front of a hospital, masks on every face and an ambulance with its lamps on."""
    stage.sky([(0.45, "#4A5054"), (0.5, "#E8D8C0"), (0.56, "#B8BCC0"), (0.7, "#7E94AC"), (1.0, "#4A668E")], 0.7, clouds=0.9, cloud_colour="#B8BCC4")
    shapes.ground(wet_paving("#7A7C80", 0.3, 0.5), 200)
    wall, trim = solid("#D8D4C4", 0.85, grime=0.3), solid("#6EA8B0", 0.6)
    shapes.slab(wall, 30, 8, 11, 0, 21)
    for floor in range(3):
        shapes.slab(trim, 30.2, 0.2, 0.3, 0, 16.95, 3.5 + floor * 2.5)
        for i in range(12):
            if abs(i - 5.5) > 1.2 or floor:
                shapes.slab(glow("#FFE4A8", 1.5) if (i * 5 + floor * 3) % 4 else solid("#2E3E4E", 0.2), 1.5, 0.1, 1.4, -13.5 + i * 2.45, 16.94, 4.3 + floor * 2.5)
    shapes.slab(glow("#EAF6FF", 2.0), 4.4, 0.1, 2.7, 0, 16.94, 0.2)
    for x in (-1.1, 0, 1.1):
        shapes.slab(solid("#4A5258", 0.5), 0.1, 0.12, 2.7, x, 16.86, 0.2)
    shapes.slab(solid("#F4F1E8", 0.6), 7.4, 3.4, 0.4, 0, 15.6, 3.1, bevel=0.05)
    for x in (-3.3, 3.3):
        shapes.slab(solid("#F4F1E8", 0.6), 0.3, 0.3, 3.1, x, 14.2)
    shapes.slab(solid("#F8F8F4", 0.6), 2.5, 0.2, 2.5, 0, 14.0, 3.6, bevel=0.05)
    for size in ((0.55, 0.06, 1.8), (1.8, 0.06, 0.55)):
        shapes.box(glow("#E8281E", 1.1), size, (0, 13.86, 4.85))
    props.flagpole(flag_cloth(), 5.6, 13.0, 7.4, 2.4, 0, 3, 0.25)
    for x, y, turn in ((-5.2, 9.6, 14), (-7.6, 12.0, 14), (5.7, 10.6, -14)):
        props.group(lambda: props.tent("#F2F0E8", 3.4, 4.0, 2.6, "#FFE0A8"), (x, y, 0), turn)
        for size in ((0.12, 0.03, 0.42), (0.42, 0.03, 0.12)):
            shapes.box(solid("#D8322A", 0.6), size, (x, y - 0.12, 2.35), (0, 0, turn))
    props.group(_ambulance, (3.0, 8.8, 0), -34)
    props.lamp((2.4, 7.6, 3.4), "#4E90FF", 160, 0.3)
    nurse = dict(top="tee", colour="#4EA0A8", trousers="#3E8A92", beard=False, old=False)
    folk.person(-1.1, 4.7, 24, "hold", 3, mood="worried", hair="bun", gear=("medical_mask", "stethoscope", "gloves"), **nurse)
    folk.person(0.55, 5.9, -20, "halt", 6, mood="worried", hair="short", gear=("medical_mask", "gloves"), **nurse)
    for i, (x, y, turn, pose) in enumerate(((-2.2, 5.0, 70, "crossed"), (-3.1, 5.5, 60, "mourn"), (-4.0, 6.1, 56, "hold"), (-4.9, 6.8, 50, "phone"), (1.9, 4.6, -36, "crossed"), (3.2, 5.0, -44, "hold"), (-1.0, 9.6, 0, "stand"), (0.8, 11.2, 0, "walk"), (-2.2, 11.4, 10, "rest"))):
        folk.person(x, y, turn - 24, pose, i + 2, mood="worried", beard=False, gear=("medical_mask",) + (("scarf",) if i % 3 == 0 else ()))
    folk.put(-1.75, 4.2, 30, folk.child(1, mood="worried", colour="#F2C230", gear=("medical_mask",)), "stand")
    props.barricade(1.4, 7.4, 0)
    extras.fill("#FFE8D4", 270, 5)
    stage.camera((0.0, -1.5, 1.8), (0.0, 9, 2.55), 28)
    return 0.3


def _grain_wagon(x, tone):
    """A hopper wagon full of wheat, along X."""
    body = solid(tone, 0.55, 0.2, grime=0.3)
    shapes.slab(body, 7.0, 2.6, 2.0, x, 0, 1.2, bevel=0.06)
    for i in range(8):
        shapes.slab(body, 0.14, 0.12, 1.9, x - 3.2 + i * 0.914, -1.34, 1.25)
    shapes.lathe(solid("#F2C24A", 0.9, bump=0.5), [(1.2, 0), (0.7, 0.5), (0.001, 0.7)], (x, 0, 3.15), 22, scale=(2.8, 1, 1))
    for px in (-2.5, -1.6, 1.6, 2.5):
        props.wheel(x + px, -0.95, 0.75, 0.42)


def tailwind():
    """A golden harvest: trucks and a freight train carry it to the port under the sun."""
    stage.sky(props.DAY, 0.9, clouds=0.6, cloud_colour="#FFFFFF", sun_side=24)
    props.sun("#FFE2A8", 4.6, (-0.4, 0.8, -0.6))
    shapes.ground(props.earth("#C89A3E", "#E0B452", 0.3, 0.6), 900)
    shapes.slab(solid("#3E86B0", 0.08), 600, 260, 0.04, 0, 190)
    _wheat(7.2, 12.5, 8000)
    shapes.slab(solid("#8A7E70", 0.9, grime=0.3), 200, 4.6, 0.06, 0, 17.0)
    for x, turn in ((-7.0, 84), (1.8, 86), (10.6, 84)):
        props.map_model("grain_truck", (x, 17.0, 0.05), 6.8, turn)

    def train():
        _track(0)
        for i in range(9):
            _grain_wagon(6.8 + i * 7.6, ("#B8452E", "#3E6EA8", "#4E8A5E")[i % 3])
        nose = solid("#74ACDF", 0.35, coat=0.6)
        shapes.slab(nose, 8.4, 2.7, 2.6, -1.8, 0, 1.2, bevel=0.15)
        shapes.slab(solid("#F4F1E8", 0.4), 8.44, 2.74, 0.6, -1.8, 0, 2.2)
        shapes.slab(solid("#1E2A34", 0.2), 1.4, 2.76, 0.7, -4.6, 0, 2.95)
        for px in (-5, -4, 0.4, 1.4):
            props.wheel(px, -0.95, 0.8, 0.46)

    props.group(train, (-13, 26, 0.1), -4)
    for i in range(5):
        shapes.lathe(solid("#E4E0D4", 0.6, grime=0.2), [(2.4, 0), (2.4, 11), (1.2, 12.6), (0.001, 12.8)], (15 + i * 5.2, 56, 0), 24)
    shapes.slab(solid("#C8C0AC", 0.7), 27, 2.2, 1.6, 25, 56, 13.4)
    shapes.slab(solid("#C8C0AC", 0.7), 4, 4, 18, 11, 57)
    props.group(lambda: extras.container_ship(44, 5, 5, "#B8452E", 3, 2), (-20, 72, 0), 5)
    props.group(lambda: _gantry("#E0A02E", 15, 11), (-3, 66, 0), 180)
    farmer = dict(top="shirt", colour="#C8452E", trousers="#3E5A8A", beard=True, old=False, hair="short")
    folk.person(-2.9, 6.6, 18, "hips", 5, mood="glad", gear=("beret", "kerchief"), **farmer)
    folk.person(-1.5, 6.9, -8, "wave", 9, mood="glad", hair="long", beard=False, old=False, top="shirt", colour="#F4F1E8", trousers="#5E7E9E", gear=())
    props.flagpole(flag_cloth(), 2.6, 8.0, 6.6, 2.6, 0, 3, 0.05)
    extras.fill("#FFE8C0", 320, 4.6)
    stage.camera((0.0, -1.8, 3.6), (0.0, 12, 3.7), 28)
    return 0.05


SCENES = {
    "start_default": default, "start_cartel": cartel, "start_split": split, "start_malvinas": malvinas,
    "start_brink": brink, "start_epidemic": epidemic, "start_tailwind": tailwind, "start_trade_war": trade_war,
}
