"""Machines, rooms and papers shared by the cards of the wider world, of armed groups and of the press. Sizes in metres."""

import math
import random

from mathutils import Matrix, Vector

from .. import shapes, stage
from ..cast.gear import GEAR
from ..shading import glow, solid
from ..wheels import _shell, _wheel
from . import props


def medical_mask(body):
    """A pale blue mask over the nose and the mouth."""
    cloth = body.clay("#CDEBF2", 0.9, 0.2, 0.6, 2)
    cloth.ball((0, -0.056, -0.052), (0.064, 0.064, 0.046), body.skull)
    cloth.path([(-0.088, 0.02, -0.015), (0, -0.112, -0.03), (0.088, 0.02, -0.015)], [0.007, 0.016, 0.007], body.skull).done()


GEAR["medical_mask"] = medical_mask


def reach(x, y, turn, spot, z=0.0, height=1.0):
    """Where a point of the scene is for somebody at (x, y, z): what `hands` needs to touch it."""
    local = Matrix.Rotation(math.radians(-turn), 3, "Z") @ (Vector(spot) - Vector((x, y, z)))
    return tuple(local / height)


def room(width, depth, height, wall, floor, ceiling="#4A443C", opening=None):
    """Floor, walls and ceiling open towards -Y; `opening` is (x, width, height, sill) of a hole in the back wall."""
    face = wall if not isinstance(wall, str) else solid(wall, 0.9, grime=0.3, bump=0.25)
    ground = floor if not isinstance(floor, str) else solid(floor, 0.55, grime=0.3)
    shapes.slab(ground, width, depth + 5, 0.1, 0, depth / 2 - 2.5, -0.1)
    shapes.slab(solid(ceiling, 0.9), width, depth + 5, 0.1, 0, depth / 2 - 2.5, height)
    for side in (-1, 1):
        shapes.slab(face, 0.2, depth + 5, height, side * width / 2, depth / 2 - 2.5)
    if not opening:
        shapes.slab(face, width, 0.2, height, 0, depth + 0.1)
        return
    x, wide, tall, sill = opening
    hole = [(px + x, pz) for px, pz in shapes.arch_outline(wide, tall, False)]
    shapes.pierced_wall(face, width, height, hole, sill, 0.3, (0, depth, 0))


SEGMENTS = {
    "0": "abcdef", "1": "bc", "2": "abged", "3": "abgcd", "4": "fgbc", "5": "afgcd", "6": "afgedc", "7": "abc", "8": "abcdefg", "9": "abcdfg", "-": "g", " ": "",
}


def digits(text, x, y, z, height, material):
    """Numbers of a lit sign, facing -Y, with their bottom left corner at (x, z)."""
    wide, line = height * 0.5, height * 0.13
    bars = {
        "a": (0, height, 1), "g": (0, height / 2, 1), "d": (0, 0, 1),
        "f": (-wide / 2, height * 0.75, 0), "b": (wide / 2, height * 0.75, 0), "e": (-wide / 2, height * 0.25, 0), "c": (wide / 2, height * 0.25, 0),
    }
    for index, char in enumerate(text):
        middle = x + wide / 2 + index * wide * 1.65
        for name in SEGMENTS[char]:
            dx, dz, flat = bars[name]
            size = (wide, 0.02, line) if flat else (line, 0.02, height / 2)
            shapes.box(material, size, (middle + dx, y, z + dz)).pass_index = 1


def lines(material, x, y, z, widths, gap, thick):
    """Rows of a text that nobody can read, on something that faces -Y; `x` is their left edge."""
    for row, wide in enumerate(widths):
        shapes.box(material, (wide, 0.008, thick), (x + wide / 2, y, z - row * gap))


def bars(tones, x, y, z, width, heights):
    """The columns of a chart that faces -Y, standing on `z`."""
    step = width / len(heights)
    for i, tall in enumerate(heights):
        shapes.slab(solid(tones[i % len(tones)], 0.6), step * 0.7, 0.008, tall, x + (i + 0.5) * step, y, z)


def arrow(material, start, end, y, thick):
    """A flat arrow between two (x, z) points."""
    along = Vector((end[0] - start[0], end[1] - start[1])).normalized()
    side = Vector((-along.y, along.x))
    neck = Vector(end) - along * thick * 3.2
    outline = [Vector(start) - side * thick / 2, neck - side * thick / 2, neck - side * thick * 1.5, Vector(end), neck + side * thick * 1.5, neck + side * thick / 2, Vector(start) + side * thick / 2]
    shapes.panel(material, [tuple(p) for p in outline], y).pass_index = 1


def pickup(colour="#1A1D24", lights=0.0, plate=False):
    """A double-cab pickup that looks at -Y and stands on the origin."""
    paint, dark, glass = solid(colour, 0.25, 0.2, coat=0.8), solid("#111317", 0.7), solid("#1C2A3A", 0.1, coat=0.6)
    _shell(paint, [(-2.6, 0.5), (-2.7, 0.75), (-2.58, 1.12), (-1.3, 1.24), (2.65, 1.2), (2.7, 0.6), (2.6, 0.5)], 0.95, 0.07)
    _shell(glass, [(-1.35, 1.2), (-0.7, 1.82), (0.85, 1.84), (1.0, 1.2)], 0.86, 0.05, 0.86)
    _shell(paint, [(-0.74, 1.8), (-0.62, 1.88), (0.82, 1.9), (0.92, 1.8)], 0.76, 0.04)
    shapes.box(dark, (1.6, 1.45, 0.06), (0, 1.82, 1.2))
    for side in (-1, 1):
        for start, end in (((-1.35, 1.2), (-0.7, 1.84)), ((0.1, 1.2), (0.12, 1.84)), ((0.98, 1.2), (0.86, 1.84))):
            shapes.tube(paint, [(side * 0.875, *start), (side * 0.75, *end)], 0.04, 6)
        for y in (-1.72, 1.7):
            _wheel(side * 1.0, y, 0.43, 0.26)
            shapes.box(dark, (0.05, 1.1, 0.12), (side * 0.95, y, 0.95), bevel=0.02)
        shapes.box(paint, (0.2, 0.12, 0.18), (side * 1.04, -1.0, 1.3), bevel=0.03)
        lamp = glow("#FFF2D0", lights) if lights else solid("#E8EEF2", 0.1)
        shapes.box(lamp, (0.36, 0.06, 0.2), (side * 0.7, -2.65, 0.95), bevel=0.02).pass_index = 1
        shapes.box(paint, (0.08, 1.5, 0.22), (side * 0.9, 1.85, 1.3))
    shapes.box(dark, (0.96, 0.05, 0.3), (0, -2.67, 0.92))
    for z in (0.84, 0.92, 1.0):
        shapes.box(solid("#8E949A", 0.3, 0.8), (0.94, 0.03, 0.025), (0, -2.7, z))
    shapes.box(dark, (1.92, 0.22, 0.24), (0, -2.68, 0.55), bevel=0.05)
    if plate:
        shapes.box(solid("#F0F0EA", 0.5), (0.42, 0.03, 0.12), (0, -2.81, 0.56))


def tank(colour="#5E6A44"):
    """A battle tank whose gun points at -Y."""
    paint, dark, iron = solid(colour, 0.65, grime=0.4, bump=0.1), solid("#191B1A", 0.85), solid("#3A3F3A", 0.5, 0.4)
    _shell(paint, [(-3.2, 0.95), (-2.3, 1.5), (3.0, 1.55), (3.2, 1.0), (2.6, 0.5), (-2.7, 0.5)], 1.45, 0.05)
    for side in (-1, 1):
        track = _shell(dark, [(-3.25, 0.7), (-2.9, 1.08), (2.9, 1.08), (3.2, 0.7), (2.6, 0.02), (-2.6, 0.02)], 0.3, 0.06)
        track.location.x = side * 1.5
        shapes.box(paint, (0.72, 6.1, 0.07), (side * 1.5, 0, 1.2), bevel=0.02)
        for i in range(6):
            shapes.lathe(iron, [(0.001, 0), (0.3, 0), (0.34, 0.05), (0.001, 0.05)], (side * 1.8, -2.1 + i * 0.84, 0.4), 18, rotation=(0, side * 90, 0))
        for i in range(12):
            shapes.box(iron, (0.6, 0.09, 0.05), (side * 1.5, -3.22 + 0.055 * i, 0.72 - 0.062 * i), (-52, 0, 0))
        shapes.lathe(solid("#E8E2CC", 0.2), [(0.001, 0), (0.12, 0), (0.12, 0.06), (0.001, 0.06)], (side * 1.05, -2.78, 1.32), 16, rotation=(90, 0, 0))
    shapes.lathe(paint, [(1.2, 0), (1.28, 0.22), (1.0, 0.62), (0.001, 0.7)], (0, 0.2, 1.52), 28, 40, scale=(1, 1.2, 1))
    shapes.box(iron, (0.6, 0.5, 0.42), (0, -1.15, 1.82), bevel=0.08)
    shapes.tube(paint, [(0, -1.2, 1.84), (0, -4.6, 2.02)], 0.105, 14, 0.85)
    shapes.lathe(iron, [(0.1, 0), (0.15, 0.03), (0.15, 0.4), (0.08, 0.42)], (0, -4.45, 2.012), 16, rotation=(93, 0, 0))
    shapes.lathe(paint, [(0.36, 0), (0.34, 0.16), (0.001, 0.2)], (0.4, 0.4, 2.18), 18)
    shapes.tube(iron, [(-0.7, 0.9, 2.0), (-0.75, 1.0, 4.0)], 0.018, 5)


def hull(tone, length, half, height, x=0.0, waterline="#8A2E26"):
    """The hull of a cargo ship along X, bow at -X, floating on the origin; its deck is at `height`."""
    for colour, low, high, wide in ((waterline, -0.8, height * 0.16, half * 0.94), (tone, height * 0.16, height, half)):
        back, front = length / 2, -length / 2
        outline = [(back, -wide), (front + length * 0.13, -wide), (front + length * 0.05, -wide * 0.66), (front, 0), (front + length * 0.05, wide * 0.66), (front + length * 0.13, wide), (back, wide)]
        count = len(outline)
        verts = [(x + px * (1.0 if z == low else 1.03), py, z) for z in (low, high) for px, py in outline]
        faces = [(i, (i + 1) % count, (i + 1) % count + count, i + count) for i in range(count)] + [tuple(range(count, count * 2))]
        shapes.place(shapes.mesh_from(verts, faces), solid(colour, 0.6, 0.1, grime=0.4, bump=0.1))


BOXES = ("#C8452E", "#2E6EA8", "#E0A02E", "#4E8A5E", "#D8D2C4", "#8A4A7A", "#2E8A8A", "#C86A2E")


def container_ship(length=40.0, half=3.4, height=3.6, tone="#2E4A6E", seed=1, layers=3):
    """A freighter loaded with containers of every colour."""
    rng = random.Random(seed)
    hull(tone, length, half, height)
    white = solid("#EDE8DC", 0.7, grime=0.2)
    stern = length * 0.38
    shapes.slab(white, length * 0.08, half * 1.7, height * 2.0, stern, 0, height)
    shapes.slab(white, length * 0.05, half * 2.1, height * 0.35, stern, 0, height * 2.7)
    for level in range(4):
        shapes.slab(solid("#1E2A34", 0.3), length * 0.083, half * 1.4, height * 0.16, stern, 0, height * (1.3 + level * 0.45))
    shapes.lathe(solid("#D8702E", 0.6), [(half * 0.24, 0), (half * 0.22, height * 0.9)], (stern + length * 0.06, 0, height * 2.6), 16)
    step, first = length * 0.105, -length * 0.4
    for column in range(7):
        for row in range(4):
            for level in range(rng.randint(max(1, layers - 1), layers)):
                size = (step * 0.94, half * 0.44, height * 0.42)
                spot = (first + (column + 0.5) * step, (row - 1.5) * half * 0.46, height * (1.21 + level * 0.43))
                shapes.box(solid(rng.choice(BOXES), 0.6, grime=0.2), size, spot)


def jet(colour="#F2F4F4", stripe="#3E6EA8", windows=9, lit=2.0):
    """A plane along X with its nose at -X, on its wheels. About 13 m long; use the scale of `props.group`."""
    skin, line, dark = solid(colour, 0.25, coat=0.6), solid(stripe, 0.4), solid("#14171C", 0.6)
    body = [(0.02, -6.4), (0.35, -6.1), (0.7, -5.4), (0.92, -4.4), (0.95, 2.6), (0.72, 4.6), (0.3, 6.4), (0.05, 6.8)]
    shapes.lathe(skin, body, (0, 0, 1.75), 28, 60, (0, 90, 0))
    shapes.box(line, (9.6, 0.04, 0.12), (-0.4, -0.95, 1.6))
    for side in (-1, 1):
        wing = [(-1.6, side * 0.6, 1.35), (1.2, side * 0.6, 1.35), (2.6, side * 6.2, 1.75), (1.6, side * 6.2, 1.75)]
        tail = [(4.9, side * 0.3, 2.1), (6.3, side * 0.3, 2.1), (6.9, side * 2.2, 2.3), (6.2, side * 2.2, 2.3)]
        for outline in (wing, tail):
            shapes.place(shapes.mesh_from(outline, [(0, 1, 2, 3)]), skin).modifiers.new("thick", "SOLIDIFY").thickness = 0.12
        shapes.lathe(skin, [(0.3, 0), (0.42, 0.3), (0.4, 1.5), (0.24, 2.0)], (2.3, side * 1.45, 2.2), 20, 60, (0, 90, 0))
        shapes.lathe(dark, [(0.001, 0), (0.33, 0)], (2.28, side * 1.45, 2.2), 20, 60, (0, 90, 0), caps=False)
        shapes.tube(dark, [(0.9, side * 1.1, 1.3), (0.9, side * 1.1, 0.35)], 0.07, 8)
        props.wheel(0.9, side * 1.1 + 0.12, 0.32, 0.32, width=0.24)
        for i in range(windows):
            shapes.box(glow("#FFE0A8", lit), (0.24, 0.05, 0.3), (-3.6 + i * 0.68, side * 0.935, 1.98), bevel=0.02)
    fin = [(4.3, 0, 2.4), (6.5, 0, 2.2), (7.0, 0, 4.7), (6.1, 0, 4.7)]
    shapes.place(shapes.mesh_from(fin, [(0, 1, 2, 3)]), line).modifiers.new("thick", "SOLIDIFY").thickness = 0.12
    shapes.box(dark, (0.6, 1.1, 0.3), (-5.35, 0, 2.18), (0, -24, 0), 0.08)
    shapes.tube(dark, [(-4.4, 0, 1.0), (-4.4, 0, 0.3)], 0.06, 8)
    props.wheel(-4.4, 0.1, 0.26, 0.26, width=0.2)


def suitcase(x, y, turn, tone="#8A4A2C", size=(0.62, 0.22, 0.46), z=0.0):
    """An old suitcase with straps, standing up."""
    def build():
        shapes.slab(solid(tone, 0.6, grime=0.3), *size, bevel=0.03)
        for side in (-1, 1):
            shapes.slab(solid("#3A2416", 0.7), 0.05, size[1] + 0.02, size[2] + 0.01, side * size[0] * 0.28)
        shapes.tube(solid("#2A1A10", 0.6), [(-0.09, 0, size[2]), (-0.08, 0, size[2] + 0.07), (0.08, 0, size[2] + 0.07), (0.09, 0, size[2])], 0.014, 6)

    props.group(build, (x, y, z), turn)


def banknotes(x, y, z, bundles, turn=0.0, size=(0.17, 0.08, 0.022)):
    """Bundles of banknotes in piles of up to ten."""
    paper, band_ = solid("#7FA878", 0.8), solid("#E8DCB0", 0.7)
    for i in range(bundles):
        spot = (x + (i // 10) * (size[0] + 0.02), y + 0.004 * (i % 3), z + size[2] * (i % 10 + 0.5))
        shapes.box(paper, (size[0], size[1], size[2] * 0.92), spot, (0, 0, turn + (i * 37 % 9) - 4), 0.002)
        shapes.box(band_, (size[0] * 0.2, size[1] + 0.003, size[2] * 0.96), spot, (0, 0, turn + (i * 37 % 9) - 4))


def table(x, y, width, depth, tone="#7A4E2C", height=0.78):
    wood = solid(tone, 0.55, grime=0.25)
    shapes.slab(wood, width, depth, 0.07, x, y, height - 0.07, bevel=0.012)
    for side in (-1, 1):
        for deep in (-1, 1):
            shapes.slab(wood, 0.08, 0.08, height - 0.07, x + side * (width / 2 - 0.08), y + deep * (depth / 2 - 0.08))


def sandbags(x, y, turn, columns=6, rows=4):
    def build():
        cloth = solid("#B8A27A", 0.95, grime=0.3, bump=0.3)
        for row in range(rows):
            for column in range(columns - row % 2):
                shapes.box(cloth, (0.6, 0.36, 0.22), ((column - (columns - 1 - row % 2) / 2) * 0.58, 0, 0.11 + row * 0.2), (0, 0, (column * 53 % 11) - 5), 0.09)

    props.group(build, (x, y, 0), turn)


def ceiling_lamp(x, y, z, colour="#FFD9A0", power=300, shade="#20342A"):
    """An enamel shade on its cable with the light that it gives."""
    shapes.lathe(solid(shade, 0.5), [(0.4, 0.0), (0.12, 0.23), (0.04, 0.25)], (x, y, z), 28, caps=False)
    shapes.lathe(glow("#FFE9C0", 6), [(0.01, -0.05), (0.09, 0.03), (0.01, 0.15)], (x, y, z), 16, 80)
    shapes.tube(solid("#15161A", 0.7), [(x, y, z + 0.25), (x, y, z + 2)], 0.012, 6)
    props.lamp((x, y, z - 0.12), colour, power, 0.2)


def loaf(x, y, z, turn=0.0, size=1.0, tone="#C98A4A"):
    """A long bread with its cuts."""
    def build():
        shapes.lathe(solid(tone, 0.85, bump=0.4), [(0.01, -0.2), (0.05, -0.17), (0.07, 0), (0.05, 0.17), (0.01, 0.2)], (0, 0, 0.06), 14, 80, (0, 90, 0))
        for i in range(3):
            shapes.box(solid("#F0D8A0", 0.9), (0.016, 0.07, 0.012), (-0.09 + i * 0.09, 0, 0.126), (0, 0, 28))

    props.group(build, (x, y, z), turn, size)


def fill(colour="#FFE4C4", energy=240, y=4.0):
    """The soft light from behind the camera that keeps the faces readable."""
    stage.light("AREA", (0, -1.2, 3.4), colour, energy, (0, y, 1.2), 2.6, visible=False)
