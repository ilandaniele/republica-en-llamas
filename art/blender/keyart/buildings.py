"""City blocks for the distance and houses for the street."""

import math
import random

from . import shapes
from .shading import solid, window_pane

FACES = ("#C9BBA6", "#B7A894", "#D6CBB8", "#A89C8E", "#BCAFA4")


def office(x, y, width, depth, height, seed=1, turn=0.0, lit=0.35, storey=3.4):
    """A block with a regular grid of windows, cornices and water tanks. Its front looks at -Y before `turn`."""
    rng = random.Random(seed)
    angle = math.radians(turn)
    wall = solid(rng.choice(FACES), 0.9, grime=0.35, bump=0.2)

    def put(obj):
        px, py, pz = obj.location
        obj.location = (x + px * math.cos(angle) - py * math.sin(angle), y + px * math.sin(angle) + py * math.cos(angle), pz)
        obj.rotation_euler.z += angle
        return obj

    put(shapes.slab(wall, width, depth, height, 0, depth / 2))
    for z in (storey * 1.25, height - storey, height):
        put(shapes.slab(wall, width + 0.7, depth + 0.7, 0.35, 0, depth / 2, z))
    columns, floors = max(int(width / 3.1), 2), int((height - storey) / storey)
    glass = window_pane(lit, curtains=False)
    pane = sill = None
    for floor in range(floors):
        for column in range(columns):
            px = -width / 2 + (column + 0.5) * width / columns
            pz = storey * 1.45 + floor * storey
            if pane is None:
                pane = put(shapes.box(glass, (1.25, 0.06, 2.0), (px, -0.01, pz + 1.0)))
                sill = put(shapes.box(wall, (1.7, 0.45, 0.14), (px, -0.12, pz - 0.05)))
                continue
            for part, dy, dz in ((pane, -0.01, 1.0), (sill, -0.12, -0.05)):
                spot = (x + px * math.cos(angle) - dy * math.sin(angle), y + px * math.sin(angle) + dy * math.cos(angle), pz + dz)
                shapes.copy(part, spot)
    for _ in range(2):
        put(shapes.slab(wall, rng.uniform(3, 6), 4, rng.uniform(2, 5), rng.uniform(-0.3, 0.3) * width, depth * 0.5, height))


def cabildo(x, y):
    """The white colonial town hall with its two arcades and tower, facing -Y."""
    lime = solid("#EDE7DA", 0.9, grime=0.22, bump=0.2)
    tile = solid("#8E4A33", 0.85, grime=0.4, bump=0.5)
    dark = solid("#1E1814", 0.95)
    for level, arch_height in ((0, 4.4), (5.6, 4.0)):
        for i in range(11):
            at = (x - 20 + i * 4, y, level)
            shapes.pierced_wall(lime, 4, 5.6, shapes.arch_outline(2.7, arch_height, True), 0, 0.9, at)
        shapes.run(lime, [(0, 0), (0.35, 0.1), (0.35, 0.4), (0, 0.4)], (x - 22, y, level + 5.3), (x + 22, y, level + 5.3))
    shapes.slab(dark, 43.8, 0.3, 11, x, y + 4)
    shapes.slab(lime, 44, 8, 0.3, x, y + 4.5, 11.2)
    roof = [(x - 22.5, y - 0.6, 11.4), (x + 22.5, y - 0.6, 11.4), (x + 22.5, y + 9, 13.4), (x - 22.5, y + 9, 13.4)]
    shapes.place(shapes.mesh_from(roof, [(0, 1, 2, 3)]), tile)
    shapes.slab(lime, 6.4, 6.4, 19, x, y - 0.4)
    for z in (11.6, 17.4, 19):
        shapes.slab(lime, 7.2, 7.2, 0.45, x, y - 0.4, z, bevel=0.06)
    opening = shapes.arch_outline(2.0, 3.6, True)
    shapes.panel(dark, opening, y - 3.62, (x, 0, 13))
    shapes.slab(lime, 4.4, 4.4, 4.4, x, y - 0.4, 19.4)
    shapes.panel(dark, shapes.arch_outline(1.5, 2.8, True), y - 2.62, (x, 0, 20))
    shapes.lathe(lime, [(2.3, 0), (2.2, 0.8), (1.6, 1.9), (0.6, 2.6), (0.3, 3.4), (0.04, 6)], (x, y - 0.4, 23.8), 24)


def piramide(x, y):
    """The May Pyramid: a white obelisk on a plinth with a small statue."""
    lime = solid("#F1EDE3", 0.75, grime=0.18)
    for size, z, height in ((5.2, 0, 0.7), (4.2, 0.7, 0.6), (3.2, 1.3, 2.7), (3.7, 4.0, 0.4)):
        shapes.slab(lime, size, size, height, x, y, z, bevel=0.05)
    shaft = [(1.75, 4.4), (1.05, 14.4), (1.2, 14.5), (1.2, 14.9), (0.5, 15.1)]
    shapes.lathe(lime, shaft, (x, y, 0), 4, 20, (0, 0, 45))
    robe = [(0.6, 15), (0.5, 15.6), (0.33, 16.6), (0.42, 17.2), (0.12, 17.5), (0.2, 17.9), (0.02, 18.2)]
    shapes.lathe(lime, robe, (x, y, 0), 16, 80)


def house(x, y, width, colour, height=5.4, seed=1, door=True):
    """A low italianate house on the building line, facing -Y; returns its right edge."""
    rng = random.Random(seed)
    wall = solid(colour, 0.92, grime=0.42, bump=0.35)
    trim = solid("#D8CFC0", 0.85, grime=0.35, bump=0.2)
    shutter = solid(rng.choice(("#2F4A3C", "#5A3524", "#33475C")), 0.6, grime=0.3)
    count = max(2, round(width / 2.9))
    step = width / count
    entrance = rng.randrange(count) if door else -1
    for i in range(count):
        px = x + (i + 0.5) * step
        is_door = i == entrance
        opening, sill = shapes.arch_outline(1.15, 3.3 if is_door else 2.5, False), 0.12 if is_door else 0.95
        shapes.pierced_wall(wall, step, height, opening, sill, 0.35, (px, y, 0))
        frame = [(a, b + sill) for a, b in opening]
        shapes.band(trim, frame, 0.16, 0.07, (px, y, 0))
        if is_door:
            shapes.box(shutter, (1.15, 0.08, 2.6), (px, y + 0.26, sill + 1.3))
            shapes.panel(window_pane(1.0, strength=2.4), [(a, b * 0.2) for a, b in shapes.arch_outline(1.05, 3.0, False)], y + 0.24, (px, 0, sill + 2.65))
            shapes.slab(trim, 1.5, 0.5, 0.12, px, y - 0.05)
        else:
            shapes.panel(window_pane(0.6, strength=2.6), frame, y + 0.33, (px, 0, 0))
            for side in (-1, 1):
                shapes.box(shutter, (0.56, 0.05, 2.5), (px + side * 0.62, y - 0.1, sill + 1.25), (0, 0, side * 24))
            for k in range(8):
                shapes.box(solid("#17191B", 0.5, 0.6), (0.018, 0.018, 2.5), (px - 0.49 + k * 0.14, y + 0.03, sill + 1.25))
            shapes.slab(trim, 1.5, 0.3, 0.1, px, y - 0.05, sill - 0.1)
        shapes.slab(trim, 1.6, 0.24, 0.12, px, y - 0.06, sill + opening[2][1] + 0.3)
    middle = x + width / 2
    shapes.slab(solid("#6E675F", 0.95, grime=0.4, bump=0.4), width, 0.08, 0.7, middle, y - 0.02)
    shapes.run(trim, [(0, 0), (0.18, 0.05), (0.3, 0.25), (0.34, 0.4), (0, 0.4)], (x, y, height - 0.5), (x + width, y, height - 0.5))
    shapes.slab(wall, width, 0.3, 0.9, middle, y + 0.15, height)
    shapes.slab(trim, width + 0.06, 0.4, 0.12, middle, y + 0.12, height + 0.9)
    shapes.slab(wall, width, 9, height - 0.2, middle, y + 5.2)
    return x + width
