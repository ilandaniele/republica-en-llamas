"""Buenos Aires up close: apartment fronts with balconies, street trees, the Obelisco and a government house."""

import math
import random

import numpy as np

from . import rosada, shapes
from .shading import solid, window_pane

IRON = "#1B1F26"
STONES = ("#D9C9AC", "#C9B49A", "#E3D6C0", "#BFA88E", "#D2BFA8")


def _railing(width, height=0.95):
    iron = solid(IRON, 0.5, 0.4)
    for z in (0.06, height * 0.72, height):
        shapes.box(iron, (width, 0.045, 0.045), (0, -0.55, z))
        for side in (-1, 1):
            shapes.box(iron, (0.045, 0.55, 0.045), (side * width / 2, -0.28, z))
    count = int(width / 0.15)
    for i in range(count + 1):
        shapes.box(iron, (0.024, 0.024, height), (-width / 2 + i * width / count, -0.55, height / 2))


def _front_bay(stone, trim, glass, width, storey, balcony, shutter):
    """One window of a front, standing on z = 0."""
    opening = shapes.arch_outline(1.15, storey * 0.72, False)
    shapes.pierced_wall(stone, width, storey, opening, 0.12, 0.4)
    frame = [(x, z + 0.12) for x, z in opening]
    shapes.band(trim, frame, 0.17, 0.09)
    shapes.panel(glass, frame, 0.3)
    wood = solid("#4B3426", 0.6)
    shapes.slab(wood, 0.07, 0.06, storey * 0.72, 0, 0.27, 0.12)
    for z in (0.36, 0.62):
        shapes.slab(wood, 1.15, 0.06, 0.06, 0, 0.27, storey * z + 0.12)
    shapes.slab(trim, 1.7, 0.32, 0.14, 0, -0.1, storey * 0.72 + 0.32)
    if balcony:
        shapes.slab(trim, 1.9, 0.62, 0.13, 0, -0.29, 0)
        for side in (-1, 1):
            shapes.lathe(trim, [(0.05, 0), (0.12, 0.2), (0.16, 0.32)], (side * 0.7, -0.22, -0.32), 8)
        _railing(1.85)
    if shutter:
        for side in (-1, 1):
            shapes.box(solid(shutter, 0.7), (0.5, 0.05, storey * 0.7), (side * 0.84, -0.08, storey * 0.36 + 0.12))
            for k in range(9):
                shapes.box(solid("#1C2A26", 0.8), (0.42, 0.02, 0.03), (side * 0.84, -0.115, storey * (0.09 + k * 0.066) + 0.12))
    shapes.run(trim, [(0, 0), (0.16, 0.04), (0.2, 0.18), (0, 0.18)], (-width / 2, 0, storey - 0.18), (width / 2, 0, storey - 0.18))


def _shop_bay(stone, trim, width, storey, colour, lit):
    opening = shapes.arch_outline(width * 0.76, storey * 0.74, False)
    shapes.pierced_wall(stone, width, storey, opening, 0.05, 0.5)
    if lit:
        shapes.panel(window_pane(1.0, "#FFB860", 2.4), opening, 0.42)
        shapes.slab(solid("#5A3A26", 0.6), 0.08, 0.08, storey * 0.74, 0, 0.36)
    else:
        for k in range(14):
            shapes.slab(solid("#6A7078", 0.5, 0.4), width * 0.76, 0.05 + 0.03 * (k % 2), storey * 0.053, 0, 0.36, 0.03 + k * storey * 0.053)
    for i in range(6):
        tone = colour if i % 2 else "#F0EADC"
        strip = width * 0.84 / 6
        shapes.box(solid(tone, 0.85), (strip, 1.0, 0.035), (-width * 0.42 + strip * (i + 0.5), -0.44, storey * 0.77), (24, 0, 0))
    shapes.run(trim, [(0, 0), (0.24, 0.06), (0.3, 0.3), (0, 0.3)], (-width / 2, 0, storey - 0.3), (width / 2, 0, storey - 0.3))


def front(bays=4, floors=5, seed=1, lit=0.45, storey=3.3, width=2.7, shops=True):
    """An apartment house of the centre facing -Y, with its left corner on the origin. Use inside `props.group`."""
    rng = random.Random(seed)
    stone, trim = solid(rng.choice(STONES), 0.9, grime=0.3, bump=0.15), solid("#F0E6D2", 0.85, grime=0.25)
    glass = window_pane(lit, "#FFA94E", 2.2)
    awning = rng.choice(("#B8322C", "#2E5E9C", "#2F7050", "#C98A2B"))
    shutter = rng.choice((None, "#3F6B5C", "#6B4632"))
    full, ground = bays * width, storey * 1.25
    kinds = {}

    def put(key, build, x, z):
        if key not in kinds:
            before = _names()
            build()
            kinds[key] = [obj for obj in _objects() if obj.name not in before]
            for obj in kinds[key]:
                obj["home"] = tuple(obj.location)
                obj.location.x += x
                obj.location.z += z
        else:
            for obj in kinds[key]:
                home = obj["home"]
                shapes.copy(obj, (home[0] + x, home[1], home[2] + z))

    for b in range(bays):
        x = (b + 0.5) * width
        if shops:
            put(("shop", b % 3 == 1), lambda b=b: _shop_bay(stone, trim, width, ground, awning, b % 3 == 1), x, 0)
        else:
            put("low", lambda: _front_bay(stone, trim, glass, width, ground, False, None), x, 0)
        for f in range(floors):
            has_balcony = (b + f + seed) % 3 != 0
            put(("bay", has_balcony), lambda h=has_balcony: _front_bay(stone, trim, glass, width, storey, h, shutter), x, ground + f * storey)
    top = ground + floors * storey
    shapes.slab(solid("#4A4038", 0.9), full, 10, top, full / 2, 5.5)
    shapes.run(trim, [(0, 0), (0.3, 0.1), (0.62, 0.42), (0.66, 0.6), (0, 0.6)], (0, 0, top), (full, 0, top))
    slate = solid("#4B5468", 0.6, grime=0.3, bump=0.2)
    shapes.place(shapes.mesh_from([(0, 0.2, top + 0.6), (full, 0.2, top + 0.6), (full, 1.8, top + 3.4), (0, 1.8, top + 3.4)], [(0, 1, 2, 3)]), slate)
    shapes.slab(slate, full, 8, 3.3, full / 2, 5.8, top)
    for b in range(bays):
        x = (b + 0.5) * width
        shapes.slab(trim, 1.25, 1.5, 1.9, x, 1.05, top + 0.8, bevel=0.04)
        shapes.box(glass, (0.8, 0.04, 1.3), (x, 0.28, top + 1.75))
        shapes.lathe(trim, [(0.8, 0), (0.78, 0.12), (0.4, 0.34), (0.001, 0.42)], (x, 0.95, top + 2.7), 14)


def _objects():
    import bpy

    return list(bpy.context.collection.objects)


def _names():
    return {obj.name for obj in _objects()}


def tree(x, y, height=6.5, seed=1, colours=("#2F6B38", "#4C8E3E", "#78B04A"), spread=1.0):
    """A leafy street tree: forked trunk and thousands of leaves gathered in clumps."""
    rng = np.random.default_rng(seed)
    bark = solid("#4A3527", 0.95, grime=0.4, bump=0.6)
    fork = height * 0.42
    shapes.tube(bark, [(x, y, 0), (x + 0.05, y, fork * 0.5), (x, y, fork)], 0.17 * height / 6, 10, 0.75)
    clumps = []
    for i in range(13):
        angle, reach = i * 2.4, (0.35 + 0.65 * rng.random()) * height * 0.27 * spread
        centre = np.array([x + math.cos(angle) * reach, y + math.sin(angle) * reach, fork + height * (0.14 + 0.36 * rng.random())])
        clumps.append((centre, height * rng.uniform(0.115, 0.17)))
        if i % 2 == 0:
            middle = (x + math.cos(angle) * reach * 0.45, y + math.sin(angle) * reach * 0.45, fork + (centre[2] - fork) * 0.4)
            shapes.tube(bark, [(x, y, fork * 0.93), middle, tuple(centre)], 0.075 * height / 6, 6, 0.4)
    clumps.append((np.array([x, y, fork + height * 0.46]), height * 0.17))
    for shade, colour in enumerate(colours):
        verts, faces = [], []
        for centre, size in clumps:
            count = 420
            way = rng.normal(size=(count, 3))
            way /= np.linalg.norm(way, axis=1)[:, None]
            way[:, 2] = way[:, 2] * 0.8 + (shade - 1) * 0.42
            spots = centre + way * size * rng.uniform(0.7, 1.05, (count, 1)) * np.array([1.25, 1.25, 0.95])
            for spot in spots:
                a, b = rng.normal(size=3), rng.normal(size=3)
                a, b = a / np.linalg.norm(a) * 0.1, b / np.linalg.norm(b) * 0.1
                start = len(verts)
                verts += [tuple(spot - a), tuple(spot + b), tuple(spot + a), tuple(spot - b)]
                faces.append((start, start + 1, start + 2, start + 3))
        shapes.place(shapes.mesh_from(verts, faces), solid(colour, 0.8)).pass_index = 1
    for centre, size in clumps:
        ball = [(max(math.sin(math.pi * i / 8), 0.001), -math.cos(math.pi * i / 8)) for i in range(9)]
        shapes.lathe(solid(colours[0], 0.9), ball, tuple(centre), 12, 180, scale=(size * 1.05, size * 1.05, size * 0.8))


def obelisk(x, y, height=67.0):
    stone = solid("#EDEAE4", 0.8, grime=0.15)
    shapes.lathe(stone, [(4.8, 0), (3.4, height * 0.94), (0.01, height)], (x, y, 0), 4, 20, (0, 0, 45))
    for side in (-0.35, 0.35):
        shapes.slab(solid("#20242E", 0.9), 0.28, 0.1, 1.0, x + side, y - 2.52, height * 0.885)


def government_house(x, y, lit="#FFB45E"):
    """A neoclassical seat of government with a portico, two wings and a green dome, facing -Y."""
    stone, trim = solid("#D8C6A8", 0.9, grime=0.35, bump=0.15), solid("#F2E8D4", 0.85, grime=0.25)
    glass = window_pane(0.75, lit, 2.4)
    storey, bay = 4.6, 3.2
    for side in (-1, 1):
        for b in range(5):
            px = x + side * (7.6 + bay * (b + 0.5))
            for f in range(2):
                opening = shapes.arch_outline(1.4, 3.1, f == 1)
                spot = (px, y, 1.2 + f * storey)
                shapes.pierced_wall(stone, bay, storey, opening, 0.55, 0.5, spot)
                shapes.band(trim, [(a, c + 0.55) for a, c in opening], 0.2, 0.12, spot)
                shapes.panel(glass, [(a, c + 0.55) for a, c in opening], 0.4, spot)
                shapes.slab(solid("#3A2A20", 0.6), 0.08, 0.06, 3.0, px, y + 0.36, spot[2] + 0.55)
                shapes.slab(solid("#3A2A20", 0.6), 1.4, 0.06, 0.08, px, y + 0.36, spot[2] + 2.4)
            shapes.slab(trim, 0.42, 0.28, storey * 2, px + side * bay / 2, y - 0.1, 1.2)
        left, right = sorted((x + side * 7.6, x + side * 23.8))
        for z, out in ((1.2 + storey, 0.4), (1.2 + storey * 2, 0.8)):
            shapes.run(trim, [(0, -0.4), (out * 0.5, -0.3), (out, 0.05), (out, 0.2), (0, 0.2)], (left, y, z), (right, y, z))
        rosada.balustrade(left, right, y - 0.3, 1.4 + storey * 2)
        shapes.slab(stone, right - left, 9, 1.4 + storey * 2, (left + right) / 2, y + 5.1)
    shapes.slab(stone, 49, 1.0, 1.2, x, y + 0.2)
    for step in range(6):
        shapes.slab(trim, 16.4 - step * 0.2, 4.6 - step * 0.55, 0.2, x, y - 4.6 + step * 0.28, step * 0.2)
    for i in range(6):
        rosada.column(x - 6.4 + i * 2.56, y - 3.4, 0.52, 8.6, 1.2)
    shapes.slab(stone, 15.2, 6, 9.8, x, y + 3.2)
    for i in range(5):
        px = x - 5.12 + i * 2.56
        shapes.panel(glass, shapes.arch_outline(1.25, 5.0, True), y + 0.15, (px, 0, 1.5))
        shapes.panel(glass, shapes.arch_outline(1.0, 1.7, False), y + 0.15, (px, 0, 7.4))
    shapes.slab(trim, 15.6, 4.6, 1.1, x, y - 2.0, 9.8)
    gable = [(x - 8.2, 10.9), (x + 8.2, 10.9), (x, 14.2)]
    verts = [(a, d, c) for d in (y - 4.4, y + 6) for a, c in gable]
    shapes.place(shapes.mesh_from(verts, [(0, 1, 2), (3, 5, 4), (0, 2, 5, 3), (1, 4, 5, 2), (0, 3, 4, 1)]), trim)
    shapes.place(shapes.mesh_from([(x - 6.4, y - 4.42, 11.3), (x + 6.4, y - 4.42, 11.3), (x, y - 4.42, 13.6)], [(0, 1, 2)]), stone)
    for i in range(7):
        tall = 0.55 + 1.05 * (1 - abs(i - 3) / 3.4)
        shapes.lathe(trim, [(0.24, 0), (0.17, tall * 0.55), (0.24, tall * 0.7), (0.08, tall * 0.8), (0.13, tall * 0.92), (0.01, tall)], (x + (i - 3) * 1.35, y - 4.6, 11.3), 10, 60)
    for px in (-8.0, 0, 8.0):
        rosada.statue(x + px, y - 4.0, 14.2 if px == 0 else 11.0, 1.1)
    copper = solid("#4F9A84", 0.6, grime=0.35)
    shapes.lathe(stone, [(5.2, 0), (5.2, 3.4), (5.6, 3.5), (5.6, 3.9)], (x, y + 6, 12), 32)
    for i in range(16):
        a = i * math.tau / 16
        shapes.lathe(trim, [(0.24, 0), (0.24, 3.3)], (x + math.cos(a) * 5.35, y + 6 + math.sin(a) * 5.35, 12), 8)
        if math.sin(a + 0.196) < 0.2:
            b = a + math.tau / 32
            shapes.box(glass, (1.0, 0.1, 2.2), (x + math.cos(b) * 5.2, y + 6 + math.sin(b) * 5.2, 13.8), (0, 0, math.degrees(b) + 90))
    dome = [(5.3 * math.cos(t * math.pi / 2 / 10) + 0.001, 6.4 * math.sin(t * math.pi / 2 / 10)) for t in range(11)]
    shapes.lathe(copper, dome, (x, y + 6, 15.9), 32, 180)
    for i in range(16):
        a = i * math.tau / 16
        rib = [(x + math.cos(a) * (r + 0.04), y + 6 + math.sin(a) * (r + 0.04), 15.9 + z) for r, z in dome]
        shapes.tube(solid("#3A7A68", 0.6), rib, 0.1, 5)
    shapes.lathe(trim, [(1.1, 0), (1.1, 0.4), (0.8, 0.5), (0.8, 2.2), (1.1, 2.3), (0.7, 3.0), (0.1, 3.6), (0.05, 5.4)], (x, y + 6, 22.2), 16)
