"""Plants grown by branching: limbs that split into smaller limbs, dressed with cut-out leaves from the foliage sheet.

Unlike the other themes these write their own triangles, because leaves need a texture and light that wraps the crown.
"""
import math
import random

from mathutils import Vector

from .glb import write_glb
from .palette import *  # noqa: F403

GOLDEN_ANGLE = 2.399963
UP = Vector((0, 0, 1))
#: Cells of the foliage sheet, four across and two down.
LEAVES, BOUGH, FERN, GRASS, VINE, BARK, BLOSSOM, DRY = range(8)
MARGIN = 0.006


def linear(colour, light=1.0):
    return tuple(min(1.0, (c / 12.92 if c <= 0.04045 else ((c + 0.055) / 1.055) ** 2.4) * light) for c in colour)


def place(cell, u, v):
    """A point of a cell: u to the right and v up, from 0 to 1."""
    inside = MARGIN * 4
    u, v = inside + u * (1 - 2 * inside), inside + v * (1 - 2 * inside)
    return (cell % 4 + u) / 4, (cell // 4 + 1 - v) / 2


class Plant:
    def __init__(self, seed):
        self.rng = random.Random(seed)
        self.core, self.extra = [], []

    def quad(self, corners, normals, cell, colours, is_detail):
        uvs = [place(cell, u, v) for u, v in ((0, 0), (1, 0), (1, 1), (0, 1))]
        points = list(zip(corners, normals, colours, uvs))
        (self.extra if is_detail else self.core).extend(([points[0], points[1], points[2]], [points[0], points[2], points[3]]))

    def limb(self, start, end, thick, thin, is_detail, sides=4):
        """A tapering stretch of trunk or branch."""
        along = (end - start).normalized()
        side = along.cross(UP if abs(along.z) < 0.9 else Vector((1, 0, 0))).normalized()
        across = along.cross(side)
        ring = [side * math.cos(i * math.tau / sides) + across * math.sin(i * math.tau / sides) for i in range(sides)]
        for i in range(sides):
            a, b = ring[i], ring[(i + 1) % sides]
            self.quad([start + a * thick, start + b * thick, end + b * thin, end + a * thin], [a, b, b, a], BARK,
                      [linear(TRUNK, 0.55)] * 2 + [linear(TRUNK, 0.9)] * 2, is_detail)

    def card(self, centre, size, facing, up, cell, colour, crown, light, is_detail):
        """One cut-out of leaves, lit as part of its round crown instead of as the flat card it is."""
        right = up.cross(facing).normalized() * size * 0.5
        rise = facing.cross(right).normalized() * size * 0.5
        corners = [centre - right - rise, centre + right - rise, centre + right + rise, centre - right + rise]
        normals = [(corner - crown + UP * size * 0.35).normalized() for corner in corners]
        self.quad(corners, normals, cell, [linear(colour, light * (0.82 if i < 2 else 1.1)) for i in range(4)], is_detail)

    def sprout(self, foot, height, width, cell, colour, count, is_detail, light=1.0):
        """Standing cut-outs that cross each other: grass, ferns."""
        turn = self.rng.uniform(0, math.pi)
        for i in range(count):
            angle = turn + i * math.pi / count
            side = Vector((math.cos(angle), math.sin(angle), 0)) * width * 0.5
            top = UP * height + Vector((math.sin(angle), -math.cos(angle), 0)) * height * 0.25
            corners = [foot - side, foot + side, foot + side + top, foot - side + top]
            self.quad(corners, [UP] * 4, cell, [linear(colour, light * 0.5)] * 2 + [linear(colour, light * 1.15)] * 2, is_detail)

    def branches(self, start, direction, length, thick, level, tips):
        """Every limb splits into three smaller ones around it, down to the twigs that carry the leaves."""
        end = start + direction * length
        self.limb(start, end, thick, thick * 0.6, level > 0, 5 if level == 0 else 3)
        if level == 2:
            tips.append(end)
            return
        side = direction.cross(Vector((0.3, 0.9, 0.1))).normalized()
        across = direction.cross(side)
        turn = self.rng.uniform(0, math.tau)
        for i in range(3):
            angle = turn + i * GOLDEN_ANGLE
            spread = self.rng.uniform(0.55, 0.85)
            way = (direction + (side * math.cos(angle) + across * math.sin(angle)) * spread + UP * 0.12).normalized()
            self.branches(end, way, length * self.rng.uniform(0.6, 0.78), thick * 0.55, level + 1, tips)

    def tree(self, foot, height, colour, blossom=None, vines=False):
        tips = []
        lean = Vector((self.rng.uniform(-0.1, 0.1), self.rng.uniform(-0.1, 0.1), 1)).normalized()
        self.branches(foot - UP * 0.01, lean, height * 0.42 + 0.01, height * 0.038, 0, tips)
        crown = sum(tips, Vector()) / len(tips)
        reach = max((tip - crown).length for tip in tips)
        for i, tip in enumerate(tips):
            for k in range(3):
                out = (tip - crown).normalized()
                loose = Vector([self.rng.uniform(-1, 1) for _ in range(3)])
                facing = (out + loose * 0.7 + UP * 0.35).normalized()
                centre = tip + loose * height * 0.07
                shade = 0.62 + 0.5 * max(0.0, min(1.0, 0.5 + (centre - crown).z / reach * 0.6))
                is_flower = blossom and (i + k) % 3 != 2
                self.card(centre, height * self.rng.uniform(0.34, 0.46), facing, UP + loose * 0.4, BLOSSOM if is_flower else LEAVES,
                          blossom if is_flower else colour, crown - UP * reach * 0.4, shade, k == 2)
        if vines:
            for tip in tips[::3]:
                self.sprout(tip - UP * height * 0.42, height * 0.44, height * 0.22, VINE, LEAF_LIGHT, 1, True, 0.8)

    def fir(self, foot, height, colour):
        """Whorls of boughs that shorten toward the tip, drooping a little."""
        self.limb(foot - UP * 0.01, foot + UP * height, height * 0.026, height * 0.004, False, 4)
        whorls = 7
        for level in range(whorls):
            t = level / whorls
            z = height * (0.13 + 0.8 * t)
            length = height * 0.33 * (1 - t) ** 0.8 + height * 0.05
            for i in range(5):
                angle = level * 1.1 + i * math.tau / 5 + self.rng.uniform(-0.2, 0.2)
                out = Vector((math.cos(angle), math.sin(angle), 0))
                side = Vector((-out.y, out.x, 0)) * length * 0.46
                root = foot + UP * (z + length * 0.12)
                tip = foot + UP * (z - length * 0.2) + out * length
                corners = [root - side, root + side, tip + side, tip - side]
                normal = (out * 0.75 + UP * 0.8).normalized()
                shades = [linear(colour, 0.45 + 0.25 * t)] * 2 + [linear(colour, 0.95 + 0.4 * t)] * 2
                self.quad(corners, [normal] * 4, BOUGH, shades, i % 2 == 1)
        self.sprout(foot + UP * height * 0.8, height * 0.22, height * 0.14, BOUGH, colour, 2, False, 1.1)

    def write(self, path):
        return write_glb(path, self.core, self.extra)


def patch(count, reach):
    """Evenly scattered places in a disc, with a number that varies from plant to plant."""
    for i in range(count):
        angle, distance = i * GOLDEN_ANGLE, reach * math.sqrt((i + 0.4) / count)
        yield i, Vector((math.cos(angle) * distance, math.sin(angle) * distance, 0)), (i * 7 % 10) / 10


def undergrowth(plant, reach, count, cell, colour, height):
    for i, foot, chance in patch(count, reach):
        plant.sprout(foot.xy.to_3d(), height * (0.7 + chance * 0.6), height * 1.3, cell, colour, 2, True)


def grove():
    """Lowland forest: spreading trees with vines, one of them in bloom, over ferns."""
    plant = Plant(11)
    for i, foot, chance in patch(8, 0.1):
        plant.tree(foot, 0.062 + chance * 0.03, (LEAF, LEAF_DARK, LEAF_LIGHT, LEAF)[i % 4], JACARANDA if i == 5 else None, i % 3 == 0)
    undergrowth(plant, 0.12, 16, FERN, LEAF_LIGHT, 0.016)
    return plant


def firs():
    """Andean-Patagonian forest: conifers of every height over ferns."""
    plant = Plant(23)
    for i, foot, chance in patch(11, 0.1):
        plant.fir(foot, 0.065 + chance * 0.045, (CONIFER, LEAF_DARK, CONIFER, CONIFER_LIGHT)[i % 4])
    undergrowth(plant, 0.12, 10, FERN, LEAF, 0.014)
    return plant


def tuft():
    """One handful of grass: the map copies it thousands of times."""
    plant = Plant(3)
    plant.sprout(Vector(), 0.011, 0.012, GRASS, (0.72, 0.72, 0.72), 3, False)
    return plant


PLANTS = (grove, firs, tuft)
