"""Things that stand in Argentine squares and streets."""

import math
import random

from . import shapes
from .shading import glow, solid


def palm(x, y, height=9.0, seed=1, fronds=46, reach=4.2):
    """A Canary palm like the ones of Plaza de Mayo."""
    rng = random.Random(seed)
    trunk = [(0.55, 0), (0.42, 0.5)]
    trunk += [(0.36 + (0.05 if i % 2 else 0.0), 0.5 + (height - 1.0) * i / 26) for i in range(1, 27)]
    trunk += [(0.62, height - 0.2), (0.35, height + 0.2)]
    shapes.lathe(solid("#5B4836", 0.95, bump=0.6), trunk, (x, y, 0), 14, 30)
    leaf = [_frond(random.Random(seed * 10 + i), reach) for i in range(3)]
    green = solid("#3C5A2E", 0.6, sheen=0.2)
    for i in range(fronds):
        rise = math.degrees(math.asin(rng.uniform(-0.45, 0.98)))
        spot = (x, y, height)
        shapes.place(leaf[i % 3], green, spot, (0, -rise, i * 137.5), (rng.uniform(0.85, 1.1),) * 3)


def _frond(rng, reach, leaflets=34):
    """An arching rib with narrow leaflets on both sides, along +X."""
    droop = rng.uniform(0.32, 0.5)

    def rib(t):
        return (reach * t * (1 - 0.12 * t), 0.0, -droop * reach * t * t + 0.12 * reach * t)

    verts, faces = [], []
    for i in range(leaflets):
        t = 0.12 + 0.88 * i / (leaflets - 1)
        bx, _, bz = rib(t)
        length = reach * 0.24 * math.sin(math.pi * min(1.0, 0.18 + 0.8 * t)) + 0.1
        for side in (-1, 1):
            a = len(verts)
            tip = (bx + length * 0.62, side * length * 0.8, bz - length * rng.uniform(0.1, 0.42))
            verts += [(bx - 0.035, 0, bz), (bx + 0.045, 0, bz), tip]
            faces.append((a, a + 1, a + 2))
    for i in range(10):
        a = len(verts)
        for t in (i / 10, (i + 1) / 10):
            px, _, pz = rib(t)
            width = 0.05 * (1.1 - t)
            verts += [(px, -width, pz), (px, width, pz)]
        faces.append((a, a + 1, a + 3, a + 2))
    return shapes.mesh_from(verts, faces, name="frond")


IRON = dict(roughness=0.45, metallic=0.6)


def lamp_post(x, y, height=5.2, globes=3, colour="#FFC98A", strength=22.0):
    """A cast iron post with milk glass globes."""
    iron = solid("#1C2420", **IRON)
    profile = [(0.26, 0), (0.26, 0.3), (0.16, 0.45), (0.12, 1.0), (0.14, 1.1), (0.075, 1.25), (0.055, height), (0.09, height + 0.1)]
    shapes.lathe(iron, profile, (x, y, 0), 14)
    spots = [(x, y, height + 0.42)]
    for i in range(globes - 1):
        side = 1 if i % 2 else -1
        spots.append((x + side * 0.62, y, height - 0.05))
        shapes.tube(iron, [(x, y, height - 0.7), (x + side * 0.4, y, height - 0.6), (x + side * 0.62, y, height - 0.3)], 0.03)
    ball = [(0.02, -0.24), (0.14, -0.2), (0.22, -0.08), (0.24, 0.04), (0.19, 0.16), (0.08, 0.24), (0.01, 0.26)]
    for spot in spots:
        shapes.lathe(glow(colour, strength), ball, spot, 18, 80)


def lawn(x, y, width, depth, seed=1, blades=5000):
    """A kerbed bed of grass."""
    rng = random.Random(seed)
    shapes.slab(solid("#8C8680", 0.8, grime=0.3, bump=0.2), width + 0.5, depth + 0.5, 0.16, x, y, 0, bevel=0.03)
    shapes.slab(solid("#23301A", 0.95), width, depth, 0.2, x, y)
    verts, faces = [], []
    for _ in range(blades):
        px, py = x + rng.uniform(-0.5, 0.5) * width, y + rng.uniform(-0.5, 0.5) * depth
        angle, size = rng.uniform(0, math.tau), rng.uniform(0.06, 0.16)
        a = len(verts)
        dx, dy = math.cos(angle) * 0.02, math.sin(angle) * 0.02
        verts += [(px - dx, py - dy, 0.19), (px + dx, py + dy, 0.19), (px + dy * 2, py - dx * 2, 0.19 + size)]
        faces.append((a, a + 1, a + 2))
    shapes.place(shapes.mesh_from(verts, faces), solid("#4C6B31", 0.7))


def fence(start, end, y, height=2.3, step=0.16):
    """Iron railings along X."""
    iron = solid("#14181A", **IRON)
    count = int((end - start) / step)
    bar = shapes.lathe(iron, [(0.012, 0), (0.012, height - 0.12), (0.022, height - 0.1), (0.001, height)], (start, y, 0), 6)
    for i in range(1, count):
        shapes.copy(bar, (start + i * step, y, 0))
    for z in (0.25, height - 0.3):
        shapes.box(iron, (end - start, 0.04, 0.05), ((start + end) / 2, y, z))
