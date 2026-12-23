"""Political career: a neighbourhood corner at dusk, posters on the wall and a jacaranda in flower."""

import math
import random

from .. import buildings, people, shapes, stage, street
from ..shading import glow, solid, wet_paving, window_pane

SKY = [(0.45, "#14141C"), (0.5, "#F7B57A"), (0.53, "#E08F76"), (0.6, "#8E7FA0"), (0.72, "#46639A"), (1.0, "#182E60")]
EXPOSURE = 0.45


def jacaranda(x, y, height=7.5, seed=2):
    rng = random.Random(seed)
    bark = solid("#3B3029", 0.95, bump=0.7, scale=2)
    crown = []

    def grow(start, heading, length, radius, depth):
        points = [start]
        for _ in range(4):
            heading = [h + rng.uniform(-0.16, 0.16) for h in heading]
            size = math.hypot(*heading)
            last = points[-1]
            points.append(tuple(last[i] + heading[i] / size * length / 4 for i in range(3)))
        shapes.tube(bark, points, radius, 8, 0.65)
        if depth == 0:
            crown.append(points[-1])
            crown.append(points[2])
            return
        for i in range(3):
            angle = math.tau * (i / 3) + rng.uniform(-0.5, 0.5)
            spread = [heading[0] + math.cos(angle) * 0.85, heading[1] + math.sin(angle) * 0.85, heading[2] * 0.7 + 0.35]
            grow(points[-1], spread, length * 0.72, radius * 0.62, depth - 1)

    grow((x, y, 0), [0.05, 0, 1], height * 0.36, 0.2, 3)
    verts, faces = [], []
    for cx, cy, cz in crown:
        for _ in range(330):
            r = 0.85 * rng.random() ** 0.45
            a, b = rng.uniform(0, math.tau), math.acos(rng.uniform(-1, 1))
            px, py, pz = cx + r * math.sin(b) * math.cos(a), cy + r * math.sin(b) * math.sin(a), cz + r * math.cos(b) * 0.7
            _petal(verts, faces, rng, px, py, pz, rng.uniform(0.03, 0.06))
    for _ in range(2600):
        r, a = 4.2 * rng.random() ** 0.6, rng.uniform(0, math.tau)
        _petal(verts, faces, rng, x + r * math.cos(a), y + r * math.sin(a), 0.16 if abs(y + r * math.sin(a) - y) < 1.6 else 0.02, 0.035, True)
    shapes.place(shapes.mesh_from(verts, faces), solid("#8C78D8", 0.7, sheen=0.4))


def _petal(verts, faces, rng, x, y, z, size, flat=False):
    a = len(verts)
    turn, tilt = rng.uniform(0, math.tau), 0 if flat else rng.uniform(-1, 1)
    for k in range(4):
        angle = turn + k * math.pi / 2
        verts.append((x + math.cos(angle) * size, y + math.sin(angle) * size, z + math.sin(angle + turn) * size * tilt))
    faces.append((a, a + 1, a + 2, a + 3))


def poster(x, y, z, seed):
    """An election poster: a colour field, a bust and bars where the slogan goes."""
    rng = random.Random(seed)
    field, ink = rng.choice((("#6FA8D8", "#F4F2EA"), ("#F2C230", "#1B2A4A"), ("#C23A2E", "#F4F2EA"), ("#ECE8DD", "#C23A2E")))
    tilt = rng.uniform(-1.2, 1.2)
    shapes.box(solid(field, 0.8, grime=0.25, scale=3), (0.72, 0.008, 1.05), (x, y, z), (0, tilt, 0))
    shade = solid("#2A2D35", 0.8)
    shapes.lathe(shade, [(0.001, -0.004), (0.12, -0.004), (0.12, 0.004), (0.001, 0.004)], (x, y - 0.008, z + 0.18), 28, rotation=(90, 0, 0), scale=(0.85, 1.1, 1))
    bust = [(-0.24, -0.16), (0.24, -0.16), (0.21, -0.02), (0.07, 0.07), (-0.07, 0.07), (-0.21, -0.02)]
    shapes.panel(shade, bust, y - 0.009, (x, 0, z))
    for width, dz, tall in ((0.6, -0.27, 0.11), (0.44, -0.41, 0.06)):
        shapes.box(solid(ink, 0.8), (width, 0.004, tall), (x, y - 0.007, z + dz), (0, tilt, 0))


def kiosk(x, y):
    """The newsstand, open and lit, with rows of magazines."""
    green = solid("#1F4433", 0.45, 0.2, grime=0.3)
    shapes.slab(green, 3.0, 1.7, 0.7, x, y, 0.14)
    for side in (-1, 1):
        shapes.slab(green, 0.1, 1.7, 2.5, x + side * 1.45, y, 0.14)
    shapes.slab(green, 3.0, 0.1, 2.5, x, y + 0.8, 0.14)
    shapes.slab(green, 3.5, 2.7, 0.14, x, y - 0.35, 2.62, bevel=0.03)
    shapes.box(glow("#FFD9A0", 11), (2.5, 0.12, 0.05), (x, y - 0.3, 2.58))
    stage.light("AREA", (x, y - 0.4, 2.5), "#FFCB8C", 95, (x, y, 0), 1.6, visible=False)
    rng = random.Random(5)
    for row in range(4):
        for i in range(11):
            colour = rng.choice(("#C23A2E", "#F2C230", "#3E78B5", "#F0ECE2", "#2B2B33", "#D77A3A", "#5E8C5A"))
            spot = (x - 1.25 + i * 0.25, y + 0.66 - (3 - row) * 0.14, 1.02 + row * 0.36)
            shapes.box(solid(colour, 0.35), (0.2, 0.012, 0.28), spot, (-18, 0, 0))


def bus(x, y):
    """A city bus with its lights on."""
    red, cream = solid("#B3231F", 0.25, 0.2, coat=0.8, grime=0.15), solid("#E9E2D0", 0.3, coat=0.6)
    shapes.box(red, (10.6, 2.5, 1.25), (x, y, 1.0), bevel=0.14)
    shapes.box(cream, (10.5, 2.46, 0.5), (x, y, 2.9), bevel=0.16)
    shapes.box(window_pane(1.0, "#FFE0B0", 2.4), (10.2, 2.36, 1.1), (x, y, 2.15))
    for i in range(8):
        shapes.box(red, (0.1, 2.48, 1.15), (x - 5.15 + i * 1.47, y, 2.15))
    for px in (-3.3, 3.1):
        shapes.lathe(solid("#0D0D0E", 0.85), [(0.3, 0), (0.5, 0.02), (0.5, 0.26), (0.3, 0.28)], (x + px, y - 1.05, 0.5), 32, rotation=(90, 0, 0))
        shapes.lathe(solid("#B9BCC0", 0.3, 0.9), [(0.001, 0.0), (0.29, 0.02), (0.29, 0.2)], (x + px, y - 1.08, 0.5), 32, rotation=(90, 0, 0))
    for side in (-1, 1):
        shapes.lathe(glow("#FFE7C0", 60), [(0.001, 0), (0.12, 0), (0.12, 0.03), (0.001, 0.03)], (x - 5.33, y + side * 0.85, 0.95), 20, rotation=(0, 90, 0))
        stage.light("SPOT", (x - 5.4, y + side * 0.85, 0.95), "#FFE2B4", 500, (x - 16, y + side * 0.9, 0), 0.1, 60, 0.6)


def hanging_lamp(x, y, z=5.6):
    wire = solid("#0B0B0C", 0.7)
    points = [(x, y - 7 + i * 1.4, z + 0.5 + 0.28 * ((i - 5) / 5) ** 2) for i in range(11)]
    shapes.tube(wire, points, 0.012, 6)
    shapes.lathe(solid("#2A2D2B", 0.4, 0.7), [(0.3, 0), (0.22, 0.1), (0.06, 0.2), (0.03, 0.4)], (x, y, z), 24, caps=False)
    shapes.lathe(glow("#FFC47E", 45), [(0.001, -0.06), (0.1, -0.03), (0.12, 0.05), (0.05, 0.1)], (x, y, z), 20)
    stage.light("POINT", (x, y, z - 0.15), "#FFB368", 900, size=0.15)


def build():
    stage.sky(SKY, 0.65, clouds=0.6, cloud_colour="#E39A84", cloud_scale=2.3, sun_side=38, sun_glow="#FFA868")
    shapes.ground(wet_paving("#4A4744", 0.16, 0.5), 200, 0)
    pavement = solid("#8B857C", 0.75, grime=0.35, bump=0.3)
    shapes.slab(pavement, 80, 4.2, 0.14, 0, 5.1, 0, bevel=0.03)
    x = -21.0
    for width, colour, height, seed in ((7.5, "#B98A5E", 5.2, 1), (6.4, "#8FA7A6", 6.0, 2), (8.6, "#C9A24F", 5.4, 3), (0.1, "#777777", 3, 4)):
        x = buildings.house(x, 7.2, width, colour, height, seed) if width > 1 else x
    shapes.slab(solid("#A09686", 0.95, grime=0.5, bump=0.5), 9, 0.3, 3.4, x + 4.5, 7.35)
    for row in range(2):
        for i in range(10):
            poster(x + 0.75 + i * 0.83, 7.17, 1.05 + row * 1.12, row * 20 + i)
    x += 9
    for width, colour, height, seed in ((7.0, "#B5645A", 5.8, 7), (8.0, "#D2C7B0", 5.2, 8), (7.0, "#7F9486", 6.2, 9)):
        x = buildings.house(x, 7.2, width, colour, height, seed)
    for i, bx in enumerate((-24, -8, 9, 25)):
        buildings.office(bx, 40 + 5 * (i % 2), 13, 12, 22 + 7 * ((i * 5) % 3), 70 + i, 0, 0.5)
    jacaranda(-2.4, 4.0)
    jacaranda(15.5, 4.2, 7, 6)
    kiosk(7.6, 4.6)
    bus(15.5, -1.4)
    hanging_lamp(2.2, 0.4)
    hanging_lamp(-13, 0.6)
    street.lamp_post(11.4, 3.6, 4.4, 1, strength=14)
    walkers = [(4.6, 4.7), (5.3, 4.3), (8.2, 3.2), (-6.5, 5.4), (-7.1, 5.2), (0.6, 5.2), (12.6, 4.6)]
    for i, person in enumerate(people.crowd(walkers, 9, 90, ("stand", "stand", "phone"))):
        person.location.z = 0.14
        person.rotation_euler.z = math.radians((95, -80, 175, 100, -95, 170, 60)[i])


WIDE = lambda: stage.camera((-3.4, -10.2, 1.62), (1.2, 6, 2.65), 29, 13.5, 2.2, (-0.12, 0.03))  # noqa: E731
TALL = lambda: stage.camera((1.0, -10.6, 1.62), (3.0, 6, 3.3), 30, 14, 2.2)  # noqa: E731
