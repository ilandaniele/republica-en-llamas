"""Daily challenge: the president's desk at night, the obelisk through the window."""

import math
import random

from .. import buildings, desk, shapes, stage
from ..shading import flag_cloth, glow, solid

SKY = [(0.45, "#0A0A10"), (0.5, "#C46A4A"), (0.53, "#7A4A62"), (0.6, "#2C3560"), (0.8, "#0C1838"), (1.0, "#060C20")]
EXPOSURE = 0.3
TABLE = 0.78


def room():
    panelling = desk.wood("#1E110B", "#4B2C1A", 0.35)
    shapes.sheet(solid("#5A1F1C", 1.0, bump=0.8, scale=8, sheen=0.6), 12, 10, (0, 0, 0))
    for side in (-1, 1):
        shapes.box(panelling, (3.2, 0.25, 4.4), (side * 3.75, 3.4, 2.2))
        for dz, height in ((0.55, 0.8), (2.4, 2.5)):
            shapes.box(panelling, (1.5, 0.06, height), (side * 3.1, 3.26, dz), bevel=0.03)
        shapes.box(panelling, (0.25, 9, 4.4), (side * 4.6, 0, 2.2))
    shapes.box(panelling, (4.4, 0.25, 0.55), (0, 3.4, 0.27))
    shapes.box(panelling, (4.4, 0.25, 0.7), (0, 3.4, 4.05))
    frame = solid("#E6DFD2", 0.4, coat=0.3)
    for i in range(5):
        shapes.box(frame, (0.07, 0.1, 3.2), (-2.12 + i * 1.06, 3.4, 2.1))
    for z in (0.58, 2.7, 3.68):
        shapes.box(frame, (4.4, 0.1, 0.08), (0, 3.4, z))
    velvet = solid("#6B1D22", 0.95, sheen=0.8)
    for side in (-1, 1):
        verts, faces = [], []
        for i in range(61):
            t = i / 60
            fold = math.sin(t * 46) * 0.06
            for z in (0.02, 1.4, 3.95):
                pinch = 1 - 0.35 * math.exp(-(((z - 1.4) / 0.7) ** 2))
                verts.append((side * (2.5 - 0.95 * t * pinch), 3.12 + fold, z))
        for i in range(60):
            for k in range(2):
                a = i * 3 + k
                faces.append((a, a + 1, a + 4, a + 3))
        shapes.place(shapes.mesh_from(verts, faces, 180), velvet)


def city():
    lime = solid("#E9E4D8", 0.7)
    shaft = [(3.4, 0), (3.4, 52), (2.5, 63), (0.02, 67.5)]
    shapes.lathe(lime, [(r * 1.414 / 1.0, h) for r, h in shaft], (18, 230, 0), 4, 20, (0, 0, 45))
    for side in (-1, 1):
        stage.light("SPOT", (18 + side * 16, 206, 2), "#FFE3BC", 260000, (18, 230, 44), 1.0, 40, 0.6)
    rng = random.Random(6)
    for i in range(26):
        side = -1 if i % 2 else 1
        x, y = 18 + side * rng.uniform(20, 120), rng.uniform(120, 330)
        height = rng.uniform(26, 62)
        buildings.office(x, y, rng.uniform(16, 26), 14, height, 90 + i, 0, 0.55)
    shapes.ground(solid("#0B0D14", 0.35, bump=0.2), 1600, -0.4)
    spark = [glow(colour, 22) for colour in ("#FFC98A", "#FF5A3A", "#FFF0D8", "#FFB35E")]
    for i in range(220):
        near = rng.uniform(60, 420)
        spot = (rng.gauss(18, 14 + near * 0.12), near, rng.uniform(0.5, 6))
        shapes.box(spark[i % 4], (0.35, 0.35, 0.35), spot)


def hanging_flag(x, y, top):
    """The ceremonial flag at rest on its pole, gathered in folds."""
    verts, faces, across, down = [], [], 72, 14
    for r in range(down + 1):
        v = r / down
        width = 0.09 + 0.36 * v ** 0.7
        for c in range(across + 1):
            u = c / across
            fold = math.sin(u * math.tau * 5 + v * 0.8) * (0.02 + 0.045 * v)
            verts.append((x + width * (u - 0.12) + fold * 0.3, y - fold - 0.03, top - 1.55 * v - 0.18 * u))
    for r in range(down):
        for c in range(across):
            a = r * (across + 1) + c
            faces.append((a, a + across + 1, a + across + 2, a + 1))
    mesh = shapes.mesh_from(verts, faces, 180)
    layer = mesh.uv_layers.new()
    for loop in mesh.loops:
        r, c = divmod(loop.vertex_index, across + 1)
        layer.data[loop.index].uv = (r / down, c / across)
    shapes.place(mesh, flag_cloth())


def telephone(x, y, z, turn):
    red = solid("#B3141A", 0.12, coat=1.0)
    parts = [
        shapes.box(red, (0.2, 0.22, 0.06), (0, 0, 0.032), bevel=0.02),
        shapes.box(red, (0.16, 0.13, 0.07), (0, 0.03, 0.085), (14, 0, 0), bevel=0.024),
        shapes.box(red, (0.25, 0.042, 0.032), (0, 0.045, 0.148), bevel=0.014),
    ]
    for side in (-1, 1):
        parts.append(shapes.lathe(red, [(0.001, 0), (0.034, 0.004), (0.036, 0.03), (0.02, 0.045), (0.001, 0.046)], (side * 0.104, 0.045, 0.105), 28, 60))
    parts.append(shapes.lathe(solid("#E9E6DF", 0.25), [(0.001, 0), (0.052, 0), (0.052, 0.006), (0.001, 0.008)], (0, -0.062, 0.066), 40, rotation=(16, 0, 0)))
    for i in range(10):
        a = math.radians(40 + i * 28)
        hole = (math.cos(a) * 0.037, -0.062 + math.sin(a) * 0.036, 0.0755 + math.sin(a) * 0.0102)
        parts.append(shapes.lathe(solid("#17181A", 0.6), [(0.001, 0), (0.0068, 0), (0.0068, 0.002), (0.001, 0.002)], hole, 14, rotation=(16, 0, 0)))
    angle = math.radians(turn)
    for part in parts:
        px, py, pz = part.location
        part.location = (x + px * math.cos(angle) - py * math.sin(angle), y + px * math.sin(angle) + py * math.cos(angle), z + pz)
        part.rotation_euler.z += angle
    cord = []
    for i in range(160):
        t = i / 159
        a = t * math.tau * 22
        cord.append((x - 0.12 - 0.16 * t + math.cos(a) * 0.006, y + 0.04 - 0.1 * math.sin(t * math.pi), z + 0.11 * (1 - t) ** 3 + 0.008 + math.sin(a) * 0.006))
    shapes.tube(red, cord, 0.0022, 6)


def table_lamp(x, y, z):
    brass = solid("#C99B47", 0.2, 1.0)
    shapes.lathe(brass, [(0.1, 0), (0.1, 0.012), (0.03, 0.03), (0.012, 0.06), (0.012, 0.34)], (x, y, z), 40)
    green = solid("#0F5A3B", 0.12, coat=1.0)
    verts, faces = [], []
    for i in range(25):
        a = math.pi * i / 24
        for dx in (-0.14, 0.14):
            verts.append((x + dx, y + math.cos(a) * 0.075, z + 0.335 + math.sin(a) * 0.062))
    for i in range(24):
        n = 2 * i
        faces.append((n, n + 1, n + 3, n + 2))
    shade = shapes.place(shapes.mesh_from(verts, faces, 80), green)
    shade.modifiers.new("thick", "SOLIDIFY").thickness = 0.004
    shapes.box(glow("#FFDDA8", 42), (0.2, 0.024, 0.024), (x, y, z + 0.345), bevel=0.01)
    stage.light("AREA", (x, y, z + 0.33), "#FFC98C", 15, (x, y - 0.05, z), 0.16, visible=False)


def build():
    stage.sky(SKY, 0.5, clouds=0.4, cloud_colour="#6A4A66", cloud_scale=2.2)
    room()
    city()
    shapes.box(desk.wood("#2A140C", "#7A4426", 0.2, coat=0.7), (2.5, 1.2, 0.06), (0, 0, TABLE - 0.03), bevel=0.012)
    shapes.box(desk.wood("#24110A", "#5C321C"), (2.3, 1.0, 0.7), (0, 0.04, 0.38), bevel=0.01)
    leather = solid("#1D3A2D", 0.45, grime=0.2, bump=0.4, scale=12)
    shapes.box(leather, (0.78, 0.5, 0.006), (0.05, -0.28, TABLE + 0.003), bevel=0.002)
    telephone(-0.52, 0.06, TABLE, 24)
    table_lamp(0.62, 0.22, TABLE)
    top = desk.pile(0.86, -0.12, TABLE, 6, 8, 3)
    desk.paper(0.84, -0.12, top + 0.001, 14, 6)
    desk.paper(0.0, -0.27, TABLE + 0.008, 6, 2)
    desk.paper(0.12, -0.3, TABLE + 0.0095, -9, 7)
    desk.pen(0.2, -0.36, TABLE + 0.011, 38)
    desk.mate(0.4, -0.02, TABLE, 200)
    desk.pile(-0.92, 0.16, TABLE, 3, -14, 12)
    shapes.tube(solid("#C99B47", 0.2, 1.0), [(-1.42, 2.5, 0), (-1.42, 2.5, 2.76)], 0.018, 14)
    hanging_flag(-1.42, 2.5, 2.68)
    shapes.lathe(solid("#C99B47", 0.2, 1.0), [(0.001, 0), (0.04, 0.03), (0.04, 0.07), (0.001, 0.16)], (-1.42, 2.5, 2.74), 20)
    stage.light("AREA", (-2.4, 0.6, 3.4), "#FFD0A4", 50, (-1.4, 2.5, 1.8), 0.8, visible=False)
    stage.light("AREA", (2.6, -2.4, 2.8), "#FFC391", 60, (0, 0, TABLE), 1.4, visible=False)
    stage.light("AREA", (0, 3.0, 2.6), "#7C9BE0", 60, (0, 0, TABLE), 2.4, visible=False)


WIDE = lambda: stage.camera((-0.02, -1.62, 1.33), (0.02, 1.2, 1.16), 28, 1.7, 3.2, (-0.14, 0.0))  # noqa: E731
TALL = lambda: stage.camera((0.0, -1.75, 1.38), (0.02, 1.2, 1.22), 32, 1.8, 3.2)  # noqa: E731
