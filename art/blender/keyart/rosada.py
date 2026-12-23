"""The Casa Rosada seen from Plaza de Mayo, about 92 m wide, facing -Y."""

from . import shapes
from .shading import solid, window_pane

PINK, TRIM, STONE = "#E0A6A0", "#F3DCD3", "#C4ACA4"
WALL = dict(roughness=0.85, grime=0.28, bump=0.25)
BAY = 4.6
GROUND, NOBLE, UPPER = 6.4, 6.8, 5.2
TOP = GROUND + NOBLE + UPPER

CORNICE = [(0, 0), (0.35, 0.1), (0.4, 0.3), (0.75, 0.55), (0.95, 0.6), (1.0, 0.85), (1.1, 1.0), (0, 1.0)]
STRING = [(0, 0), (0.22, 0.06), (0.3, 0.22), (0.42, 0.3), (0.42, 0.42), (0, 0.42)]
BALUSTER = [(0.09, 0), (0.09, 0.08), (0.055, 0.12), (0.1, 0.32), (0.05, 0.56), (0.08, 0.62), (0.08, 0.7)]


def wall():
    return solid(PINK, **WALL)


def trim():
    return solid(TRIM, roughness=0.75, grime=0.2, bump=0.12)


def balustrade(start, end, y, z, step=0.34):
    """Rails and turned balusters between two x positions."""
    middle, width = (start + end) / 2, end - start
    shapes.slab(trim(), width, 0.3, 0.14, middle, y, z)
    shapes.slab(trim(), width, 0.32, 0.16, middle, y, z + 0.84, bevel=0.03)
    count = max(int(width / step), 1)
    first = None
    for i in range(count):
        where = (start + (i + 0.5) * width / count, y, z + 0.14)
        first = shapes.copy(first, where) if first else shapes.lathe(trim(), BALUSTER, where, 10)


class Stamp:
    """Builds the parts of something once and repeats them at other places."""

    def __init__(self, build):
        self.build, self.parts = build, None

    def at(self, x, y, z):
        if self.parts is None:
            import bpy

            before = set(bpy.context.scene.objects)
            self.build()
            self.parts = [(obj, obj.location.copy()) for obj in bpy.context.scene.objects if obj not in before]
            for obj, origin in self.parts:
                obj.location = origin + type(origin)((x, y, z))
            return
        for obj, origin in self.parts:
            shapes.copy(obj, origin + type(origin)((x, y, z)))


def window(width, height, arched, sill, depth=0.55, bars=3, lit=0.7):
    """Recessed frame with glazing bars and a pane that may be lit."""
    outline = [(x, z + sill) for x, z in shapes.arch_outline(width, height, arched)]
    shapes.panel(window_pane(lit), outline, depth - 0.02)
    timber = solid("#EFE6DC", 0.5)
    for i in range(1, 3 if width > 1.4 else 2):
        shapes.box(timber, (0.07, 0.08, height), (-width / 2 + width * i / (3 if width > 1.4 else 2), depth - 0.08, sill + height / 2))
    for i in range(1, bars + 1):
        shapes.box(timber, (width, 0.07, 0.06), (0, depth - 0.08, sill + height * i / (bars + 1)))
    shapes.band(trim(), outline, 0.24, 0.12)
    shapes.slab(trim(), width + 0.7, 0.36, 0.16, 0, -0.1, sill - 0.16, bevel=0.02)


def ground_bay():
    shapes.pierced_wall(wall(), BAY, GROUND, shapes.arch_outline(1.9, 3.7, True), 1.2, 0.55)
    window(1.9, 3.7, True, 1.2)
    joint = solid("#A8665E", 0.9)
    for i in range(1, 9):
        for side in (-1, 1):
            shapes.box(joint, (1.0, 0.012, 0.045), (side * 1.8, -0.002, i * 0.7))


def noble_bay():
    shapes.pierced_wall(wall(), BAY, NOBLE, shapes.arch_outline(1.9, 4.5, True), 0.95, 0.55)
    window(1.9, 4.5, True, 0.95, bars=4, lit=0.85)
    shapes.box(trim(), (0.34, 0.3, 0.6), (0, -0.14, 5.62), bevel=0.03)
    for side in (-1, 1):
        shapes.slab(trim(), 0.52, 0.2, NOBLE - 0.55, side * (BAY / 2 - 0.02), -0.08, 0.1, bevel=0.02)
        shapes.slab(trim(), 0.74, 0.32, 0.4, side * (BAY / 2 - 0.02), -0.12, NOBLE - 0.5, bevel=0.03)
    balustrade(-1.35, 1.35, -0.62, 0.05)
    shapes.slab(trim(), 3.0, 0.95, 0.22, 0, -0.4, -0.16, bevel=0.03)


def upper_bay():
    shapes.pierced_wall(wall(), BAY, UPPER, shapes.arch_outline(1.6, 2.9, False), 0.9, 0.55)
    window(1.6, 2.9, False, 0.9, lit=0.5)
    hood = [(-1.35, 0), (1.35, 0), (0, 0.62)]
    shapes.panel(trim(), [(x, z + 4.2) for x, z in hood], -0.3)
    shapes.slab(trim(), 2.7, 0.42, 0.14, 0, -0.14, 4.08, bevel=0.02)
    for side in (-1, 1):
        shapes.box(trim(), (1.5, 0.42, 0.13), (side * 0.68, -0.14, 4.52), (0, side * 24.5, 0))


BAYS = (Stamp(ground_bay), Stamp(noble_bay), Stamp(upper_bay))


def wing(start, count, y=0.0):
    """A stretch of facade of `count` bays; returns its end."""
    width = count * BAY
    for i in range(count):
        x = start + (i + 0.5) * BAY
        BAYS[0].at(x, y, 0)
        BAYS[1].at(x, y, GROUND)
        BAYS[2].at(x, y, GROUND + NOBLE)
    end = start + width
    middle = (start + end) / 2
    shapes.slab(solid("#2A1E1C", 0.9), width - 0.1, 9, TOP + 0.4, middle, y + 5.2)
    shapes.slab(solid(STONE, 0.9, grime=0.4, bump=0.3), width + 0.1, 0.5, 0.9, middle, y - 0.12)
    for z in (GROUND - 0.3, GROUND + NOBLE - 0.12):
        shapes.run(trim(), STRING, (start, y, z), (end, y, z))
    shapes.run(trim(), CORNICE, (start, y, TOP - 0.1), (end, y, TOP - 0.1))
    for i in range(int(width / 0.72)):
        shapes.box(trim(), (0.26, 0.5, 0.3), (start + 0.36 + i * 0.72, y - 0.3, TOP + 0.12))
    for i in range(count):
        a, b = start + i * BAY + 0.4, start + (i + 1) * BAY - 0.4
        balustrade(a, b, y - 0.35, TOP + 0.9)
        shapes.slab(trim(), 0.8, 0.5, 1.25, start + i * BAY, y - 0.35, TOP + 0.9, bevel=0.03)
    return end


def side_wall(x, y, depth, height):
    shapes.slab(wall(), 0.3, depth, height, x, y + depth / 2)


def mansard(start, end, y, z, height=4.4):
    """Slate roof with a flat top, dormers and an iron crest."""
    slate = solid("#39424E", 0.55, grime=0.35, bump=0.4)
    inset = 1.7
    base = [(start, y, z), (end, y, z), (end, y + 9, z), (start, y + 9, z)]
    top = [(start + inset, y + inset, z + height), (end - inset, y + inset, z + height)]
    top += [(end - inset, y + 9 - inset, z + height), (start + inset, y + 9 - inset, z + height)]
    faces = [(0, 1, 5, 4), (1, 2, 6, 5), (2, 3, 7, 6), (3, 0, 4, 7), (4, 5, 6, 7)]
    shapes.place(shapes.mesh_from(base + top, faces), slate)
    shapes.run(trim(), STRING, (start + inset, y + inset, z + height), (end - inset, y + inset, z + height))
    middle = (start + end) / 2
    for x in (middle - 2.6, middle + 2.6):
        shapes.pierced_wall(trim(), 1.9, 2.5, shapes.arch_outline(1.0, 1.7, True), 0.4, 0.3, (x, y + 0.25, z + 0.5))
        shapes.panel(window_pane(0.6), shapes.arch_outline(1.0, 1.7, True), y + 0.5, (x, 0, z + 0.9))
        shapes.slab(slate, 2.1, 2.2, 0.2, x, y + 1.3, z + 3.0)


def central_body(y=-2.6, half=8.2):
    """The great arch, the loggia over it and the crowning group with the flag."""
    arch = shapes.arch_outline(6.0, 10.6, True, 26)
    shapes.pierced_wall(wall(), 2 * half, GROUND + NOBLE, arch, 0, 3.2, (0, y, 0))
    shapes.band(trim(), arch, 0.75, 0.3, (0, y, 0))
    shapes.box(trim(), (1.0, 0.8, 1.5), (0, y - 0.3, 11.2), bevel=0.08)
    shapes.panel(window_pane(1.0, "#FFA85C", 3.0), arch, y + 6.0)
    for side in (-1, 1):
        for offset in (4.4, 7.4):
            column(side * offset, y - 0.55, 0.9, GROUND + NOBLE - 1.7)
    shapes.run(trim(), CORNICE, (-half, y - 0.45, GROUND + NOBLE - 0.75), (half, y - 0.45, GROUND + NOBLE - 0.75))
    shapes.slab(trim(), 2 * half, 1.2, 0.3, 0, y - 0.3, GROUND + NOBLE + 0.15)
    balustrade(-half + 0.3, half - 0.3, y - 0.65, GROUND + NOBLE + 0.45)
    base = GROUND + NOBLE + 0.4
    for i in (-1, 0, 1):
        opening = shapes.arch_outline(2.9, 4.6, True, 18)
        shapes.pierced_wall(wall(), 2 * half / 3, UPPER + 0.9, opening, 0, 1.0, (i * 2 * half / 3, y + 0.5, base))
        shapes.band(trim(), opening, 0.3, 0.16, (i * 2 * half / 3, y + 0.5, base))
        shapes.panel(window_pane(1.0, "#FFB26A", 3.4), opening, y + 3.2, (i * 2 * half / 3, 0, base))
    for x in (-half + 0.35, -half / 3, half / 3, half - 0.35):
        column(x, y + 0.2, 0.42, UPPER - 0.4, base)
    top = base + UPPER + 0.9
    shapes.run(trim(), CORNICE, (-half - 0.1, y + 0.3, top), (half + 0.1, y + 0.3, top))
    shapes.slab(wall(), 2 * half, 6, 1.7, 0, y + 3.4, top + 1.0)
    shapes.panel(wall(), [(-4.6, top + 2.7), (4.6, top + 2.7), (0, top + 4.9)], y + 0.4)
    shapes.slab(solid("#2A1E1C", 0.9), 2 * half - 0.4, 5, top - GROUND - NOBLE, 0, y + 6.5, GROUND + NOBLE)
    for side in (-1, 1):
        side_wall(side * (half - 0.15), y, 3.0, top)
        shapes.box(trim(), (5.3, 0.9, 0.36), (side * 2.35, y + 0.3, top + 3.9), (0, side * 25.5, 0))
        statue(side * 5.9, y + 0.8, top + 2.7)
    statue(0, y + 0.8, top + 5.0, 1.25)
    return top


def column(x, y, radius, height, z=0.0):
    shapes.slab(trim(), radius * 2.5, radius * 2.5, 0.9, x, y, z, bevel=0.04)
    shaft = [(radius * 1.12, 0.9), (radius * 1.12, 1.05), (radius, 1.2), (radius * 0.86, height - 0.7)]
    shaft += [(radius * 1.05, height - 0.6), (radius * 1.25, height - 0.2)]
    shapes.lathe(trim(), shaft, (x, y, z), 28)
    shapes.slab(trim(), radius * 2.9, radius * 2.9, 0.3, x, y, z + height - 0.2, bevel=0.03)


def statue(x, y, z, scale=1.0):
    """A robed figure with a raised arm, read only as a silhouette."""
    marble = solid("#D9CBBF", 0.7, grime=0.3)
    robe = [(0.55, 0), (0.5, 0.3), (0.36, 1.0), (0.3, 1.5), (0.4, 1.95), (0.12, 2.2), (0.17, 2.4), (0.15, 2.65), (0.02, 2.75)]
    shapes.lathe(marble, [(r * scale, h * scale) for r, h in robe], (x, y, z), 16, 80)
    arm = [(0.3, 0, 1.9), (0.62, -0.1, 2.2), (0.72, -0.12, 2.9)]
    shapes.tube(marble, [(x + a * scale, y + b * scale, z + c * scale) for a, b, c in arm], 0.1 * scale)


def palace():
    """Puts the whole front together; returns the height of its flagpole base."""
    left_end = wing(-45.0, 2, -1.2)
    wing(left_end, 6)
    wing(8.2, 6)
    wing(8.2 + 6 * BAY, 2, -1.2)
    for start in (-45.0, 8.2 + 6 * BAY):
        end = start + 2 * BAY
        side_wall(start, -1.2, 1.4, TOP)
        side_wall(end, -1.2, 1.4, TOP)
        mansard(start - 0.2, end + 0.2, -1.2, TOP + 1.0)
    return central_body()
