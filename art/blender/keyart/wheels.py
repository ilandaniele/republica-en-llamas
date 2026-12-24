"""Cars and trucks seen from close by. Each one looks at -Y and stands on the origin."""

import math

from . import shapes
from .shading import glow, solid


def _wheel(x, y, radius, width=0.24, hub="#A9AEB4"):
    side = 1 if x > 0 else -1
    tyre = [(radius * 0.6, 0), (radius * 0.93, 0.0), (radius, width * 0.2), (radius, width * 0.8), (radius * 0.93, width), (radius * 0.6, width)]
    at = (x - side * width, y, radius)
    shapes.lathe(solid("#14151A", 0.9), tyre, at, 28, rotation=(0, side * 90, 0))
    disc = [(0.001, width * 0.7), (radius * 0.2, width * 0.8), (radius * 0.52, width * 0.62), (radius * 0.62, width * 0.96)]
    shapes.lathe(solid(hub, 0.35, 0.7), disc, at, 20, rotation=(0, side * 90, 0))


def _shell(material, outline, half, bevel=0.05, narrow=1.0):
    """A body pulled across from its side view; `narrow` pinches the upper points."""
    top = max(z for _, z in outline)
    low = min(z for _, z in outline)
    verts = []
    for side in (-1, 1):
        for y, z in outline:
            pinch = 1 - (1 - narrow) * (z - low) / (top - low)
            verts.append((side * half * pinch, y, z))
    count = len(outline)
    faces = [(i, (i + 1) % count, (i + 1) % count + count, i + count) for i in range(count)]
    faces += [tuple(reversed(range(count))), tuple(range(count, 2 * count))]
    obj = shapes.place(shapes.mesh_from(verts, faces, 40), material)
    soft = obj.modifiers.new("soft", "BEVEL")
    soft.width, soft.segments, soft.limit_method = bevel, 3, "ANGLE"
    return obj


def sedan(colour="#C9CDD2", police=False, lights=0.0, siren=None):
    paint = solid("#F2F4F6" if police else colour, 0.3, coat=0.6, grime=0.12)
    body = [(-2.1, 0.32), (-2.2, 0.5), (-2.12, 0.74), (-1.05, 0.9), (1.45, 0.92), (2.12, 0.86), (2.2, 0.55), (2.1, 0.32)]
    _shell(paint, body, 0.86, 0.07)
    _shell(solid("#141C28", 0.12, coat=0.5), [(-1.02, 0.88), (-0.28, 1.36), (0.82, 1.38), (1.52, 0.9)], 0.78, 0.05, 0.84)
    _shell(paint, [(-0.32, 1.34), (-0.2, 1.42), (0.75, 1.43), (0.9, 1.35)], 0.68, 0.04)
    for side in (-1, 1):
        for start, end in (((-1.02, 0.9), (-0.28, 1.38)), ((0.2, 0.9), (0.24, 1.4)), ((1.5, 0.9), (0.84, 1.39))):
            shapes.tube(paint, [(side * 0.785, start[0], start[1]), (side * 0.67, end[0], end[1])], 0.035, 6)
        for y in (-1.38, 1.35):
            _wheel(side * 0.9, y, 0.33, 0.2)
        shapes.box(solid("#22262C", 0.6), (0.02, 1.0, 0.02), (side * 0.875, -0.3, 0.68))
        shapes.box(solid("#D8DCE0", 0.2, 0.8), (0.03, 0.16, 0.035), (side * 0.88, 0.05, 0.76))
        shapes.box(paint, (0.16, 0.1, 0.12), (side * 0.93, -0.82, 0.98), bevel=0.02)
        lamp = glow("#FFF0C8", lights) if lights else solid("#E8EEF2", 0.1)
        shapes.box(lamp, (0.36, 0.06, 0.15), (side * 0.62, -2.15, 0.66), bevel=0.02)
        shapes.box(glow("#FF2A1A", 2.5) if lights else solid("#A8201C", 0.3), (0.34, 0.06, 0.14), (side * 0.64, 2.15, 0.72))
        if police:
            shapes.box(solid("#1F4E9E", 0.4), (0.02, 3.3, 0.2), (side * 0.872, 0.05, 0.6))
            shapes.box(solid("#F0C245", 0.4), (0.022, 3.3, 0.04), (side * 0.873, 0.05, 0.73))
    shapes.box(solid("#1A1D22", 0.5), (0.8, 0.05, 0.14), (0, -2.17, 0.62))
    shapes.box(solid("#2A2E34", 0.6), (1.74, 0.16, 0.16), (0, -2.16, 0.4), bevel=0.04)
    shapes.box(solid("#F0F0EA", 0.5), (0.42, 0.03, 0.12), (0, -2.25, 0.42))
    if police:
        shapes.box(solid("#14181F", 0.5), (1.15, 0.26, 0.05), (0, 0.2, 1.46))
        for side, tone in ((-1, "#2A6BFF"), (1, siren or "#2A6BFF")):
            shapes.box(glow(tone, 4 if lights else 2), (0.44, 0.22, 0.13), (side * 0.3, 0.2, 1.54), bevel=0.03).pass_index = 1


def riot_truck(colour="#6B7848", lights=5.0):
    """An armoured personnel truck: sloped nose, grilles on the glass, spare wheel and beacons."""
    paint, dark, iron = solid(colour, 0.6, grime=0.35), solid("#20241C", 0.7), solid("#2B2F2A", 0.5, 0.4)
    _shell(paint, [(-3.05, 0.75), (-3.2, 1.05), (-3.1, 1.75), (-2.0, 2.0), (-1.45, 2.85), (3.0, 2.85), (3.15, 2.5), (3.15, 0.75)], 1.24, 0.08, 0.9)
    _shell(dark, [(-2.9, 0.5), (-2.9, 0.9), (3.0, 0.9), (3.0, 0.5)], 1.05, 0.04)
    for side in (-1, 1):
        for y in (-1.95, 1.0, 2.35):
            _wheel(side * 1.26, y, 0.56, 0.36, "#5E6650")
            shapes.box(paint, (0.36, 1.4, 0.08), (side * 1.12, y, 1.2), bevel=0.03)
        shapes.lathe(glow("#FFF2CC", lights), [(0.001, 0), (0.15, 0), (0.15, 0.05), (0.001, 0.05)], (side * 0.86, -3.16, 1.36), 20, rotation=(90, 0, 0)).pass_index = 1
        shapes.lathe(iron, [(0.15, 0), (0.2, 0), (0.2, 0.16), (0.15, 0.16)], (side * 0.86, -3.06, 1.36), 20, rotation=(90, 0, 0), caps=False)
        shapes.box(paint, (0.26, 0.16, 0.34), (side * 1.36, -1.75, 2.2), bevel=0.04)
        shapes.tube(iron, [(side * 1.1, -1.8, 2.1), (side * 1.36, -1.75, 2.1)], 0.025, 6)
        for i in range(3):
            shapes.box(solid("#111820", 0.15), (0.03, 0.55, 0.36), (side * 1.165, -0.7 + i * 1.2, 2.25), (0, side * 5, 0))
        shapes.lathe(glow("#2F6BFF", 4), [(0.13, 0), (0.12, 0.12), (0.06, 0.2), (0.001, 0.21)], (side * 0.75, -1.15, 2.86), 16, 80).pass_index = 1
        shapes.lathe(glow("#FFA21E", 6), [(0.001, 0), (0.07, 0), (0.001, 0.05)], (side * 1.1, -3.1, 1.1), 12, rotation=(90, 0, 0)).pass_index = 1
        for z in (1.1, 1.45, 1.8):
            shapes.box(iron, (0.05, 0.4, 0.05), (side * 1.24, 0.1, z))
    tilt = math.degrees(math.atan2(0.55, 0.85))
    for side in (-1, 1):
        shapes.box(solid("#16222E", 0.1, coat=0.5), (0.92, 0.03, 0.62), (side * 0.52, -1.76, 2.42), (-tilt, 0, 0), 0.02)
        for i in range(6):
            shapes.box(iron, (0.018, 0.03, 0.66), (side * 0.52 - 0.4 + i * 0.16, -1.82, 2.42), (-tilt, 0, 0))
        for i in range(4):
            shapes.box(iron, (0.94, 0.03, 0.018), (side * 0.52, -1.82 - 0.17 + i * 0.115, 2.42 - 0.25 + i * 0.165), (-tilt, 0, 0))
    for i in range(9):
        shapes.box(dark, (0.05, 0.06, 0.5), (-0.44 + i * 0.11, -3.17, 1.42), (-8, 0, 0))
    shapes.box(iron, (2.5, 0.22, 0.26), (0, -3.25, 0.82), bevel=0.04)
    for side in (-1, 1):
        shapes.tube(iron, [(side * 0.5, -3.32, 0.82), (side * 0.5, -3.4, 1.7), (side * 0.5, -3.15, 1.78)], 0.045, 8)
    shapes.tube(iron, [(-0.5, -3.4, 1.25), (0.5, -3.4, 1.25)], 0.04, 8)
    shapes.lathe(dark, [(0.45, 0), (0.42, 0.3), (0.3, 0.36), (0.001, 0.37)], (0, 0.6, 2.85), 20)
    shapes.tube(iron, [(0, 0.2, 3.1), (0, -0.9, 3.16)], 0.05, 10)
    shapes.tube(iron, [(-0.95, 2.6, 2.85), (-0.98, 2.7, 5.2)], 0.014, 5)


def lorry(canvas="#6B7848", colour="#59663A", lights=0.0, cargo=None):
    """A long lorry with a bonnet and a canvas over the load, or whatever `cargo` builds on its bed."""
    paint, dark, iron = solid(colour, 0.55, grime=0.3), solid("#181B18", 0.7), solid("#2B2F2A", 0.5, 0.4)
    _shell(paint, [(-3.5, 0.95), (-3.55, 1.25), (-3.4, 1.7), (-2.35, 1.82), (-2.0, 2.6), (-0.95, 2.62), (-0.9, 0.95)], 1.05, 0.07, 0.93)
    shapes.box(dark, (1.0, 6.6, 0.24), (0, 0.1, 0.85))
    shapes.box(paint, (2.3, 4.3, 0.16), (0, 1.45, 1.12))
    for side in (-1, 1):
        shapes.box(paint, (0.06, 4.3, 0.5), (side * 1.13, 1.45, 1.42))
        for i in range(5):
            shapes.box(iron, (0.05, 0.06, 0.52), (side * 1.17, -0.55 + i * 1.0, 1.42))
        shapes.box(paint, (0.42, 1.35, 0.1), (side * 0.98, -2.6, 1.14), bevel=0.04)
        for y in (-2.6, 1.7, 2.9):
            _wheel(side * 1.2, y, 0.52, 0.32, "#8A9080")
        lamp = glow("#FFF0C8", lights) if lights else solid("#E8EEF2", 0.1)
        shapes.lathe(lamp, [(0.001, 0), (0.14, 0), (0.14, 0.05), (0.001, 0.05)], (side * 0.78, -3.52, 1.38), 20, rotation=(90, 0, 0)).pass_index = 1
        shapes.box(solid("#16222E", 0.1, coat=0.5), (0.03, 0.62, 0.48), (side * 0.985, -1.45, 2.2), (0, side * 4, 0))
        shapes.box(paint, (0.18, 0.1, 0.3), (side * 1.2, -2.15, 2.1), bevel=0.03)
    shapes.box(solid("#16222E", 0.1, coat=0.5), (1.6, 0.03, 0.6), (0, -2.2, 2.2), (-23, 0, 0))
    shapes.box(paint, (0.06, 0.05, 0.64), (0, -2.22, 2.2), (-23, 0, 0))
    for i in range(9):
        shapes.box(dark, (0.055, 0.05, 0.42), (-0.44 + i * 0.11, -3.54, 1.4), (-6, 0, 0))
    shapes.box(iron, (2.2, 0.16, 0.22), (0, -3.62, 0.92), bevel=0.04)
    shapes.box(solid("#F0F0EA", 0.5), (0.44, 0.03, 0.13), (0, -3.72, 0.92))
    if cargo:
        cargo()
        return
    cloth = solid(canvas, 0.95, grime=0.3, bump=0.25)
    arch = [(1.15, 0), (1.15, 0.85), (0.9, 1.35), (0.45, 1.6), (0, 1.66), (-0.45, 1.6), (-0.9, 1.35), (-1.15, 0.85), (-1.15, 0)]
    verts = [(x, y, 1.6 + z) for y in (-0.7, 3.6) for x, z in arch]
    count = len(arch)
    faces = [(i, i + 1, i + 1 + count, i + count) for i in range(count - 1)] + [tuple(range(count))]
    shapes.place(shapes.mesh_from(verts, faces, 40), cloth)
    for y in (-0.72, 0.4, 1.5, 2.6):
        shapes.tube(solid("#3E4630", 0.9), [(x * 1.01, y, 1.6 + z * 1.01) for x, z in arch], 0.03, 6)
