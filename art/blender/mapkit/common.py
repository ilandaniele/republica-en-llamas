"""Pieces that several map models share: roofs, windows, trees, cars, flags."""
import math

from .palette import *  # noqa: F403
from .sketch import *  # noqa: F403

#: How far a window stands off its wall, so the two never flicker.
PROUD = 0.0003
FRONT, RIGHT, BACK, LEFT = 0, math.pi / 2, math.pi, -math.pi / 2


def windows(width, height, x=0, y=0, z=0, turn=FRONT, columns=3, floors=1, fill=(0.6, 0.6), colour=GLASS, sill=None):
    """A grid of panes on a wall `width` wide whose foot is at `z`; `sill` adds a ledge under each up close."""
    with at(x, y, z, turn):
        for floor in range(floors):
            for column in range(columns):
                px = width * ((column + 0.5) / columns - 0.5)
                pz = height * (floor + 0.52) / floors
                size = (width / columns * fill[0], height / floors * fill[1])
                pane(colour, *size, (px, -PROUD, pz))
                if sill:
                    with detail():
                        box(sill, (size[0] * 1.2, 0.0008, 0.0005), (px, -0.0004, pz - size[1] / 2 - 0.0003))


def all_around(width, depth, height, z=0, x=0, y=0, columns=(3, 2), **options):
    """Windows on the four walls of a block; the back ones only show up close."""
    with at(x, y):
        windows(width, height, 0, -depth / 2, z, FRONT, columns[0], **options)
        windows(depth, height, width / 2, 0, z, RIGHT, columns[1], **options)
        windows(depth, height, -width / 2, 0, z, LEFT, columns[1], **options)
        with detail():
            windows(width, height, 0, depth / 2, z, BACK, columns[0], **options)


def arch(colour, width, height, location, turn=FRONT, sides=6):
    """A round-headed opening facing -Y before `turn`."""
    matrix = pose(location, (0, 0, turn))
    radius = width / 2
    outline = [(-radius, 0), (radius, 0)] + [
        (math.cos(i * math.pi / sides) * radius, height - radius + math.sin(i * math.pi / sides) * radius)
        for i in range(sides + 1)
    ]
    emit([matrix @ Vector((x, -PROUD, z)) for x, z in outline], [tuple(range(len(outline)))], colour, jitter=0.08,
         shades=[0.8, 0.8] + [1.15] * (sides + 1))


def arches(colour, count, width, height, x=0, y=0, z=0, turn=FRONT, fill=0.6):
    """A row of round-headed openings along a wall."""
    with at(x, y, z, turn):
        for i in range(count):
            arch(colour, width / count * fill, height, (width * ((i + 0.5) / count - 0.5), 0, 0))


def balustrade(colour, start, end, height=0.002, count=8):
    """Handrail on evenly spaced posts."""
    (x0, y0, z), (x1, y1, _) = start, end
    beam(colour, (x0, y0, z + height), (x1, y1, z + height), 0.0008, 0.0006)
    with detail():
        for i in range(count + 1):
            t = i / count
            block(colour, 0.0009, 0.0009, height, x0 + (x1 - x0) * t, y0 + (y1 - y0) * t, z)


def deck(colour, width, depth, z, x=0, y=0):
    """A horizontal rectangle: roofs, water, painted ground."""
    slab(colour, [(x + sx * width / 2, y + sy * depth / 2, z) for sx, sy in ((-1, -1), (1, -1), (1, 1), (-1, 1))])


def ledge(colour, width, reach, thickness, front, z):
    """A strip out of a wall that faces -Y: its top and its edge, and its ends up close."""
    left, right, back, top = -width / 2, width / 2, front + reach, z + thickness
    slab(colour, [(left, front, z), (right, front, z), (right, front, top), (left, front, top)])
    slab(colour, [(left, front, top), (right, front, top), (right, back, top), (left, back, top)])
    with detail():
        slab(colour, [(right, front, z), (right, back, z), (right, back, top), (right, front, top)])
        slab(colour, [(left, back, z), (left, front, z), (left, front, top), (left, back, top)])


def parapet(colour, width, depth, z, x=0, y=0, thickness=0.0012, height=0.0014, floor=ROOFING):
    """Flat roof with its rim."""
    deck(floor, width - thickness * 3, depth - thickness * 3, z + 0.0002, x, y)
    for side in (-1, 1):
        box(colour, (width, thickness, height), (x, y + side * (depth - thickness) / 2, z + height / 2))
        box(colour, (thickness, depth - 2 * thickness, height), (x + side * (width - thickness) / 2, y, z + height / 2))


def gable_roof(colour, width, depth, height, z, wall, overhang=0.0018, thickness=0.0009):
    """Two slopes with the ridge along X, over the triangles of the end walls."""
    half, reach = width / 2 + overhang, depth / 2 + overhang
    drop = height * overhang / (depth / 2)
    for side in (-1, 1):
        eave = (side * reach, z - drop)
        outline = [(0, z + height), eave, (eave[0], eave[1] + thickness), (0, z + height + thickness)]
        side_profile(colour, outline, half * 2, jitter=0.05)
    side_profile(wall, [(-depth / 2, z), (depth / 2, z), (0, z + height)], width)
    with detail():
        box(tuple(c * 0.85 for c in colour), (half * 2, 0.0012, 0.0008), (0, 0, z + height + thickness))


def hip_roof(colour, width, depth, height, z, overhang=0.0018):
    """Four slopes up to a ridge along the longer side."""
    w, d = width / 2 + overhang, depth / 2 + overhang
    ridge = max(0.0, w - d)
    verts = [(-w, -d, z), (w, -d, z), (w, d, z), (-w, d, z), (-ridge, 0, z + height), (ridge, 0, z + height)]
    if ridge:
        faces = [(0, 1, 5, 4), (1, 2, 5), (2, 3, 4, 5), (3, 0, 4)]
    else:
        verts = verts[:5]
        faces = [(0, 1, 4), (1, 2, 4), (2, 3, 4), (3, 0, 4)]
    emit(verts, faces, colour, jitter=0.05)
    box(colour, (w * 2, d * 2, 0.0008), (0, 0, z), jitter=0.02)


def tree(x, y, height=0.02, z=0.0, colour=None, spread=1.0):
    """Street tree: a lumpy crown on a thin trunk."""
    colour = colour or sketch.rng.choice((LEAF, LEAF_LIGHT, LEAF_DARK))
    radius = height * 0.36 * spread
    lathe(colour, [(radius * 0.55, z + height * 0.3), (radius * 1.04, z + height * 0.64), (radius * 0.3, z + height)],
          x, y, 0, 5, SMOOTH, jitter=0.08)
    with detail():
        rod(TRUNK, (x, y, z), (x, y, z + height * 0.5), height * 0.035, sides=4)
        for i in range(3):
            angle = i * 2.2 + x * 300
            offset = radius * 0.55
            ball(colour, radius * 0.62, (x + math.cos(angle) * offset, y + math.sin(angle) * offset,
                                         z + height * (0.58 + 0.12 * i)), rough=0.12, jitter=0.1)


def conifer(x, y, height=0.03, z=0.0, tiers=3, sides=8, colour=CONIFER):
    """Fir or cypress: jagged skirts that narrow to a tip."""
    rod(TRUNK, (x, y, z), (x, y, z + height * 0.25), height * 0.03, sides=4)
    for tier in range(tiers):
        t = tier / tiers
        radius = height * 0.26 * (1 - t * 0.72)
        low = z + height * (0.14 + 0.8 * t * 0.9)
        top = min(z + height, low + height * (0.9 / tiers + 0.16))
        points = [
            (x + math.cos(a) * r, y + math.sin(a) * r, low + drop)
            for i in range(sides)
            for a, r, drop in ((
                i * math.tau / sides + tier, radius * (1 if i % 2 else 0.72), 0 if i % 2 else height * 0.03,
            ),)
        ]
        verts = [*points, (x, y, top)]
        faces = [(i, (i + 1) % sides, sides) for i in range(sides)]
        emit(verts, faces, CONIFER_LIGHT if tier % 2 else colour, 40, 0.08, [0.82] * sides + [1.2])


def palm(x, y, height=0.03, z=0.0, fronds=7):
    rod(TRUNK, (x, y, z), (x + height * 0.05, y, z + height * 0.82), height * 0.03, sides=5)
    top = (x + height * 0.05, y, z + height * 0.82)
    for i in range(fronds):
        angle = i * math.tau / fronds
        out, across = (math.cos(angle), math.sin(angle)), (-math.sin(angle), math.cos(angle))
        reach, half = height * 0.3, height * 0.06
        middle = (top[0] + out[0] * reach * 0.5, top[1] + out[1] * reach * 0.5, top[2] + height * 0.1)
        tip = (top[0] + out[0] * reach, top[1] + out[1] * reach, top[2] - height * 0.07)
        left = tuple(m + a * half for m, a in zip(middle, (*across, 0)))
        right = tuple(m - a * half for m, a in zip(middle, (*across, 0)))
        emit([top, right, tip, left], [(0, 1, 3), (1, 2, 3)], LEAF_LIGHT if i % 2 else LEAF, jitter=0.1)


def car(x, y, z=0.0, turn=0.0, colour=None, length=0.0085):
    """A parked car a few millimetres long: body, cabin and four wheels."""
    colour = colour or sketch.rng.choice(CARS)
    with at(x, y, z, turn, length):
        side_profile(colour, [(-0.5, 0.1), (0.5, 0.1), (0.5, 0.26), (0.46, 0.33), (-0.28, 0.33), (-0.5, 0.25)], 0.42)
        side_profile(GLASS, [(-0.3, 0.33), (0.44, 0.33), (0.3, 0.5), (-0.1, 0.5)], 0.36)
        box(colour, (0.35, 0.36, 0.03), (0, 0.1, 0.505))
        with detail():
            for axle in (-0.3, 0.3):
                cylinder(TIRE, 0.1, 0.44, (0, axle, 0.1), 8, (0, math.pi / 2, 0))


def bus(x, y, z=0.0, turn=0.0, colour=RED, length=0.019):
    """Buenos Aires city bus: painted waist and roof, continuous glass, dark wheels."""
    with at(x, y, z, turn, length):
        box(colour, (0.24, 1, 0.13), (0, 0, 0.12))
        box(GLASS, (0.236, 0.97, 0.09), (0, 0.005, 0.225))
        box(WHITE, (0.24, 1, 0.045), (0, 0, 0.29))
        with detail():
            for i in range(6):
                box(WHITE, (0.241, 0.018, 0.09), (0, -0.36 + i * 0.15, 0.225))
            box(STEEL, (0.14, 0.22, 0.03), (0, 0.15, 0.325))
            box(YELLOW, (0.16, 0.012, 0.03), (0, -0.5, 0.285))
        for axle in (-0.32, 0.3):
            cylinder(TIRE, 0.05, 0.25, (0, axle, 0.05), 8, (0, math.pi / 2, 0))


def truck(x, y, z=0.0, turn=0.0, colour=RED, cargo=THATCH, length=0.03):
    """Grain truck: tractor and a long open trailer heaped with grain."""
    with at(x, y, z, turn, length):
        side_profile(colour, [(-0.5, 0.06), (-0.3, 0.06), (-0.3, 0.27), (-0.44, 0.27), (-0.5, 0.17)], 0.17)
        pane(GLASS, 0.14, 0.07, (0, -0.474, 0.215))
        box(STEEL_DARK, (0.1, 0.86, 0.03), (0, 0.04, 0.075))
        box(WHITE, (0.18, 0.7, 0.14), (0, 0.13, 0.17))
        loft(cargo, [[(px * s, 0.13 + py * s, h) for px, py in ((-0.08, -0.34), (0.08, -0.34), (0.08, 0.34), (-0.08, 0.34))]
                     for s, h in ((1, 0.241), (0.55, 0.275))], jitter=0.05)
        with detail():
            for i in range(8):
                box(STONE, (0.186, 0.012, 0.14), (0, -0.2 + i * 0.094, 0.17))
        for axle in (-0.4, -0.2, 0.28, 0.36, 0.44):
            cylinder(TIRE, 0.045, 0.18, (0, axle, 0.045), 8, (0, math.pi / 2, 0))


def flag(x, y, z, width=0.02, height=0.012, stripes=(SKY, WHITE, SKY), turn=0.0):
    """Waving cloth, seen from both sides."""
    with at(x, y, z, turn):
        for i, colour in enumerate(stripes):
            top = height * (1 - i / len(stripes))
            low = top - height / len(stripes)
            steps = [(width * k / 4, math.sin(k * 1.5) * width * 0.08) for k in range(5)]
            verts = [(px, py, h) for h in (low, top) for px, py in steps]
            faces = [(k, k + 1, k + 6, k + 5) for k in range(4)]
            emit(verts, faces, colour, SMOOTH, 0.02)
            emit(verts, [face[::-1] for face in faces], colour, SMOOTH, 0.02)


def flagpole(x, y, height, z=0.0):
    rod(STEEL, (x, y, z), (x, y, z + height), 0.0005, sides=5)
    flag(x, y, z + height * 0.76, height * 0.34, height * 0.2)


def columns(colour, count, width, height, x=0, y=0, z=0, radius=0.0014, sides=8):
    """A row of columns with plinths and capitals."""
    for i in range(count):
        px = x + width * (i / (count - 1) - 0.5)
        cylinder(colour, radius, height, (px, y, z + height / 2), sides, radius2=radius * 0.86)
        with detail():
            for pz in (z + radius * 0.4, z + height - radius * 0.4):
                box(colour, (radius * 2.7, radius * 2.7, radius * 0.8), (px, y, pz))


def pediment(colour, width, depth, height, y=0, z=0):
    """Triangular gable over a colonnade, ridge running front to back."""
    outline = [(-width / 2, 0), (width / 2, 0), (0, height)]
    rings = [[(px, y + side * depth / 2, z + pz) for px, pz in outline] for side in (1, -1)]
    loft(colour, rings)


def steps(colour, width, depth, count, y, z=0.0, rise=0.0012):
    """A flight of steps climbing toward +Y, its back at `y`."""
    for i in range(count):
        reach = depth * (count - i) / count
        block(colour, width + (count - i) * 0.001, reach, rise, 0, y - reach / 2, z + i * rise)


def water_tank(x, y, z, radius=0.0016):
    """The rooftop tank of every Argentine house."""
    lathe(SKY if sketch.rng.random() < 0.4 else ZINC, [(radius, 0), (radius, radius * 1.6), (radius * 0.4, radius * 2.1)],
          x, y, z, sides=8)


def lot(colour=PAVING, size=0.092, kerb=0.002):
    """The ground of one city block."""
    block(colour, size, size, kerb, z=-0.0005)
