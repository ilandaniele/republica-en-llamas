"""Interiors and things on a table."""

import math
import random

from .. import desk, shapes, stage
from ..shading import glow, solid
from . import folk, props


def sealed_letter():
    """An official envelope with its wax seal next to the mate."""
    stage.sky([(0.0, "#0A0C12"), (1.0, "#1A2234")], 0.5)
    shapes.box(desk.wood("#3A2216", "#8A5A38"), (2.6, 1.6, 0.06), (0, 0.1, -0.03), bevel=0.01)
    _envelope(0.0, 0.0, 0.004, -9)
    desk.paper(0.3, 0.22, 0.001, 14, 4)
    desk.mate(-0.3, 0.14, 0, 40)
    desk.pen(0.22, -0.13, 0.001, 28)
    leaf = solid("#7C2F2A", 0.7)
    shapes.slab(leaf, 0.17, 0.24, 0.02, -0.34, -0.12, bevel=0.003)
    shapes.lathe(solid("#C9A24A", 0.4, 0.7), [(0.001, 0), (0.03, 0), (0.03, 0.001), (0.001, 0.001)], (-0.34, -0.09, 0.021), 24)
    stage.light("AREA", (-1.4, 0.9, 1.0), "#FFD09A", 30, (0, 0, 0), 0.7, visible=False)
    stage.light("AREA", (1.6, 0.6, 1.2), "#6F9AE0", 14, (0, 0, 0), 0.9, visible=False)
    stage.camera((0.05, -0.62, 0.46), (0.0, 0.03, 0.0), 38, 0.76, 5.6)
    return 0.4


def _envelope(x, y, z, turn, tone="#E8DCC0", seal=True, size=(0.34, 0.23)):
    w, d = size

    def build():
        shapes.slab(solid(tone, 0.85, grime=0.06, scale=20), w, d, 0.004)
        edge = solid("#C4B28C", 0.9)
        for side in (-1, 1):
            shapes.tube(edge, [(side * w / 2, d / 2, 0.005), (0, -0.01, 0.0065)], 0.0009, 6)
        if seal:
            red = solid("#A81E1E", 0.25, coat=0.6, bump=0.2, scale=40)
            shapes.lathe(red, [(0.001, 0), (0.031, 0), (0.033, 0.004), (0.026, 0.007), (0.024, 0.005), (0.001, 0.005)], (0, -0.012, 0.005), 26, 80, scale=(1, 0.95, 1))
            for i in range(8):
                shapes.box(red, (0.03, 0.003, 0.002), (0, -0.012, 0.011), (0, 0, i * 22.5))
        for i, tone_ in enumerate(("#74ACDF", "#F4F1E8", "#74ACDF")):
            shapes.slab(solid(tone_, 0.8), 0.05, 0.007, 0.0008, -w / 2 + 0.045, d / 2 - 0.022 - i * 0.007, 0.004)

    props.group(build, (x, y, z), turn)


def envelope_photo():
    """A thick envelope on an office desk, caught by a camera."""
    stage.sky([(0.0, "#07090E"), (1.0, "#10182A")], 0.6)
    shapes.box(desk.wood(), (3.0, 1.7, 0.06), (0, 0.1, -0.03), bevel=0.01)
    _envelope(0.02, 0.0, 0.022, 12, "#C79A5E", False, (0.36, 0.25))
    money = solid("#6E9A6A", 0.8)
    for i in range(9):
        shapes.box(money, (0.16, 0.075, 0.0022), (0.2 + i * 0.004, 0.02 + i * 0.002, 0.012 + i * 0.0026), (0, 0, 12 + i * 1.3))
    shapes.slab(solid("#C79A5E", 0.85), 0.36, 0.25, 0.012, 0.02, 0.0, 0.004)
    for i in range(4):
        shapes.slab(solid("#D8C48C", 0.7), 0.165, 0.02, 0.0262, 0.205, 0.022)
    desk.pile(-0.42, 0.22, 0, 6, 8, 3)
    _name_plate(0.32, 0.34)
    desk.pen(-0.12, -0.2, 0.001, -20)
    desk.mate(0.52, 0.1, 0, 120)
    for px in (-1, 1):
        for pz in (-1, 1):
            _corner(px, pz)
    stage.light("SPOT", (0.0, -0.9, 0.8), "#F4F8FF", 26, (0.1, 0.05, 0), 0.02, 55, 0.6)
    stage.light("AREA", (-1.4, 1.2, 1.1), "#FFB878", 16, (0, 0, 0), 0.7, visible=False)
    stage.camera((0.05, -0.72, 0.42), (0.07, 0.07, 0.02), 36)
    return 0.35


def _corner(px, pz):
    """A mark of a viewfinder, floating close to the lens."""
    import bpy
    from mathutils import Matrix, Vector

    origin, target = Vector((0.05, -0.72, 0.42)), Vector((0.07, 0.07, 0.02))
    frame = (target - origin).to_track_quat("-Z", "Y").to_matrix().to_4x4()
    white = glow("#FFFFFF", 1.6)
    half_x, half_y = 0.088, 0.047
    for size, spot in (((0.02, 0.0016, 0.0004), (px * (half_x - 0.01), pz * half_y)), ((0.0016, 0.02, 0.0004), (px * half_x, pz * (half_y - 0.01)))):
        obj = shapes.box(white, size)
        obj.matrix_world = Matrix.Translation(origin) @ frame @ Matrix.Translation((*spot, -0.24))
    bpy.context.view_layer.update()


def _name_plate(x, y):
    brass = solid("#C9A24A", 0.25, 0.95)
    shapes.box(solid("#2A1710", 0.4, coat=0.5), (0.3, 0.05, 0.06), (x, y, 0.03), bevel=0.004)
    shapes.box(brass, (0.26, 0.004, 0.036), (x, y - 0.026, 0.032))
    for i, width in enumerate((0.06, 0.03, 0.08)):
        shapes.box(solid("#2A1710", 0.6), (width, 0.002, 0.01), (x - 0.07 + (0, 0.055, 0.12)[i], y - 0.029, 0.032))


def truce_table():
    """A parish room: one table, two chairs and an amnesty written by hand."""
    stage.sky([(0.0, "#0E1018"), (1.0, "#33435E")], 0.6)
    lime, floor = solid("#D9CFBA", 0.9, grime=0.35, bump=0.3), solid("#8A4A34", 0.55, grime=0.4, bump=0.2)
    shapes.slab(floor, 12, 14, 0.1, 0, 4, -0.1)
    shapes.pierced_wall(lime, 12, 5, shapes.arch_outline(1.7, 2.6, True), 1.3, 0.6, (0, 8, 0))
    for side in (-1, 1):
        shapes.slab(lime, 0.3, 14, 5, side * 4.6, 4)
    beam = solid("#3E2718", 0.8, bump=0.3)
    for i in range(5):
        shapes.slab(beam, 10, 0.22, 0.26, 0, i * 2, 4.5)
    shapes.slab(solid("#6B4A30", 0.9), 10, 14, 0.1, 0, 4, 4.76)
    shapes.panel(glow("#FFE2AC", 5), shapes.arch_outline(1.9, 2.8, True), 8.7, (0, 0, 1.2))
    for x in (-0.42, 0, 0.42):
        shapes.slab(beam, 0.05, 0.06, 2.6, x, 8.35, 1.3)
    shapes.slab(beam, 1.7, 0.06, 0.05, 0, 8.35, 2.5)
    wood = solid("#6E4426", 0.55, grime=0.25, coat=0.3)
    shapes.slab(wood, 2.1, 1.0, 0.07, 0, 4.4, 0.74, bevel=0.01)
    for px in (-0.9, 0.9):
        for py in (-0.4, 0.4):
            shapes.slab(wood, 0.09, 0.09, 0.74, px, 4.4 + py)
    desk.paper(0.0, 4.25, 0.812, 6, 4, 0.34, 0.46)
    desk.pen(0.3, 4.2, 0.815, 40)
    desk.mate(-0.55, 4.45, 0.81, 60)
    from .rails import _wooden_chair

    _wooden_chair(-1.55, 4.4, 90)
    _wooden_chair(1.55, 4.4, -90)
    cross = solid("#3A2214", 0.6)
    shapes.slab(cross, 0.1, 0.05, 1.0, -2.6, 7.95, 2.2)
    shapes.slab(cross, 0.62, 0.05, 0.1, -2.6, 7.95, 2.85)
    folk.person(-1.5, 4.2, 58, "seat", 6, mood="worried", colour="#3E6EA8", hands={-1: (-0.1, -0.5, 0.86), 1: (0.12, -0.52, 0.86)})
    folk.officer(1.5, 4.2, -58, "rebel", False, 9, "seat", mood="angry", hands={-1: (-0.12, -0.5, 0.86), 1: (0.1, -0.52, 0.86)})
    priest = dict(top="shirt", colour="#22222A", lining="#22222A", trousers="#1C1C24", hair="bald", hair_colour="#D8D2C8", brow_colour="#B0A89C", old=True, glasses=True, mood="calm", gear=("collar",))
    folk.put(0.0, 5.45, 0, folk.neighbour(3, **priest), "stretch", hands={-1: (-0.42, -0.42, 1.2), 1: (0.42, -0.42, 1.2)}, lean=8, head=(0, 4, 0))
    folk.person(-2.9, 6.2, 34, "crossed", 1, mood="worried")
    folk.officer(2.9, 6.2, -34, "rebel", True, 4, mood="calm")
    stage.light("SPOT", (0.6, 10.5, 5.5), "#FFDCA0", 5200, (0, 4, 0.5), 0.3, 40, 0.4)
    stage.light("AREA", (0, 1.0, 3.8), "#FFE2C0", 260, (0, 4.6, 0.8), 2.4, visible=False)
    stage.camera((0.0, -0.6, 1.65), (0, 5, 1.45), 28)
    return 0.6


def unmarked_crates():
    """Boxes without marks, one of them open under a lantern."""
    stage.sky(props.NIGHT, 0.4)
    shapes.slab(solid("#4C4640", 0.8, grime=0.5, bump=0.3), 14, 16, 0.1, 0, 5, -0.1)
    metal = solid("#3E5A54", 0.6, 0.4, grime=0.5)
    for i in range(34):
        shapes.slab(metal, 0.2, 0.16 if i % 2 else 0.05, 5, -5.1 + i * 0.31, 8)
    for i, (x, y, z, turn) in enumerate(((-2.7, 6.4, 0, 8), (-2.6, 6.4, 0.72, -5), (-1.0, 6.8, 0, -4), (2.9, 6.6, 0, 12), (2.8, 6.6, 0.72, 4), (2.9, 6.7, 1.44, -9))):
        props.crate(x, y, z, (1.5, 0.95, 0.72), turn, "#6F6A48")
    _open_arms(0.55, 4.7)
    _lantern(-1.0, 6.6, 0.72)
    props.lamp((-0.95, 5.9, 1.5), "#FFB45C", 380, 0.2)
    folk.person(-1.75, 3.9, 40, "crossed", 5, mood="worried", colour="#3E6EA8")
    folk.officer(2.2, 4.4, -34, "rebel", False, 8, "hips", mood="glad")
    folk.officer(-3.3, 5.0, 30, "rebel", True, 12, mood="angry")
    stage.light("AREA", (4, 0, 4.5), "#9CB4E8", 420, (0, 4, 1), 2.5, visible=False)
    stage.camera((0.0, -0.9, 1.7), (0.1, 5.6, 1.25), 28)
    return 0.7


def _lantern(x, y, z):
    """A paraffin lamp: a wide base, the flame behind four wires, a roof and its handle."""
    iron = solid("#B5452E", 0.4, 0.5)
    shapes.lathe(iron, [(0.17, 0), (0.17, 0.09), (0.12, 0.12)], (x, y, z), 20)
    flame = shapes.lathe(glow("#FFB655", 2.6), [(0.01, 0.13), (0.05, 0.18), (0.01, 0.3)], (x, y, z), 12, 80)
    flame.pass_index = 1
    shapes.lathe(iron, [(0.12, 0.36), (0.14, 0.38), (0.06, 0.46), (0.06, 0.5)], (x, y, z), 20)
    for dx, dy in ((-0.12, -0.05), (0.12, -0.05), (-0.09, 0.09), (0.09, 0.09)):
        shapes.tube(iron, [(x + dx, y + dy, z + 0.1), (x + dx, y + dy, z + 0.38)], 0.012, 6)
    shapes.tube(iron, [(x - 0.13, y, z + 0.4), (x - 0.1, y, z + 0.62), (x + 0.1, y, z + 0.62), (x + 0.13, y, z + 0.4)], 0.012, 6)


def _open_arms(x, y):
    plank, straw = solid("#6F6A48", 0.85, grime=0.35, bump=0.35), solid("#C9AE62", 0.95, bump=0.9, scale=4)
    dark, stock = solid("#1A1C1E", 0.35, 0.7), solid("#5A3820", 0.55)

    def build():
        for side in (-1, 1):
            shapes.slab(plank, 1.9, 0.06, 0.6, 0, side * 0.45)
            shapes.slab(plank, 0.06, 0.9, 0.6, side * 0.95)
        shapes.slab(straw, 1.86, 0.86, 0.47)
        for i in range(4):
            py = -0.27 + i * 0.18
            shapes.box(stock, (0.42, 0.05, 0.12), (-0.6, py, 0.53), (0, 0, 3), 0.01)
            shapes.box(dark, (0.6, 0.05, 0.08), (-0.15, py + 0.02, 0.55), (0, 0, 3), 0.008)
            shapes.tube(dark, [(0.12, py + 0.03, 0.56), (0.8, py + 0.07, 0.56)], 0.016, 8)
        shapes.box(plank, (1.9, 0.07, 0.95), (0.1, 0.75, 0.42), (-28, 0, 0))

    props.group(build, (x, y, 0), -12)


def vaccines():
    """Cold boxes with vials ready for the other side of the border."""
    stage.sky([(0.0, "#1A2430"), (1.0, "#8FB4D0")], 0.6)
    steel = solid("#C2C8CC", 0.25, 0.85)
    shapes.slab(steel, 3.4, 1.7, 0.05, 0, 0.45, -0.05)
    shapes.slab(solid("#DDE6EA", 0.6), 6, 0.1, 3, 0, 1.9, -0.6)
    for x in (-1.5, 0.0, 1.5):
        shapes.slab(solid("#B9C9D2", 0.4), 0.04, 0.03, 3, x, 1.83, -0.6)
    _cold_box(-0.42, 0.62, 8)
    _cold_box(0.52, 0.72, -10)
    rng = random.Random(4)
    for row in range(3):
        for i in range(9):
            _vial(-0.32 + i * 0.075, -0.02 + row * 0.075, rng)
    shapes.slab(solid("#F2F4F4", 0.5), 0.72, 0.26, 0.025, -0.02, 0.055, 0.0, bevel=0.004)
    ice = solid("#D8F0FA", 0.1, coat=0.8)
    for _ in range(26):
        spot = (rng.uniform(0.5, 0.95), rng.uniform(-0.12, 0.2), 0.018)
        shapes.box(ice, (0.035, 0.035, 0.035), spot, (rng.uniform(0, 90), rng.uniform(0, 90), 0), 0.005)
    stage.light("AREA", (-1.6, -0.6, 1.7), "#F2FAFF", 46, (0, 0.2, 0), 0.9, visible=False)
    stage.light("AREA", (1.8, 0.4, 1.2), "#FFD7A8", 18, (0, 0.2, 0), 0.7, visible=False)
    for x, turn, seed, look in ((-0.62, 14, 1, dict(mood="glad", hair="bun")), (0.72, -14, 4, dict(mood="calm", glasses=True, hair="short", beard=False))):
        coat = dict(top="coat", colour="#F2F5F6", lining="#5EA8B8", trousers="#4E6E80", old=False, gear=())
        folk.put(x, 1.42, turn, folk.neighbour(seed, **{**coat, **look}), "stand", -0.72, hands={-1: (-0.2, -0.36, 1.12), 1: (0.2, -0.36, 1.12)}, head=(0, 14, 0))
    stage.camera((0.06, -1.95, 0.86), (0.04, 0.5, 0.43), 30)
    return 0.0


def _cold_box(x, y, turn):
    def build():
        shapes.slab(solid("#3E8FC8", 0.35, coat=0.4), 0.74, 0.46, 0.4, bevel=0.03)
        shapes.slab(solid("#F4F6F6", 0.35, coat=0.4), 0.78, 0.5, 0.1, 0, 0, 0.4, bevel=0.03)
        ice_blue = solid("#2E78B4", 0.5)
        shapes.slab(solid("#F4F6F6", 0.5), 0.24, 0.01, 0.24, 0, -0.232, 0.08)
        for angle in (0, 60, 120):
            shapes.box(ice_blue, (0.026, 0.01, 0.19), (0, -0.238, 0.2), (0, angle, 0))
        shapes.tube(solid("#C9CDD2", 0.3, 0.8), [(-0.2, 0, 0.5), (-0.16, 0, 0.57), (0.16, 0, 0.57), (0.2, 0, 0.5)], 0.012)

    props.group(build, (x, y, 0), turn)


def _vial(x, y, rng):
    liquid = solid(rng.choice(("#8FD0E8", "#A6DCEC")), 0.08, coat=0.8)
    shapes.lathe(liquid, [(0.001, 0), (0.024, 0), (0.024, 0.075), (0.012, 0.09), (0.012, 0.1)], (x, y, 0.025), 18, 60)
    shapes.lathe(solid("#F4F1E8", 0.7), [(0.0245, 0.02), (0.0245, 0.055)], (x, y, 0.025), 18, caps=False)
    shapes.lathe(solid("#C9CDD2", 0.3, 0.9), [(0.015, 0.098), (0.015, 0.115), (0.001, 0.117)], (x, y, 0.025), 18)


def knock():
    """Somebody waits outside, lantern in hand, while the house stays dark."""
    stage.sky(props.NIGHT, 0.8)
    wall, floor = solid("#8C7A62", 0.95, grime=0.4, bump=0.4), desk.wood("#2A1A10", "#5E3E26", 0.5, 0.6, 0.1)
    shapes.slab(floor, 9, 9, 0.1, 0, 2, -0.1)
    shapes.pierced_wall(wall, 9, 4, shapes.arch_outline(1.5, 2.6, False), 0, 0.3, (0.6, 5, 0))
    shapes.slab(solid("#4E3B2A", 0.9), 9, 9, 0.1, 0, 2, 3.6)
    door = solid("#5A3A22", 0.7, grime=0.3, bump=0.3)
    leaf = [shapes.slab(door, 0.3, 0.07, 2.55, 0.15 + i * 0.295, 0) for i in range(5)]
    for z in (0.4, 1.9):
        leaf.append(shapes.slab(solid("#3E2616", 0.7), 1.45, 0.05, 0.16, 0.74, -0.05, z))
    leaf.append(shapes.lathe(solid("#C9A24A", 0.3, 0.9), [(0.001, 0), (0.04, 0.02), (0.001, 0.07)], (1.3, -0.04, 1.15), 14, rotation=(90, 0, 0)))
    import bpy

    hinge = bpy.data.objects.new("hinge", None)
    bpy.context.collection.objects.link(hinge)
    for obj in leaf:
        obj.parent = hinge
    hinge.location, hinge.rotation_euler = (-0.15, 5.0, 0), (0, 0, math.radians(-100))
    shapes.ground(props.earth("#2A2620", "#3A3A28", 0.4), 200, -0.12)
    for x, y, turn, seed, mood in ((0.25, 5.7, 4, 5, "angry"), (1.05, 6.2, -8, 8, "calm")):
        folk.officer(x, y, turn, "rebel", True, seed, z=-0.1, mood=mood)
    shapes.lathe(glow("#FFC670", 6), [(0.03, 0), (0.06, 0.08), (0.03, 0.18)], (0.75, 6.05, 0.72), 16, 80)
    props.lamp((0.75, 5.75, 1.0), "#FFB65E", 260, 0.15)
    table = solid("#6E4426", 0.6, grime=0.3)
    shapes.slab(table, 1.7, 1.0, 0.07, -3.0, 3.6, 0.75, bevel=0.01)
    for px in (-3.7, -2.3):
        shapes.slab(table, 0.09, 0.8, 0.75, px, 3.6)
    shapes.lathe(solid("#C98A4A", 0.9, bump=0.6), [(0.01, 0), (0.2, 0.04), (0.17, 0.13), (0.01, 0.17)], (-2.8, 3.4, 0.82), 18, 80, scale=(1.35, 0.8, 1))
    shapes.lathe(solid("#7FA8C0", 0.15), [(0.07, 0), (0.1, 0.1), (0.06, 0.24), (0.08, 0.3)], (-3.3, 3.5, 0.82), 20, 60, caps=False)
    shapes.panel(glow("#33508A", 1.2), [(-0.5, 0), (0.5, 0), (0.5, 1.1), (-0.5, 1.1)], 4.97, (-2.3, 0, 1.4))
    for px in (-0.5, 0, 0.5):
        shapes.slab(solid("#3E2616", 0.7), 0.05, 0.06, 1.15, -2.3 + px, 4.94, 1.38)
    folk.person(-1.15, 3.6, 24, "hold", 1, mood="scared", colour="#8A5A9C")
    folk.put(-0.75, 3.25, 18, folk.child(2, colour="#F2C230", mood="scared"), "mourn")
    folk.person(2.2, 3.9, -40, "halt", 4, mood="scared", colour="#4E8A5E")
    stage.light("AREA", (-1, -1, 3.2), "#8CA8E8", 420, (0, 4, 1), 2.2, visible=False)
    stage.camera((0.0, -1.1, 1.6), (0.2, 5, 1.45), 28)
    return 0.7


SCENES = {
    "sealed_letter": sealed_letter,
    "envelope_photo": envelope_photo,
    "truce_table": truce_table,
    "unmarked_crates": unmarked_crates,
    "vaccines": vaccines,
    "knock": knock,
}
