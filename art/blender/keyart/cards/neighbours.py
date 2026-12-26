"""What the neighbours do when nothing arrives: an oven for everybody and a market to swap things."""

import random

from .. import shapes, stage
from ..shading import glow, solid, wet_paving
from . import extras, folk, props
from .streets import ROW, houses


def _wheat(near, far, count=9000):
    """A field of ripe wheat across the picture: one mesh of stalks with their ears."""
    rng = random.Random(3)
    verts, faces = [], []
    for _ in range(count):
        x, y = rng.uniform(-36, 36), near + rng.random() ** 1.8 * (far - near)
        tall, lean = rng.uniform(0.95, 1.35), rng.uniform(-0.12, 0.12)
        for half, low, high in ((0.02, 0.0, tall * 0.75), (0.055, tall * 0.7, tall)):
            base = len(verts)
            verts += [(x - half + lean * low, y, low), (x + half + lean * low, y, low), (x + half * 0.6 + lean * high, y, high), (x - half * 0.6 + lean * high, y, high)]
            faces.append((base, base + 1, base + 2, base + 3))
    shapes.place(shapes.mesh_from(verts, faces), solid("#E8B848", 0.9, grime=0.5, scale=3)).pass_index = 1


def weekly_bread():
    """The wheat leaves on lorries and the neighbours light an oven for everybody."""
    stage.sky(props.GOLDEN, 0.8, clouds=0.5, cloud_colour="#FFE2C4", sun_side=-34)
    props.sun("#FFD29A", 3.2, (0.6, 0.8, -0.55))
    shapes.ground(props.earth("#8A6A3E", "#B08C54", 0.3, 0.7), 400)
    _wheat(13.4, 60)
    shapes.slab(props.earth("#B08C54", "#C8A468", 0.3, 0.7), 90, 3.4, 0.05, 0, 11.4)
    for x, turn in ((-7.8, 84), (6.8, 86)):
        props.map_model("grain_truck", (x, 11.4, 0.05), 6.4, turn)
    props.map_model("silo", (17, 44, 0), 9)
    clay, brick = solid("#B8703E", 0.95, grime=0.3, bump=0.6), solid("#A8583A", 0.9, grime=0.3, bump=0.4)
    oven = (0.9, 6.0)
    shapes.slab(brick, 2.9, 2.4, 0.85, *oven, bevel=0.05)
    shapes.lathe(clay, [(1.25, 0), (1.24, 0.4), (1.02, 0.85), (0.6, 1.16), (0.001, 1.28)], (*oven, 0.85), 32, 60)
    shapes.lathe(brick, [(0.18, 0), (0.17, 0.7), (0.22, 0.72), (0.22, 0.8)], (oven[0] + 0.45, oven[1] + 0.5, 1.75), 16)
    mouth = [(x + oven[0], z) for x, z in shapes.arch_outline(0.86, 0.68, True)]
    shapes.panel(solid("#20100A", 1.0), [(x, z + 0.88) for x, z in mouth], oven[1] - 1.24)
    shapes.panel(glow("#FF6A14", 2.2), [((x - oven[0]) * 0.72 + oven[0], z * 0.66 + 0.9) for x, z in mouth], oven[1] - 1.26).pass_index = 1
    props.lamp((oven[0], oven[1] - 1.7, 1.2), "#FF9A40", 110, 0.3)
    extras.table(-1.6, 4.1, 2.3, 0.85, "#9A6A3C")
    for i in range(11):
        extras.loaf(-2.45 + (i % 6) * 0.34, 3.92 + (i // 6) * 0.3, 0.78, 70 + i * 9 % 30, 1.15)
    wood = solid("#C9A06A", 0.8)
    shapes.tube(wood, [(-0.35, 4.55, 1.12), (0.75, 4.75, 1.02)], 0.03, 8)
    shapes.box(wood, (0.42, 0.34, 0.03), (0.86, 4.78, 1.03), (0, 0, 12))
    extras.loaf(0.86, 4.78, 1.05, 12, 1.0)
    baker = (-0.35, 4.95)
    folk.person(*baker, 56, "hold", 2, mood="glad", beard=True, old=True, top="shirt", colour="#F4F1E8", gear=("beret",), height=1.0, hands={side: extras.reach(*baker, 56, spot) for side, spot in ((-1, (-0.1, 4.6, 1.1)), (1, (-0.4, 4.56, 1.12)))})
    folk.person(-1.6, 4.95, 6, "clap", 9, mood="glad", colour="#B8443A", beard=False, gear=("kerchief",))
    folk.person(-2.75, 4.7, 30, "hold", 12, mood="calm", colour="#3E7A62", gear=("scarf",))
    for x, y, turn, pose, seed, gear in ((2.5, 4.6, -40, "carry", 4, ("box",)), (3.4, 5.2, -36, "hips", 7, ("flat_cap",)), (2.9, 6.8, -40, "wave", 5, ())):
        folk.person(x, y, turn, pose, seed, mood="glad", gear=gear)
    folk.put(-0.65, 3.35, 20, folk.child(1, colour="#2E6EA8", mood="glad"), "hold")
    extras.loaf(-0.57, 3.02, 0.82, 14, 0.8)
    extras.fill("#FFE2BC", 240)
    stage.camera((0.0, -1.4, 1.7), (0.0, 7, 1.75), 28)
    return 0.15


def _toy(kind, x, y, z):
    red, yellow, blue = solid("#D8322A", 0.4), solid("#F2C230", 0.45), solid("#2E6EA8", 0.4)
    if kind == "truck":
        shapes.slab(red, 0.34, 0.16, 0.12, x, y, z + 0.05, bevel=0.01)
        shapes.slab(yellow, 0.12, 0.16, 0.13, x - 0.11, y, z + 0.17, bevel=0.01)
        for side in (-0.11, 0.11):
            props.wheel(x + side, y - 0.09, z + 0.05, 0.05, width=0.03)
    elif kind == "bear":
        fur = solid("#A8703E", 0.95, bump=0.5)
        ball = [(0.001, -1), (0.7, -0.7), (1, 0), (0.7, 0.7), (0.001, 1)]
        for dx, dz, r in ((0, 0.12, 0.12), (0, 0.3, 0.09), (-0.07, 0.38, 0.035), (0.07, 0.38, 0.035), (-0.12, 0.15, 0.045), (0.12, 0.15, 0.045), (-0.08, 0.03, 0.05), (0.08, 0.03, 0.05)):
            shapes.lathe(fur, ball, (x + dx, y - (0.08 if dz == 0.03 else 0), z + dz), 14, 80, scale=(r, r, r))
    else:
        shapes.slab(blue, 0.38, 0.14, 0.24, x, y, z, bevel=0.02)
        for side in (-0.1, 0.1):
            shapes.lathe(solid("#C9CDD2", 0.4, 0.6), [(0.001, 0), (0.07, 0), (0.07, 0.02), (0.001, 0.02)], (x + side, y - 0.07, z + 0.12), 14, rotation=(90, 0, 0))
        shapes.tube(solid("#C9CDD2", 0.4, 0.6), [(x + 0.15, y, z + 0.24), (x + 0.24, y, z + 0.55)], 0.008, 5)


def swap_market():
    """Nothing new arrives: the street swaps old phones, medicine and toys."""
    stage.sky(props.DAY, 0.8, clouds=0.5, sun_side=30)
    props.sun("#FFE6C0", 3.4, (0.6, 0.8, -0.8))
    shapes.ground(wet_paving("#7A746A", 0.3, 0.3), 200)
    houses(-22, 13.5, ROW)
    pole = solid("#8E8A80", 0.6, 0.3)
    for i, (x, y, tones) in enumerate(((-3.3, 7.6, ("#D8452E", "#F4F1E8")), (0.4, 8.8, ("#2E8A8A", "#F4F1E8")), (4.0, 7.8, ("#E0A02E", "#F4F1E8")))):
        for px in (-1.5, 1.5):
            for py, tall in ((-0.9, 2.3), (0.9, 2.8)):
                shapes.tube(pole, [(x + px, y + py, 0), (x + px, y + py, tall)], 0.03, 6)
        for k in range(8):
            shapes.box(solid(tones[k % 2], 0.85), (0.4, 2.1, 0.04), (x - 1.4 + k * 0.4, y - 0.05, 2.58), (15, 0, 0))
        extras.table(x, y - 0.5, 2.6, 0.8)
        for k in range(6):
            tone = ("#C8372C", "#2E5E9C", "#F2C230", "#4E8A5E")[(k + i) % 4]
            shapes.slab(solid(tone, 0.6), 0.3, 0.3, 0.14 + 0.1 * (k % 3), x - 1.05 + k * 0.42, y - 0.5, 0.78, bevel=0.02)
        folk.person(x, y + 0.3, 0, ("hips", "wave", "rest")[i], 30 + i, mood="glad")
    dark, screen = solid("#15181E", 0.4), solid("#7EC8E8", 0.2)
    extras.table(-1.95, 3.9, 2.3, 1.0, "#8A5A34")
    extras.table(1.95, 3.9, 2.3, 1.0, "#8A5A34")
    shapes.slab(solid("#E8E0CC", 0.9), 2.2, 0.95, 0.015, 1.95, 3.9, 0.78)
    for i in range(8):
        x, y = -2.8 + (i % 4) * 0.5, 3.62 + (i // 4) * 0.42
        shapes.box(dark, (0.24, 0.4, 0.04), (x, y, 0.83), (18, 0, (i * 37 % 20) - 10), 0.01)
        shapes.box(screen, (0.19, 0.31, 0.01), (x, y - 0.005, 0.855), (18, 0, (i * 37 % 20) - 10))
    for i, kind in enumerate(("truck", "bear", "radio", "bear")):
        _toy(kind, 1.2 + i * 0.5, 3.75, 0.795)
    white, green = solid("#F6F7F4", 0.5), solid("#2E9A5E", 0.5)
    seller, buyer = (-0.75, 4.5), (0.6, 4.4)
    shapes.slab(white, 0.34, 0.12, 0.24, -0.12, 3.95, 1.18, bevel=0.01)
    shapes.slab(green, 0.2, 0.01, 0.06, -0.12, 3.88, 1.27)
    shapes.slab(green, 0.06, 0.01, 0.2, -0.12, 3.88, 1.2)
    folk.person(*seller, 30, "point", 9, mood="glad", colour="#B8443A", beard=False, height=1.0, hands={1: extras.reach(*seller, 30, (-0.24, 4.0, 1.24)), -1: (-0.26, -0.15, 0.95)}, grip={-1: "loose", 1: "fist"})
    folk.person(*buyer, -34, "point", 5, mood="worried", colour="#3E5A8A", height=1.0, hands={-1: extras.reach(*buyer, -34, (0.2, 3.9, 1.12)), 1: (0.26, -0.15, 0.95)}, grip={-1: "open", 1: "loose"})
    folk.person(-2.6, 4.9, 22, "phone", 7, mood="glad", gear=("phone", "flat_cap"))
    folk.person(2.0, 4.9, -10, "hips", 12, mood="calm", colour="#6E8A3E", gear=("scarf",))
    folk.put(2.95, 4.75, -34, folk.child(2, colour="#F2C230", mood="glad"), "hold")
    folk.person(-3.8, 5.2, 34, "carry", 3, mood="worried", gear=("box",))
    folk.person(3.9, 5.3, -36, "carry", 6, mood="calm", gear=("box",))
    extras.fill("#FFF0DC", 200)
    stage.camera((0.0, -1.2, 1.85), (0.0, 7, 1.6), 28)
    return 0.0


SCENES = {"weekly_bread": weekly_bread, "swap_market": swap_market}
