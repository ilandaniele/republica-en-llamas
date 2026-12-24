"""Things shared by several card illustrations. Sizes in metres."""

import math
import random

import bpy

from .. import desk, shapes, stage
from ..cast.clay import Clay, fabric, part
from ..shading import glow, new, solid, surface

NIGHT = [(0.45, "#04060C"), (0.5, "#1B2740"), (0.56, "#101A30"), (0.75, "#080E1E"), (1.0, "#04070F")]
DUSK = [(0.45, "#14141C"), (0.5, "#F7B57A"), (0.53, "#E08F76"), (0.6, "#8E7FA0"), (0.72, "#46639A"), (1.0, "#182E60")]
DAY = [(0.45, "#8A8C80"), (0.5, "#E4EEF4"), (0.56, "#A9CDE8"), (0.7, "#5E9CD6"), (1.0, "#2A66B0")]
GOLDEN = [(0.45, "#3A2A20"), (0.5, "#FFD79A"), (0.54, "#F6B07A"), (0.62, "#C9A8B0"), (0.78, "#6F9ACB"), (1.0, "#3568A8")]


def group(build, location=(0, 0, 0), turn=0.0, scale=1.0):
    """Runs `build` round the origin and moves everything it made as one thing."""
    before = set(bpy.data.objects)
    build()
    root = bpy.data.objects.new("group", None)
    bpy.context.collection.objects.link(root)
    for obj in set(bpy.data.objects) - before - {root}:
        if obj.parent is None:
            obj.parent = root
    root.location, root.scale = location, (scale,) * 3
    root.rotation_euler = (0, 0, math.radians(turn))
    return root


def map_model(name, location, length, turn=0.0):
    """A model of the game map with its own painted colours."""
    root = desk.game_model(name, location, length, turn)
    for obj in root.children_recursive:
        if obj.type != "MESH" or not obj.data.color_attributes:
            continue
        layer = obj.data.color_attributes[0].name
        material, graph = new(f"map {name}")
        paint = graph.add("ShaderNodeVertexColor", layer_name=layer).outputs["Color"]
        surface(graph, graph.add("ShaderNodeBsdfPrincipled", {"Base Color": paint, "Roughness": 0.7}))
        obj.data.materials.clear()
        obj.data.materials.append(material)
    return root


def earth(low, high, scale=0.5, bump=0.5, roughness=0.95):
    """Bare ground or short grass that goes from one tone to the other."""
    material, graph = new("earth")
    where = graph.add("ShaderNodeNewGeometry").outputs["Position"]
    patches = graph.noise(scale, 10.0, where, 0.65)
    colour = graph.ramp(patches, [(0.35, low), (0.68, high)])
    grain = graph.noise(scale * 18, 8.0, where)
    normal = graph.add("ShaderNodeBump", {"Height": grain, "Strength": bump, "Distance": 0.08}).outputs[0]
    surface(graph, graph.add("ShaderNodeBsdfPrincipled", {"Base Color": colour, "Roughness": roughness, "Normal": normal}))
    return material


def cracked(low, high, scale=0.9, gap="#2A1D14"):
    """Dry mud or salt split into plates."""
    material, graph = new("cracked")
    where = graph.add("ShaderNodeNewGeometry").outputs["Position"]
    edge = graph.add("ShaderNodeTexVoronoi", {"Vector": where, "Scale": scale}, feature="DISTANCE_TO_EDGE").outputs["Distance"]
    plate = graph.ramp(graph.noise(0.5, 8.0, where), [(0.35, low), (0.65, high)])
    crack = graph.ramp(edge, [(0.015, (1, 1, 1, 1)), (0.05, (0, 0, 0, 1))])
    mix = graph.add("ShaderNodeMix", {"Factor": crack}, data_type="RGBA")
    graph.links.new(plate, mix.inputs[6])
    mix.inputs[7].default_value = solid_colour(gap)
    normal = graph.add("ShaderNodeBump", {"Height": edge, "Strength": 0.7, "Distance": 0.12}).outputs[0]
    surface(graph, graph.add("ShaderNodeBsdfPrincipled", {"Base Color": mix.outputs[2], "Roughness": 0.9, "Normal": normal}))
    return material


def solid_colour(value):
    from ..shading import linear

    return linear(value)


def hills(y, height, colour, seed=1, width=500.0, snow=None):
    """A ridge across the distance, lit as real relief."""
    rng = random.Random(seed)
    phases = [(rng.uniform(0, 6.28), 0.012 * 1.9**i, 0.55**i) for i in range(7)]
    columns, rows = 220, 14
    verts, faces = [], []
    for r in range(rows + 1):
        for c in range(columns + 1):
            x = -width / 2 + width * c / columns
            crest = sum(math.sin(x * f + p + r * 0.3 * f * 20) * a for p, f, a in phases) / 2 + 0.75
            verts.append((x, y - (rows - r) * height * 0.22, max(0.0, crest) * height * (r / rows) ** 1.3))
    for r in range(rows):
        for c in range(columns):
            a = r * (columns + 1) + c
            faces.append((a, a + 1, a + columns + 2, a + columns + 1))
    mesh = shapes.mesh_from(verts, faces, 60)
    shapes.place(mesh, solid(colour, 0.95) if not snow else _snowy(colour, snow, height))


def _snowy(rock, snow, height):
    material, graph = new("snowy")
    where = graph.add("ShaderNodeNewGeometry").outputs["Position"]
    z = graph.add("ShaderNodeSeparateXYZ", {0: where}).outputs["Z"]
    level = graph.add("ShaderNodeMapRange", {"Value": z, "From Min": height * 0.45, "From Max": height}).outputs[0]
    rough = graph.add("ShaderNodeMath", {0: level, 1: graph.noise(0.15, 8.0, where)}, operation="MULTIPLY").outputs[0]
    colour = graph.ramp(rough, [(0.1, rock), (0.2, snow)])
    surface(graph, graph.add("ShaderNodeBsdfPrincipled", {"Base Color": colour, "Roughness": 0.9}))
    return material


def lamp(location, colour, power, size=0.3):
    """Light with no visible bulb."""
    return stage.light("POINT", location, colour, power, size=size, visible=False)


def tent(colour, width=2.6, depth=3.6, height=1.9, lit=None):
    """A ridge tent with its flaps open towards -Y, standing on the origin."""
    cloth = solid(colour, 0.9, grime=0.3, bump=0.2)
    half, back = width / 2, depth
    for side in (-1, 1):
        roof = [(0, 0, height), (0, back, height), (side * half, back, 0), (side * half, 0, 0)]
        sheet = shapes.place(shapes.mesh_from(roof, [(0, 1, 2, 3)]), cloth)
        sheet.modifiers.new("thick", "SOLIDIFY").thickness = 0.03
        flap = [(0, 0, height), (side * half, 0, 0), (side * half * 0.72, -0.35, 0)]
        shapes.place(shapes.mesh_from(flap, [(0, 1, 2)]), cloth)
        shapes.tube(solid("#8C8A80", 0.8), [(0, 0, height), (side * half * 1.5, -0.9, 0)], 0.012, 5)
    shapes.place(shapes.mesh_from([(-half, back, 0), (half, back, 0), (0, back, height)], [(0, 1, 2)]), cloth)
    if lit:
        lamp((0, back * 0.5, height * 0.55), lit, 90, 0.2)


def campfire(x, y, power=500, size=1.0):
    """Crossed logs with flames and the light they give."""
    bark = solid("#2B1D14", 0.95, bump=0.6)
    for i in range(6):
        angle = i * math.tau / 6
        end = (x + math.cos(angle) * 0.42 * size, y + math.sin(angle) * 0.42 * size, 0.05)
        shapes.tube(bark, [end, (x, y, 0.26 * size)], 0.05 * size, 8)
    flames(x, y, 0.1, size * 1.15)
    lamp((x, y, 0.8 * size), "#FF9440", power, 0.35)


def crate(x, y, z=0.0, size=(1.0, 0.7, 0.55), turn=0.0, colour="#8A6238"):
    """A wooden box with its battens; returns the height of its lid."""
    plank = solid(colour, 0.85, grime=0.35, bump=0.35, scale=2)
    batten = solid("#5E4124", 0.85, grime=0.3, bump=0.3)

    def build():
        w, d, h = size
        shapes.slab(plank, w, d, h, bevel=0.012)
        for level in (0.0, h - 0.09):
            shapes.slab(batten, w + 0.04, d + 0.04, 0.09, 0, 0, level)
        for side in (-1, 1):
            shapes.slab(batten, 0.09, d + 0.04, h, side * (w / 2 - 0.05))

    group(build, (x, y, z), turn)
    return z + size[2]


def carton(x, y, z=0.0, size=(0.6, 0.5, 0.45), turn=0.0, colour="#B98A56"):
    shapes.box(solid(colour, 0.9, grime=0.2), size, (x, y, z + size[2] / 2), (0, 0, turn), 0.008)
    shapes.box(solid("#D9C29A", 0.5), (0.07, size[1] + 0.004, size[2] + 0.004), (x, y, z + size[2] / 2), (0, 0, turn))


def flagpole(cloth, x, y, height=7.0, width=2.1, turn=0.0, seed=2, hang=0.25):
    shapes.lathe(solid("#C9CDD2", 0.35, 0.8), [(0.06, 0), (0.035, height), (0.07, height + 0.05), (0.01, height + 0.15)], (x, y, 0), 12)
    shapes.banner_cloth(cloth, width, width * 0.62, (x, y, height - width * 0.62 - 0.1), (0, 0, turn), 0.09, seed, hang)


def wheel(x, y, z, radius, colour="#0F0F10", width=0.28, turn=0.0):
    rim = [(radius * 0.55, 0), (radius, 0.02), (radius, width), (radius * 0.55, width)]
    shapes.lathe(solid(colour, 0.9), rim, (x, y, z), 28, rotation=(90, 0, turn))
    shapes.lathe(solid("#A7AAAE", 0.35, 0.8), [(0.001, -0.01), (radius * 0.56, 0.02), (radius * 0.56, 0.1)], (x, y, z), 20, rotation=(90, 0, turn))


def sun(colour="#FFE2B8", energy=4.0, towards=(0.6, 1.0, -0.7), size=1.2):
    return stage.light("SUN", tuple(-side * 30 for side in towards), colour, energy, (0, 0, 0), size)


def fire_drum(x, y):
    rust = solid("#8A4A2A", 0.8, 0.3, grime=0.5, bump=0.3)
    shapes.lathe(rust, [(0.3, 0), (0.31, 0.02), (0.3, 0.28), (0.32, 0.3), (0.3, 0.32), (0.3, 0.56), (0.32, 0.58), (0.3, 0.6), (0.3, 0.86), (0.27, 0.86), (0.27, 0.6)], (x, y, 0), 28, caps=False)
    for i in range(9):
        angle = i * 0.7
        shapes.box(glow("#FF8A1C", 9), (0.05, 0.03, 0.09), (x + math.cos(angle) * 0.3, y + math.sin(angle) * 0.3, 0.2 + 0.25 * (i % 2)), (0, 0, math.degrees(angle) + 90)).pass_index = 1
    flames(x, y, 0.78, 0.9)
    lamp((x, y, 1.35), "#FF9A44", 330, 0.3)


def flames(x, y, z, size):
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


def dog(x, y, z, turn, colour="#D0935A"):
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


def barricade(x, y, turn):
    """A striped road barrier with two blinking lamps."""
    def build():
        for z in (0.55, 0.95):
            for i in range(8):
                shapes.box(solid("#D8362A" if i % 2 else "#F4EFE2", 0.6), (0.27, 0.05, 0.24), (-0.95 + i * 0.27, 0, z))
        for side in (-1, 1):
            for lean in (-1, 1):
                shapes.tube(solid("#2E333C", 0.6), [(side * 0.8, 0.04, 1.08), (side * 0.8, lean * 0.36, 0)], 0.028, 8)
            shapes.lathe(glow("#FF9A1E", 2.5), [(0.001, 0), (0.075, 0.02), (0.075, 0.12), (0.001, 0.15)], (side * 0.8, 0, 1.08), 14, 60).pass_index = 1

    group(build, (x, y, 0), turn)
