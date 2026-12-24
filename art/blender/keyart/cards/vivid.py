"""Pictures told by people up close: faces, gestures and a city full of detail behind them."""

import math
import random

import bpy
import numpy as np

from .. import buildings, city, shapes, stage, street, wheels
from ..cast import Look, figure
from ..cast.clay import Clay, fabric, part
from ..shading import glow, grey, new, solid, surface, wet_paving
from . import props

ARMY = dict(top="shirt", colour="#66743F", lining="#4E5A30", trousers="#59663A", shoes="#1B1612")
POLICE = dict(top="shirt", colour="#4470B0", lining="#E8ECF2", trousers="#243660", shoes="#12151C")
RESCUE = dict(top="shirt", colour="#D9481C", lining="#2A2D33", trousers="#D9481C", shoes="#1B1D22", hair="none")
NEIGHBOURS = (
    Look(hair="long", hair_colour="#5A2A18", brow_colour="#3A1A10", colour="#B8506A", mood="worried", build=0.92, height=0.95, seed=3),
    Look(hair="curly", beard=True, colour="#4E7A4A", mood="scared", seed=4),
    Look(hair="bald", hair_colour="#E2DED6", brow_colour="#C9C4BA", old=True, glasses=True, top="shirt", colour="#C9A25A", mood="worried", seed=5),
    Look(hair="bun", hair_colour="#D8D2C8", brow_colour="#B0A89C", old=True, top="hoodie", colour="#8A6AA8", mood="scared", build=0.98, height=0.92, seed=6),
    Look(hair="messy", hair_colour="#1E1410", skin="#A86C48", top="tee", colour="#E0A030", mood="scared", seed=7),
    Look(hair="short", hair_colour="#6B4424", colour="#3E6EA8", mood="worried", seed=8),
)


def _roofs_and_poles(xs, y, height, water=0.0):
    wood, cable = solid("#5A3E2A", 0.9, grime=0.3), solid("#15161C", 0.8)
    for x in xs:
        shapes.slab(wood, 0.2, 0.2, height, x, y, water - 1)
        for z in (0.75, 1.25):
            shapes.slab(wood, 1.7, 0.12, 0.12, x, y, water - 1 + height - z)
            for side in (-0.7, 0.7):
                shapes.lathe(solid("#D8E4E8", 0.2), [(0.05, 0), (0.06, 0.08), (0.03, 0.16)], (x + side, y, water - 0.88 + height - z), 8)
    for a, b in zip(xs, xs[1:]):
        for side in (-0.7, 0.7):
            for z in (0.72, 1.2):
                top = water - 0.85 + height - z
                points = [(a + side + (b - a) * t, y, top - 0.9 * 4 * t * (1 - t) * 0.7) for t in np.linspace(0, 1, 9)]
                shapes.tube(cable, points, 0.018, 5)


def _tile_roof(x, y, width, depth, z):
    """A sloped roof of curved clay tiles over a house whose front is on `y`."""
    clay = [solid(tone, 0.85, grime=0.3) for tone in ("#C2583A", "#A84A30", "#D06A44")]
    rng, slope = random.Random(int(x * 7)), 0.42
    columns, rows = int(width / 0.36), int(depth / 0.55)
    tile = [shapes.lathe(tone, [(0.17, 0), (0.15, 0.62)], (0, 0, -90), 10, 80, caps=False) for tone in clay]
    for c in range(columns):
        for r in range(rows):
            place = (x + (c + 0.5) * width / columns, y - 0.45 + r * 0.55, z + r * 0.55 * slope)
            shapes.copy(rng.choice(tile), place, (-90 + math.degrees(math.atan(slope)) - 5, 0, 0))
    under = [(x, y - 0.4, z - 0.04), (x + width, y - 0.4, z - 0.04), (x + width, y + depth, z + depth * slope - 0.04), (x, y + depth, z + depth * slope - 0.04)]
    shapes.place(shapes.mesh_from(under, [(0, 1, 2, 3)]), clay[1])
    shapes.box(solid("#7A3322", 0.8), (width + 0.2, 0.12, 0.14), (x + width / 2, y - 0.5, z - 0.03))


def _flood_water(size=90.0, cells=420):
    """Fast brown water with broken foam on its crests."""
    rng = np.random.default_rng(6)
    side = np.linspace(0, 1, cells)
    xs, ys = (side - 0.5) * size, -4 + side**1.7 * size
    x, y = np.meshgrid(xs, ys)
    z = np.zeros_like(x)
    for i in range(26):
        length = 5.5 * 0.83**i
        angle = rng.normal(0.25, 0.75)
        phase = rng.uniform(0, 6.28)
        wave = np.sin((x * math.cos(angle) + y * math.sin(angle)) * math.tau / length + phase + np.sin(x * 0.5 + i) * 0.8)
        z += (1 - np.abs(wave)) * 0.021 * length**0.72
    z -= z.mean()
    verts = np.stack([x, y, z], -1).reshape(-1, 3)
    index = np.arange(cells * cells).reshape(cells, cells)
    faces = np.stack([index[:-1, :-1], index[:-1, 1:], index[1:, 1:], index[1:, :-1]], -1).reshape(-1, 4)
    material, graph = new("flood")
    where = graph.add("ShaderNodeNewGeometry").outputs["Position"]
    level = graph.add("ShaderNodeSeparateXYZ", {0: where}).outputs["Z"]
    torn = graph.add("ShaderNodeMath", {0: graph.noise(3.5, 6.0, where), 1: 0.16}, operation="MULTIPLY").outputs[0]
    crest = graph.add("ShaderNodeMath", {0: level, 1: torn}, operation="ADD").outputs[0]
    spread = graph.add("ShaderNodeMapRange", {"Value": crest, "From Min": -0.08, "From Max": 0.25}).outputs[0]
    colour = graph.ramp(spread, [(0.0, "#4E3420"), (0.3, "#7A5230"), (0.52, "#9C7044"), (0.72, "#BC915E"), (0.8, "#EAD2A6"), (1.0, "#F6E8CC")])
    gloss = graph.ramp(spread, [(0.5, grey(0.16)), (0.8, grey(0.8))])
    surface(graph, graph.add("ShaderNodeBsdfPrincipled", {"Base Color": colour, "Roughness": gloss}))
    shapes.place(shapes.mesh_from(verts.tolist(), faces.tolist(), 180), material).pass_index = 1


def _rescue_boat():
    """An inflatable boat along X with its bow at -X, floating on the origin."""
    rubber, rope = solid("#F0581C", 0.35, coat=0.4, grime=0.1), solid("#F2EAD6", 0.7)
    left, right = [(-1.75, -0.72, 0.32), (0.0, -0.8, 0.26), (1.95, -0.74, 0.28)], [(1.95, 0.74, 0.28), (0.0, 0.8, 0.26), (-1.75, 0.72, 0.32)]
    bow = [(-2.3, 0.5, 0.42), (-2.6, 0.0, 0.5), (-2.3, -0.5, 0.42)]
    shapes.tube(rubber, [*left, *right, *bow, left[0]], 0.27, 20)
    for y in (-0.74, 0.74):
        shapes.lathe(rubber, [(0.27, 0), (0.2, 0.16), (0.02, 0.4)], (1.95, y, 0.28), 20, 80, (0, 90, 0))
    shapes.slab(solid("#3A3E46", 0.8), 3.7, 1.3, 0.08, 0.1, 0, 0.06)
    shapes.box(solid("#4A4F58", 0.7), (0.1, 1.3, 0.5), (1.9, 0, 0.3))
    for x in (-0.7, 0.3):
        shapes.box(solid("#8A5A34", 0.7), (0.3, 1.3, 0.05), (x, 0, 0.42), bevel=0.015)
    loops = [(-1.9 + i * 0.32, -1.01, 0.34 - 0.06 * (i % 2)) for i in range(12)]
    shapes.tube(rope, loops, 0.022, 6)
    for x in (-1.3, 0.1, 1.45):
        shapes.box(solid("#2A2D33", 0.7), (0.13, 0.03, 0.32), (x, -1.055, 0.26))
    shapes.box(solid("#22262E", 0.4, coat=0.3), (0.4, 0.34, 0.5), (2.25, 0, 0.72), bevel=0.08)
    shapes.box(solid("#E4E0D4", 0.4), (0.41, 0.35, 0.1), (2.25, 0, 0.8), bevel=0.02)
    shapes.box(solid("#22262E", 0.5), (0.14, 0.12, 0.8), (2.22, 0, 0.2))


def _oar(start, end):
    shapes.tube(solid("#C99A5E", 0.6), [start, end], 0.026, 8)
    blade = np.array(end) + (np.array(end) - np.array(start)) * 0.08
    shapes.tube(solid("#E8B23A", 0.5), [end, tuple(blade)], 0.09, 8, 0.7)


def flooded_street():
    """The water came in where they had warned; the boat takes a family and others wait on the roofs."""
    stage.sky([(0.45, "#4E5A66"), (0.5, "#B4BECC"), (0.55, "#76869E"), (0.64, "#4E5E78"), (1.0, "#3A4A66")], 1.25, clouds=0.95, cloud_colour="#2C384E", cloud_scale=2.6)
    bpy.context.scene["rain"] = 420
    _flood_water()
    left = 0
    for x, width, colour, height, y in ((-15.5, 7.6, "#E0B45A", 3.5, 12.5), (-7.6, 6.6, "#E7DCC4", 3.7, 11.0), (3.4, 7.0, "#C9604A", 3.9, 12.2), (11.0, 8.0, "#6FA3B8", 3.4, 14.0)):
        props.group(lambda: buildings.house(0, 0, width, colour, height, 7 + left), (x, y, -1.5))
        _tile_roof(x - 0.2, y, width + 0.4, 4.6, height - 1.2)
        left += 1
    for x, y, turn, look, pose in ((-6.4, 12.6, 14, 0, "cheer"), (-5.2, 12.9, 22, 3, "ground"), (-3.6, 12.6, 20, 4, "wave"), (5.4, 13.6, -12, 5, "wave"), (6.8, 13.9, -18, 2, "ground"), (8.5, 13.7, -22, 1, "cheer")):
        figure(x, y, turn, NEIGHBOURS[look], pose, z=2.72 + (y - 11 - (1.2 if x > 0 else 0)) * 0.42 - 0.1 + (0.2 if x > 0 else 0), voxel=0.012)
    for x, y, size, seed in ((-2.4, 24, 9.0, 2), (3.6, 24, 9.5, 3), (-11, 21, 9, 4), (15.5, 20, 9, 5), (-6.5, 30, 9, 6)):
        city.tree(x, y, size, seed)
    for i in range(7):
        city.tree(-12 + i * 5, 52 + 6 * (i % 2), 9, 40 + i, ("#3A5E58", "#4E7A66", "#6A9478"))
    _roofs_and_poles((-10.5, 2.4, 14.5), 9.2, 7.4)
    props.group(lambda: wheels.sedan("#DCE2E6"), (5.6, 8.2, -0.72), 62).rotation_euler.x = math.radians(-9)
    props.group(_rescue_boat, (0.1, 4.6, 0.0), -9)
    figure(-1.55, 4.75, 38, Look(**RESCUE, mood="shout", gear=("rescue_helmet", "life_vest", "gloves")), "seat", z=-0.02, head=(-60, -10, 0), hands={-1: (-0.62, 0.12, 1.42), 1: (0.12, -0.42, 0.74)}, elbows={-1: (-0.6, -0.4, -0.6), 1: (1, 0.3, -0.3)}, grip={-1: "open", 1: "fist"})
    figure(1.55, 4.35, -32, Look(**RESCUE, skin="#B07A54", beard=True, hair_colour="#1A120E", gear=("rescue_helmet", "life_vest", "gloves")), "seat", z=0.02, hands={-1: (-0.16, -0.42, 0.72), 1: (0.5, 0.02, 0.92)}, head=(26, -4, 0))
    figure(-0.45, 4.55, 14, Look(hair="long", hair_colour="#3A1E14", colour="#7C4E8C", mood="worried", build=0.92, height=0.96, seed=11), "seat", z=0.0, hands={-1: (0.12, -0.33, 0.84), 1: (-0.16, -0.36, 0.92)}, head=(-18, 12, 8))
    figure(-0.52, 4.12, 6, Look(hair="messy", hair_colour="#4A2C1A", colour="#F2C230", trousers="#3A5C86", mood="scared", height=0.6, skull=1.55, seed=12), "ground", z=0.44)
    figure(0.42, 4.75, -10, Look(hair="bald", hair_colour="#E2DED6", brow_colour="#C9C4BA", old=True, colour="#6E7F5A", mood="worried", gear=("blanket",), seed=13), "seat", z=0.0)
    _dog(0.98, 4.45, 0.2, -16)
    for x, y, turn, size in ((3.0, 3.2, 20, 0.55), (-3.9, 6.6, 50, 0.6), (3.3, 7.6, 10, 0.5)):
        props.group(lambda: props.carton(0, 0, 0, (size, size * 0.8, size * 0.7)), (x, y, -0.16), turn).rotation_euler.x = 0.3
    chair = solid("#E9E4D6", 0.5)

    def floating_chair():
        shapes.slab(chair, 0.46, 0.46, 0.05, 0, 0, 0.4)
        shapes.box(chair, (0.46, 0.05, 0.5), (0, 0.22, 0.68))
        for sx in (-0.2, 0.2):
            for sy in (-0.2, 0.2):
                shapes.slab(chair, 0.05, 0.05, 0.42, sx, sy)

    props.group(floating_chair, (-3.3, 3.5, -0.25), 30).rotation_euler.y = 0.7
    stage.light("SUN", (-14, -20, 24), "#FFF2E0", 3.6, (0, 6, 0), 10)
    stage.light("AREA", (6, -4, 7), "#FFD9A8", 500, (0, 5, 1), 4, visible=False)
    stage.camera((-0.15, -2.3, 2.5), (0.0, 7.2, 1.6), 30)
    return 0.15


def _fire_drum(x, y):
    rust = solid("#8A4A2A", 0.8, 0.3, grime=0.5, bump=0.3)
    shapes.lathe(rust, [(0.3, 0), (0.31, 0.02), (0.3, 0.28), (0.32, 0.3), (0.3, 0.32), (0.3, 0.56), (0.32, 0.58), (0.3, 0.6), (0.3, 0.86), (0.27, 0.86), (0.27, 0.6)], (x, y, 0), 28, caps=False)
    for i in range(9):
        angle = i * 0.7
        shapes.box(glow("#FF8A1C", 9), (0.05, 0.03, 0.09), (x + math.cos(angle) * 0.3, y + math.sin(angle) * 0.3, 0.2 + 0.25 * (i % 2)), (0, 0, math.degrees(angle) + 90)).pass_index = 1
    _flames(x, y, 0.78, 0.9)
    props.lamp((x, y, 1.35), "#FF9A44", 330, 0.3)


def _flames(x, y, z, size):
    """Curling tongues, yellow inside and red at the edge."""
    rng = random.Random(3)
    layers = (("#FF3A06", 0.9, 15, 0.25, 0.95, 0.0), ("#FF7A10", 1.1, 13, 0.18, 0.74, 0.16), ("#FFC63A", 1.5, 9, 0.12, 0.5, 0.28))
    for tone, power, count, reach, tall, front in layers:
        for _ in range(count):
            angle, out, high = rng.uniform(0, math.tau), rng.uniform(0.2, 1) * reach * size, tall * rng.uniform(0.55, 1.0) * size
            bx, by, bend = x + math.cos(angle) * out, y + math.sin(angle) * out, rng.uniform(-0.09, 0.09) * size
            curl = [(bx + bend * math.sin(t * 4.4), by - front * size, z + high * t) for t in (0, 0.25, 0.5, 0.75, 1.0)]
            shapes.tube(glow(tone, power), curl, 0.1 * size, 8, 0.04).pass_index = 1
    for _ in range(18):
        spot = (x + rng.gauss(0, 0.26), y + rng.gauss(0, 0.2), z + size * rng.uniform(1.0, 2.4))
        shapes.box(glow("#FFA030", 3), (0.018,) * 3, spot).pass_index = 1


def _dog(x, y, z, turn, colour="#D0935A"):
    """A street dog sitting down."""
    root = bpy.data.objects.new("dog", None)
    bpy.context.collection.objects.link(root)
    coat = Clay(root, fabric(colour, 0.9, 0.35, 9.0), 0.007, 2)
    coat.path([(0, 0.14, 0.13), (0, 0.06, 0.28), (0, -0.03, 0.4), (0, -0.07, 0.52)], [0.125, 0.115, 0.1, 0.066])
    coat.ball((0, -0.1, 0.59), (0.074, 0.08, 0.07)).rod((0, -0.15, 0.575), (0, -0.235, 0.555), 0.042, 0.03)
    for side in (-1, 1):
        coat.path([(side * 0.06, -0.05, 0.34), (side * 0.065, -0.1, 0.16), (side * 0.065, -0.12, 0.02)], [0.048, 0.034, 0.032])
        coat.path([(side * 0.1, 0.12, 0.13), (side * 0.13, -0.02, 0.06), (side * 0.12, -0.12, 0.02)], [0.085, 0.045, 0.032])
        coat.path([(side * 0.055, -0.08, 0.645), (side * 0.092, -0.09, 0.63), (side * 0.1, -0.1, 0.55)], [0.024, 0.028, 0.012])
    coat.path([(0, 0.24, 0.08), (0.08, 0.32, 0.1), (0.14, 0.3, 0.2)], [0.03, 0.026, 0.012]).done()
    dark = solid("#17100E", 0.4)
    for spot, size in (((0, -0.265, 0.565), 0.018), ((-0.035, -0.168, 0.61), 0.011), ((0.035, -0.168, 0.61), 0.011)):
        part(root, shapes.lathe(dark, [(0.001, -size), (size * 0.8, -size * 0.5), (size, 0), (size * 0.8, size * 0.5), (0.001, size)], spot, 10, 180), ink=False)
    root.location, root.rotation_euler = (x, y, z), (0, 0, math.radians(turn))


def _camp_things():
    """What a week on the pavement leaves lying about."""
    for i, (x, y, turn, tone) in enumerate(((-3.0, 2.0, 14, "#4E7A4A"), (2.35, 1.85, -18, "#B8443A"), (2.75, 2.2, -14, "#3E7AC2"))):
        roll = solid(tone, 0.9, grime=0.2)
        shapes.lathe(roll, [(0.001, 0), (0.17, 0.0), (0.185, 0.05), (0.185, 0.62), (0.17, 0.67), (0.001, 0.67)], (x, y, 0.18), 24, 60, (0, 90, turn))
        for k in (0.16, 0.5):
            along = math.radians(turn)
            shapes.lathe(solid("#20242C", 0.8), [(0.19, 0), (0.19, 0.04)], (x + math.cos(along) * k, y + math.sin(along) * k, 0.18), 20, rotation=(0, 90, turn), caps=False)
    steel = solid("#4F8E9C", 0.3, 0.5)
    shapes.lathe(steel, [(0.055, 0), (0.06, 0.02), (0.06, 0.25), (0.045, 0.28), (0.045, 0.34), (0.001, 0.35)], (-0.78, 2.15, 0), 18)
    for i, (x, y) in enumerate(((0.72, 2.1), (0.88, 2.25), (-1.0, 2.1))):
        shapes.lathe(solid(("#F2EEE4", "#D9CFC0", "#F2EEE4")[i], 0.4), [(0.036, 0), (0.046, 0.1), (0.042, 0.1), (0.032, 0.01)], (x, y, 0), 14, caps=False)
    props.group(lambda: props.crate(0, 0, 0, (0.75, 0.5, 0.38)), (4.3, 4.0, 0), -20)
    props.carton(-3.55, 2.2, 0, (0.6, 0.5, 0.42), 14)
    props.carton(-3.5, 2.2, 0.42, (0.45, 0.4, 0.3), -8, "#C99A66")


def _banner(x, y, width, height, turn, mark):
    """A painted sheet between two poles: a coin that nobody paid, crossed out."""
    def build():
        shapes.banner_cloth(solid("#F4EEDF", 0.9, grime=0.1), width, height, (-width / 2, 0, 1.75), ripple=0.012, seed=int(x * 3))
        for side in (-1, 1):
            shapes.tube(solid("#7A5636", 0.8), [(side * width / 2, 0.02, 0), (side * width / 2, 0.02, 1.9 + height)], 0.032, 8)
        middle, size = 1.75 + height / 2, height * 0.33
        shapes.lathe(solid("#E8B23A", 0.7), [(0.001, 0), (size, 0), (size, 0.03), (0.001, 0.03)], (0, -0.07, middle), 24, rotation=(90, 0, 0))
        shapes.lathe(solid("#B07A1E", 0.7), [(size * 0.66, 0), (size * 0.78, 0), (size * 0.78, 0.02), (size * 0.66, 0.02)], (0, -0.1, middle), 24, rotation=(90, 0, 0), caps=False)
        for lean in (-42, 42):
            shapes.box(solid(mark, 0.8), (size * 3.1, 0.03, size * 0.3), (0, -0.14, middle), (0, lean, 0))
        for side in (-1, 1):
            for k in range(3):
                shapes.box(solid(mark, 0.8), (width * (0.2 - 0.04 * k), 0.02, 0.07), (side * width * 0.34, -0.1, middle + 0.2 - k * 0.2))

    props.group(build, (x, y, 0), turn)


def police_camp():
    """Unpaid officers sleep in front of the governor's palace."""
    stage.sky([(0.45, "#171430"), (0.5, "#F08A5A"), (0.525, "#B65A78"), (0.58, "#5E4690"), (0.7, "#2E3478"), (1.0, "#141A48")], 0.85, clouds=0.85, cloud_colour="#6A4488", cloud_scale=3.6)
    shapes.ground(wet_paving("#7A7484", 0.8, 0.44), 200)
    city.government_house(0.4, 56)
    for x in (-15, -8, 8.5, 16):
        stage.light("SPOT", (x, 37, 0.4), "#FFC07A", 5200, (x, 56, 8), 0.4, 85, 0.9)
    stage.light("SPOT", (0.4, 32, 0.4), "#FFD296", 9000, (0.4, 48, 11), 0.4, 80, 0.9)
    for x, y, seed in ((-13.5, 20, 3), (14.5, 20, 4), (-19, 27, 5), (20, 27, 6), (-10.5, 30, 7), (12, 30, 8)):
        city.tree(x, y, 7, seed)
    for x, y in ((-6.9, 10.8), (7.1, 10.8), (-9.5, 22), (10.2, 22), (-4.6, 32), (5.4, 32)):
        street.lamp_post(x, y, 4.6, 3, "#FFB95E", 2.6)
        props.lamp((x, y - 0.3, 4.7), "#FFB866", 420, 0.35)
    for x, y, turn, tone in ((-5.6, 6.4, 24, "#3E7AC2"), (-2.3, 7.4, 8, "#4E8A5E"), (1.5, 7.6, -6, "#3E7AC2"), (5.2, 6.5, -24, "#C98A3A")):
        props.group(lambda: props.tent(tone, lit="#FFC27A"), (x, y, 0), turn, 1.0)
    _banner(-4.5, 9.6, 2.9, 1.25, 8, "#C8322C")
    _banner(4.6, 9.8, 2.9, 1.25, -10, "#C8322C")
    for x, y, turn in ((-2.4, 14.5, 74), (3.6, 15.2, -76)):
        props.group(lambda: wheels.sedan(police=True, lights=3.0), (x, y, 0), turn)
        props.lamp((x, y - 0.6, 2.3), "#3A6BFF", 380, 0.2)
    _fire_drum(0.0, 3.1)
    officers = (
        (-1.55, 2.55, 62, "warm", dict(hair="messy", mood="worried", beard=True, gear=("blanket",))),
        (-0.98, 4.05, 22, "warm", dict(hair="none", mood="calm", old=True, hair_colour="#C9C4BA", brow_colour="#B8B2A6", gear=("police_cap", "police_kit"))),
        (0.86, 4.15, -20, "seat", dict(hair="none", skin="#A86C48", mood="angry", gear=("police_cap", "police_kit"))),
        (1.6, 2.75, -58, "seat", dict(hair="bun", hair_colour="#5A2E1A", mood="worried", build=0.92, gear=("mate", "scarf"))),
        (-3.1, 3.5, 40, "ground", dict(hair="bald", mood="calm", gear=("beanie", "blanket"))),
        (3.05, 3.7, -36, "ground", dict(hair="curly", mood="worried", hair_colour="#3A2016", gear=("police_kit",))),
    )
    for i, (x, y, turn, pose, extra) in enumerate(officers):
        figure(x, y, turn, Look(**{**POLICE, **extra}, seed=20 + i), pose)
        if pose in ("warm", "seat"):
            away = math.radians(turn)
            props.crate(x - math.sin(away) * 0.08, y + math.cos(away) * 0.08, 0, (0.5, 0.42, 0.4), turn)
    for i, (x, y, turn, pose) in enumerate(((-4.6, 5.6, 30, "crossed"), (2.75, 6.1, -14, "rest"), (3.55, 6.2, -60, "stand"), (-0.4, 6.9, 5, "crossed"))):
        figure(x, y, turn, Look(**POLICE, hair="none", mood="worried", seed=40 + i, gear=("police_cap", "police_kit")), pose, voxel=0.011)
    _camp_things()
    stage.light("SUN", (-20, -20, 26), "#8C9CFF", 0.9, (0, 5, 0), 8)
    stage.light("AREA", (0, -3, 5), "#C8B0FF", 420, (0, 4, 1), 4, visible=False)
    stage.camera((0.05, -3.0, 1.75), (0.1, 6, 2.0), 29)
    return 0.55


def _barricade(x, y, turn):
    """A striped road barrier with two blinking lamps."""
    def build():
        for z in (0.55, 0.95):
            for i in range(8):
                shapes.box(solid("#D8362A" if i % 2 else "#F4EFE2", 0.6), (0.27, 0.05, 0.24), (-0.95 + i * 0.27, 0, z))
        for side in (-1, 1):
            for lean in (-1, 1):
                shapes.tube(solid("#2E333C", 0.6), [(side * 0.8, 0.04, 1.08), (side * 0.8, lean * 0.36, 0)], 0.028, 8)
            shapes.lathe(glow("#FF9A1E", 2.5), [(0.001, 0), (0.075, 0.02), (0.075, 0.12), (0.001, 0.15)], (side * 0.8, 0, 1.08), 14, 60).pass_index = 1

    props.group(build, (x, y, 0), turn)


def curfew():
    """A patrol stops somebody on an avenue where nobody should be."""
    stage.sky([(0.45, "#0E1030"), (0.5, "#4A4A9C"), (0.55, "#343A8C"), (0.68, "#1E2466"), (1.0, "#0C1038")], 0.9, clouds=0.8, cloud_colour="#4E4C98", cloud_scale=2.2)
    shapes.ground(wet_paving("#545872", 0.9, 0.52), 260)
    for side in (-1, 1):
        shapes.slab(solid("#8A86A0", 0.75, grime=0.3, bump=0.2), 4.2, 120, 0.16, side * 8.7, 45, 0, bevel=0.03)
        y = 1.0
        for i, bays in enumerate((4, 5, 4, 5, 4)):
            deep = bays * 2.7
            spot, turn = ((-9.6, y, 0), 90) if side < 0 else ((9.6, y + deep, 0), -90)
            props.group(lambda: city.front(bays, 5 + (i + side) % 2, 11 + i * 3 + side, 0.5), spot, turn)
            y += deep + 0.05
    for i in range(4):
        for side in (-1, 1):
            city.tree(side * 7.7, 17 + i * 9.5, 6.2, 30 + i * 2 + side, ("#28506A", "#3E7A68", "#6A9A5E"))
            street.lamp_post(side * 6.9, 7.6 + i * 9.5, 4.8, 3, "#FFB95E", 2.6)
            props.lamp((side * 6.7, 7.6 + i * 9.5, 4.9), "#FFBE70", 620, 0.35)
    for x in (-0.12,):
        for i in range(12):
            shapes.slab(solid("#E4E2F0", 0.6), 0.16, 2.0, 0.012, x, 6 + i * 4.2)
    for i in range(9):
        shapes.slab(solid("#D8D6E8", 0.6, grime=0.3), 0.5, 3.0, 0.012, -4.6 + i * 1.15, 1.9)
    city.obelisk(-3.4, 176)
    for x in (-9, 5):
        stage.light("SPOT", (x * 2, 128, 1), "#FFF0D8", 260000, (-3.4, 176, 26), 1.0, 80, 0.9)
    props.group(wheels.riot_truck, (3.35, 11.2, 0), -9, 0.98)
    for x in (2.05, 3.75):
        stage.light("SPOT", (x, 7.6, 1.4), "#FFEFC8", 700, (x - 1.6, -5, 0.2), 0.15, 50, 0.8)
    props.lamp((2.6, 9.6, 3.6), "#3A62FF", 320, 0.2)
    props.group(lambda: wheels.riot_truck(lights=4.0), (-4.2, 20, 0), 6, 0.98)
    _barricade(-3.6, 6.2, 12)
    _barricade(-1.1, 6.6, 4)
    student = Look(hair="long", hair_colour="#8A3A20", brow_colour="#5A2414", colour="#E0A82E", trousers="#3A5488", shoes="#E8E4DA", mood="scared", build=0.92, height=0.97, gear=("backpack",), seed=9)
    figure(-1.55, 2.2, 42, student, "surrender", hands={-1: (-0.38, -0.2, 1.8), 1: (0.4, -0.2, 1.84)})
    friend = Look(hair="curly", colour="#B8443A", trousers="#2C3850", mood="worried", skin="#B07A54", beard=True, seed=10)
    figure(-2.75, 3.0, 48, friend, "surrender")
    figure(1.0, 2.75, -42, Look(**ARMY, hair="none", mood="shout", gear=("army_helmet", "armour", "gloves")), "halt")
    figure(2.95, 3.9, -36, Look(**ARMY, hair="none", mood="angry", skin="#B07A54", gear=("army_helmet", "armour", "rifle", "gloves"), seed=2), "rifle")
    figure(0.35, 5.7, -14, Look(**ARMY, hair="none", mood="calm", gear=("army_helmet", "armour", "rifle", "gloves"), seed=3), "rifle")
    figure(5.35, 5.2, -30, Look(**ARMY, hair="none", mood="angry", gear=("army_helmet", "armour", "rifle", "gloves"), seed=4), "rifle", voxel=0.011)
    for i, (side, y, floor) in enumerate(((-1, 10.4, 0), (-1, 13.2, 0), (1, 10.5, 0), (1, 13.1, 1), (-1, 13.1, 1))):
        figure(side * 9.2, y, side * -62, NEIGHBOURS[i], "lookout", z=4.2 + floor * 3.3, voxel=0.013)
    stage.light("SUN", (-14, -22, 26), "#8A98FF", 1.0, (0, 5, 0), 8)
    stage.light("AREA", (-2.2, -2.6, 3.4), "#FFD8A8", 260, (-0.8, 3, 1.4), 2, visible=False)
    stage.camera((-0.35, -2.1, 1.55), (-0.1, 6, 2.0), 27)
    return 0.9


SCENES = {"flooded_street": flooded_street, "police_camp": police_camp, "curfew": curfew}
