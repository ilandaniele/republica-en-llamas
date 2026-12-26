"""Small things that lie on a table. Sizes in metres."""

import math
import os
import random

import bpy

from . import shapes
from .shading import new, solid, surface

MODELS = os.path.join(os.path.dirname(os.path.abspath(__file__)), "..", "..", "..", "apps", "web", "public", "models")
#: Models the pictures still use and the map does not.
STUDIO_MODELS = os.path.join(os.path.dirname(os.path.abspath(__file__)), "models")


def wood(dark="#2A1710", light="#6B3F26", roughness=0.28, scale=1.0, coat=0.35):
    """Varnished planks with the grain along X."""
    material, graph = new("wood")
    where = graph.add("ShaderNodeTexCoord").outputs["Object"]
    along = graph.add("ShaderNodeMapping", {"Vector": where, "Scale": (0.7 * scale, 9 * scale, 9 * scale)}).outputs[0]
    fibres = graph.noise(2.2, 10.0, along, 0.68)
    colour = graph.ramp(fibres, [(0.3, dark), (0.72, light)])
    bump = graph.add("ShaderNodeBump", {"Height": fibres, "Strength": 0.12, "Distance": 0.002})
    wear = graph.ramp(graph.noise(3.0, 6.0, where), [(0.3, (roughness,) * 3 + (1,)), (0.8, (roughness + 0.25,) * 3 + (1,))])
    inputs = {"Base Color": colour, "Roughness": wear, "Normal": bump.outputs[0], "Coat Weight": coat, "Coat Roughness": 0.12}
    surface(graph, graph.add("ShaderNodeBsdfPrincipled", inputs))
    return material


def paper(x, y, z, turn, seed=0, width=0.21, height=0.297, tone="#E9E6DC", lines=True):
    """A typed sheet: rows of grey dashes, no readable words."""
    sheet = shapes.sheet(solid(tone, 0.9), width, height, (x, y, z), (0, 0, turn), 0.0004)
    if not lines:
        return sheet
    rng, verts, faces = random.Random(seed), [], []
    for row in range(int(height / 0.0105) - 6):
        if rng.random() < 0.12:
            continue
        top, left = height / 2 - 0.035 - row * 0.0105, -width / 2 + 0.022
        while left < width / 2 - 0.03:
            word = rng.uniform(0.006, 0.022)
            a = len(verts)
            verts += [(left, top, 0), (left + word, top, 0), (left + word, top + 0.0028, 0), (left, top + 0.0028, 0)]
            faces.append((a, a + 1, a + 2, a + 3))
            left += word + 0.003
            if rng.random() < 0.05:
                break
    shapes.place(shapes.mesh_from(verts, faces), solid("#3A3A3E", 0.9), (x, y, z + 0.0009), (0, 0, turn))
    return sheet


def pile(x, y, z, count, turn=0.0, seed=1, colours=("#7A4B2A", "#8A2F2A", "#2E4A66", "#B9A273"), size=(0.24, 0.33)):
    """Folders full of papers; returns the height of the top."""
    rng = random.Random(seed)
    for i in range(count):
        thick = rng.uniform(0.008, 0.026)
        angle = turn + rng.uniform(-7, 7)
        spot = (x + rng.uniform(-0.01, 0.01), y + rng.uniform(-0.01, 0.01), z + thick / 2)
        shapes.box(solid("#DAD5C6", 0.95), (size[0] * 0.95, size[1] * 0.95, thick * 0.8), spot, (0, 0, angle))
        cover = solid(colours[i % len(colours)], 0.75, bump=0.1, scale=10)
        for level in (z, z + thick):
            shapes.box(cover, (*size, 0.0014), (spot[0], spot[1], level), (0, 0, angle))
        z += thick + 0.0015
    return z


def mate(x, y, z, turn=0):
    """The gourd, its silver rim and the bombilla."""
    gourd = [(0.018, 0), (0.036, 0.008), (0.047, 0.035), (0.045, 0.062), (0.034, 0.084), (0.033, 0.092)]
    shapes.lathe(solid("#4A2413", 0.35, grime=0.4, scale=30, coat=0.5), gourd, (x, y, z), 40, 80)
    silver = solid("#D5D6D8", 0.18, 1.0)
    rim = [(0.0345, 0.078), (0.0375, 0.08), (0.0375, 0.096), (0.0345, 0.098), (0.031, 0.096), (0.03, 0.082)]
    shapes.lathe(silver, rim, (x, y, z), 40, 40)
    shapes.lathe(solid("#5D7136", 0.95, bump=1.0, scale=60), [(0.001, 0.088), (0.031, 0.087), (0.031, 0.08)], (x, y, z), 30)
    dx, dy = math.cos(math.radians(turn)), math.sin(math.radians(turn))
    points = [(x + dx * t * 0.075 - dx * 0.02, y + dy * t * 0.075 - dy * 0.02, z + 0.05 + 0.14 * t) for t in (0, 0.4, 0.8, 1.0)]
    points.append((points[-1][0] + dx * 0.022, points[-1][1] + dy * 0.022, points[-1][2] + 0.012))
    shapes.tube(silver, points, 0.0034, 12)


def pen(x, y, z, turn, colour="#15181D"):
    angle = math.radians(turn)
    end = (x + math.cos(angle) * 0.14, y + math.sin(angle) * 0.14, z + 0.006)
    shapes.tube(solid(colour, 0.2, 0.2, coat=0.6), [(x, y, z + 0.006), end], 0.0055, 14)
    tip = (x - math.cos(angle) * 0.014, y - math.sin(angle) * 0.014, z + 0.004)
    shapes.tube(solid("#C9A24A", 0.2, 1.0), [(x, y, z + 0.006), tip], 0.0048, 14, 0.15)


def lamp_shade(x, y, z, radius=0.3, height=0.2, colour="#1E3B2C", strength=60):
    """An enamel shade hanging over the table, white inside, with its bulb."""
    from .shading import glow

    outside = [(0.03, height), (radius * 0.35, height * 0.92), (radius * 0.8, height * 0.4), (radius, 0)]
    inside = [(r * 0.985, h - 0.004) for r, h in outside]
    shapes.lathe(solid(colour, 0.25, 0.3, coat=0.6), outside, (x, y, z), 64, 60, caps=False)
    shapes.lathe(solid("#F2EEE2", 0.4), inside, (x, y, z), 64, 60, caps=False)
    shapes.lathe(glow("#FFD9A6", strength), [(0.001, 0), (0.03, 0.015), (0.034, 0.045), (0.014, 0.09)], (x, y, z + 0.03), 24, 80)
    shapes.tube(solid("#111214", 0.6), [(x, y, z + height), (x, y, z + 3)], 0.006)


def game_model(name, location, length, turn=0.0, colour=None, metallic=0.9, roughness=0.32):
    """A model of the game map cast as a metal figure; `length` is its longest side."""
    before = set(bpy.context.scene.objects)
    folder = STUDIO_MODELS if os.path.exists(os.path.join(STUDIO_MODELS, f"{name}.glb")) else MODELS
    bpy.ops.import_scene.gltf(filepath=os.path.join(folder, f"{name}.glb"))
    parts = [obj for obj in bpy.context.scene.objects if obj not in before]
    meshes = [obj for obj in parts if obj.type == "MESH"]
    corners = [obj.matrix_world @ v.co for obj in meshes for v in obj.data.vertices]
    low, high = (tuple(f(c[i] for c in corners) for i in range(3)) for f in (min, max))
    size = length / max(high[i] - low[i] for i in range(3))
    root = bpy.data.objects.new(name, None)
    bpy.context.collection.objects.link(root)
    for obj in parts:
        if obj.parent is None:
            obj.parent = root
    middle = [(low[i] + high[i]) / 2 for i in range(2)]
    angle = math.radians(turn)
    root.scale, root.rotation_euler = (size,) * 3, (0, 0, angle)
    dx = (middle[0] * math.cos(angle) - middle[1] * math.sin(angle)) * size
    dy = (middle[0] * math.sin(angle) + middle[1] * math.cos(angle)) * size
    root.location = (location[0] - dx, location[1] - dy, location[2] - low[2] * size)
    if colour:
        for obj in meshes:
            obj.data.materials.clear()
            obj.data.materials.append(solid(colour, roughness, metallic))
    return root


def screen(colours, strength=2.0, scale=0.22):
    """Broad ribbons of light that run on from one panel of a video wall to the next."""
    material, graph = new("screen")
    where = graph.add("ShaderNodeNewGeometry").outputs["Position"]
    flat = graph.add("ShaderNodeMapping", {"Vector": where, "Rotation": (0, 0.9, 0), "Scale": (scale, scale, scale * 2)}).outputs[0]
    ribbons = graph.noise(1.1, 2.5, flat, 0.42)
    colour = graph.ramp(ribbons, [(0.3 + 0.4 * i / (len(colours) - 1), c) for i, c in enumerate(colours)])
    surface(graph, graph.add("ShaderNodeEmission", {"Color": colour, "Strength": strength}))
    return material
