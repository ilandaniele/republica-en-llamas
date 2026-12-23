"""Debate: four lecterns under the lights of a television studio."""

import math
import random

from .. import desk, people, shapes, stage
from ..shading import glow, new, solid

EXPOSURE = 0.25
CELESTE, GOLD = "#6FB6F0", "#FFC04A"


def haze(size, density):
    material, graph = new("haze")
    shader = graph.add("ShaderNodeVolumePrincipled", {"Density": density, "Anisotropy": 0.45})
    graph.links.new(shader.outputs[0], graph.add("ShaderNodeOutputMaterial").inputs["Volume"])
    shapes.box(material, size, (0, 0, size[2] / 2 - 0.5))


def lectern(x, y, turn):
    """Smoked glass on a lit base, with two microphones."""
    body = solid("#10151F", 0.12, 0.2, coat=1.0)
    parts = [
        shapes.box(body, (0.72, 0.4, 1.02), (0, 0, 0.55), bevel=0.02),
        shapes.box(body, (0.86, 0.56, 0.05), (0, -0.02, 1.1), (-9, 0, 0), bevel=0.012),
        shapes.box(glow(CELESTE, 9), (0.74, 0.42, 0.018), (0, 0, 0.035)),
        shapes.box(glow(CELESTE, 5), (0.012, 0.012, 0.9), (-0.366, -0.205, 0.55)),
        shapes.box(glow(CELESTE, 5), (0.012, 0.012, 0.9), (0.366, -0.205, 0.55)),
        shapes.lathe(glow(GOLD, 4), [(0.001, 0), (0.11, 0), (0.11, 0.006), (0.001, 0.006)], (0, -0.206, 0.72), 40, rotation=(90, 0, 0)),
        shapes.sheet(solid("#E8E6DE", 0.9), 0.21, 0.29, (0.05, -0.03, 1.135), (-9, 0, 6)),
    ]
    metal = solid("#23262B", 0.35, 0.8)
    for side in (-1, 1):
        parts.append(shapes.tube(metal, [(side * 0.12, 0.12, 1.1), (side * 0.1, 0.08, 1.3), (side * 0.06, 0.16, 1.42)], 0.006, 8))
        parts.append(shapes.lathe(solid("#0C0D0F", 0.95, bump=0.6), [(0.001, 0), (0.016, 0.008), (0.018, 0.04), (0.001, 0.055)], (side * 0.06, 0.16, 1.41), 14))
    angle = math.radians(turn)
    for part in parts:
        px, py, pz = part.location
        part.location = (x + px * math.cos(angle) - py * math.sin(angle), y + px * math.sin(angle) + py * math.cos(angle), pz)
        part.rotation_euler.z += angle


def stage_floor():
    gloss = solid("#0B111C", 0.09, 0.0, grime=0.2, coat=0.6)
    shapes.ground(solid("#050608", 0.8), 80)
    shapes.lathe(gloss, [(7.4, 0), (7.4, 0.3), (7.36, 0.34), (0.01, 0.34)], (0, 1.5, -0.34), 120)
    rim = [(7.43, 0.1), (7.43, 0.15)]
    shapes.lathe(glow(CELESTE, 12), rim, (0, 1.5, -0.34), 160, caps=False)
    for radius, colour, power in ((5.6, GOLD, 5), (3.1, CELESTE, 4)):
        ring = [(radius + 0.03, 0), (radius, 0)]
        shapes.lathe(glow(colour, power), ring, (0, 1.5, 0.004), 160, caps=False)


def video_wall():
    wall = desk.screen(("#02070F", "#06213F", "#1C64A6", "#A9D6F5", "#1F6BB0", "#05182E"), 1.1)
    for i in range(-4, 5):
        angle = math.radians(i * 14)
        x, y = math.sin(angle) * 9.6, 1.5 + math.cos(angle) * 6.6
        height = 4.6 - abs(i) * 0.22
        shapes.box(wall, (2.1, 0.08, height), (x, y, 0.5 + height / 2), (0, 0, -i * 14))
        shapes.box(solid("#0A0D12", 0.4, 0.5), (2.2, 0.06, height + 0.12), (x, y + 0.09, 0.5 + height / 2), (0, 0, -i * 14))
    sun_of_may(7.55, 3.1)


def sun_of_may(y, z, radius=0.62):
    """Sixteen straight rays and sixteen waving ones round a plain disc."""
    gold = glow(GOLD, 2.2)
    shapes.lathe(gold, [(0.01, 0), (radius, 0), (radius, 0.05), (0.01, 0.05)], (0, y, z), 90, rotation=(90, 0, 0))
    for i in range(32):
        angle = math.tau * i / 32
        length, sway = (0.62, 0.0) if i % 2 else (0.5, 0.05)
        verts, faces = [], []
        for step in range(9):
            t = step / 8
            r = radius * 1.12 + length * t
            middle, half = sway * math.sin(t * math.tau), 0.055 * (1 - t) + 0.004
            for side in (-1, 1):
                a = angle + (middle + side * half) / r
                verts.append((math.cos(a) * r, y - 0.05, z + math.sin(a) * r))
            if step:
                n = 2 * step
                faces.append((n - 2, n - 1, n + 1, n))
        shapes.place(shapes.mesh_from(verts, faces), gold)


def rig():
    truss = solid("#1A1D22", 0.4, 0.8)
    for y in (-1.2, 3.2):
        for dz in (0, 0.35):
            shapes.box(truss, (20, 0.05, 0.05), (0, y, 6.3 + dz))
        for i in range(40):
            shapes.box(truss, (0.6, 0.03, 0.03), (-9.75 + i * 0.5, y, 6.47), (0, 36 if i % 2 else -36, 0))
    for i, x in enumerate((-6.5, -4.2, -2.1, 0, 2.1, 4.2, 6.5)):
        y = -1.2 if i % 2 else 3.2
        shapes.lathe(solid("#0D0F12", 0.5, 0.6), [(0.05, 0.3), (0.14, 0.26), (0.17, 0), (0.15, 0), (0.12, 0.2)], (x, y, 5.95), 20)
        colour = "#FFF1DC" if i % 2 else CELESTE
        stage.light("SPOT", (x, y, 5.9), colour, 1500 if i % 2 else 1300, (x * 0.55, 1.6, 0.3), 0.05, 26, 0.35)


def crew():
    """Two cameras and the first rows of the audience, dark against the set."""
    black = solid("#08090B", 0.5, 0.3)
    for x, y, turn in ((-3.9, -4.6, -28), (4.7, -4.2, 30)):
        for i in range(3):
            angle = math.tau * i / 3 + 0.4
            shapes.tube(black, [(x, y, 1.15), (x + math.cos(angle) * 0.55, y + math.sin(angle) * 0.55, -0.3)], 0.025)
        shapes.box(black, (0.3, 0.62, 0.34), (x, y, 1.4), (0, 0, turn), bevel=0.02)
        ahead = math.radians(turn + 90)
        shapes.tube(black, [(x, y, 1.4), (x + math.cos(ahead) * 0.6, y + math.sin(ahead) * 0.6, 1.4)], 0.11, 20)
        shapes.box(glow("#FF3B2A", 30), (0.03, 0.03, 0.03), (x + 0.1, y - 0.1, 1.62))
        for person in people.crowd([(x - math.cos(ahead) * 0.75, y - math.sin(ahead) * 0.75)], 3, 180 + turn, ("stand",)):
            person.location.z = -0.3
    rng = random.Random(4)
    seats = [(-7.5 + i * 0.62 + rng.uniform(-0.08, 0.08), -5.0 - row * 0.8) for row in range(3) for i in range(25)]
    for person in people.crowd(seats, 6, 180, ("stand",)):
        person.location.z = -0.72


def build():
    stage.sky([(0.0, "#010203"), (1.0, "#020409")], 0.3)
    stage_floor()
    video_wall()
    for x, y, turn in ((-3.3, 0.9, 14), (-1.12, 1.7, 5), (1.12, 1.7, -5), (3.3, 0.9, -14)):
        lectern(x, y, turn)
    rig()
    crew()
    haze((30, 24, 9), 0.02)
    stage.light("AREA", (0, -5, 5), "#CFE2FF", 90, (0, 1.5, 0.8), 3, visible=False)


WIDE = lambda: stage.camera((-1.6, -8.6, 1.35), (-0.4, 2, 1.9), 32, 10.2, 1.6, (-0.12, 0.02))  # noqa: E731
TALL = lambda: stage.camera((0, -9.0, 1.35), (0, 2, 2.4), 32, 9.8, 2.0)  # noqa: E731
