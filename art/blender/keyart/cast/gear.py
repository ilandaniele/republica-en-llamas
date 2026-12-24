"""Hats, vests and tools that people wear or carry."""

import math
from dataclasses import dataclass

import bpy
from mathutils import Matrix, Vector

from .. import shapes
from ..shading import glow, solid
from .clay import Clay, fabric, part


@dataclass
class Body:
    root: bpy.types.Object
    back: Matrix
    skull: Matrix
    arms: dict
    look: object
    voxel: float

    def on_back(self, obj, ink=True):
        return part(self.root, obj, self.back, ink)

    def on_head(self, obj, ink=True):
        return part(self.root, obj, self.skull, ink)

    def clay(self, colour, roughness=0.8, folds=0.2, fine=1.0, smooth=2):
        return Clay(self.root, fabric(colour, roughness, folds), self.voxel * fine, smooth)


def _shell(body, colour, roughness=0.45):
    dome = [(0.118, -0.03), (0.121, 0.01), (0.115, 0.055), (0.095, 0.095), (0.06, 0.122), (0.002, 0.134)]
    cover = shapes.lathe(solid(colour, roughness, coat=0.3), dome, (0, 0.018, 0.03), 32, 180, (-7, 0, 0), (0.93, 1.1, 1.0), caps=False)
    cover.modifiers.new("thick", "SOLIDIFY").thickness = 0.008
    return body.on_head(cover)


def army_helmet(body):
    _shell(body, "#56633B", 0.8)
    body.clay("#46522F", 0.9, 0.5, 0.7, 1).path([(-0.112, 0.02, 0.012), (0, -0.105, 0.028), (0.112, 0.02, 0.012), (0, 0.145, 0.0), (-0.112, 0.02, 0.012)], [0.01] * 5, body.skull).done()
    _strap(body)


def _strap(body):
    for side in (-1, 1):
        body.on_head(shapes.tube(solid("#1C1D18", 0.8), [(side * 0.092, -0.02, 0.0), (side * 0.07, -0.045, -0.085), (0, -0.075, -0.122)], 0.005, 6))


def rescue_helmet(body):
    _shell(body, "#F0581C", 0.3)
    body.on_head(shapes.box(solid("#F5F0DC", 0.4), (0.022, 0.235, 0.012), (0, 0.018, 0.158), (-7, 0, 0)))
    body.on_head(shapes.lathe(glow("#FFF3CC", 5), [(0.001, 0), (0.022, 0), (0.022, 0.02), (0.001, 0.02)], (0, -0.115, 0.07), 12, rotation=(90, 0, 0)), ink=False)
    _strap(body)


def police_cap(body):
    crown = body.clay("#22355C", 0.8, 0.2, 0.7, 2)
    crown.ball((0, 0.012, 0.13), (0.125, 0.13, 0.034), body.skull).rod((0, 0.02, 0.078), (0, 0.016, 0.105), 0.096, 0.1, body.skull)
    crown.done()
    peak = shapes.lathe(solid("#0B0D12", 0.2, coat=0.5), [(0.06, 0.004), (0.118, -0.014), (0.112, -0.022), (0.06, -0.004)], (0, -0.012, 0.078), 28, 60, (9, 0, 0), (0.92, 1.12, 1))
    body.on_head(peak)
    body.on_head(shapes.lathe(solid("#F0C245", 0.3, 0.6), [(0.001, 0), (0.019, 0.003), (0.014, 0.01), (0.001, 0.012)], (0, -0.12, 0.126), 10, rotation=(90, 0, 0)))


def beanie(body):
    wool = body.clay("#B8443A", 0.95, 0.4, 0.7, 2)
    wool.ball((0, 0.02, 0.055), (0.093, 0.107, 0.1), body.skull)
    wool.path([(-0.084, 0, 0.032), (0, -0.09, 0.046), (0.084, 0, 0.032), (0, 0.118, 0.012), (-0.084, 0, 0.032)], [0.018] * 5, body.skull)
    wool.done()


def flat_cap(body):
    tweed = body.clay("#6B5A45", 0.95, 0.4, 0.7, 2)
    tweed.ball((0, 0.01, 0.095), (0.098, 0.122, 0.045), body.skull).ball((0, -0.095, 0.066), (0.066, 0.05, 0.012), body.skull)
    tweed.done()


def life_vest(body):
    foam = body.clay("#F0701E", 0.7, 0.2, 1.0, 3)
    for side in (-1, 1):
        foam.path([(side * 0.085, -0.13, 0.42), (side * 0.09, -0.15, 0.24), (side * 0.088, -0.14, 0.08)], [0.062, 0.068, 0.062], body.back)
        foam.rod((side * 0.1, 0.0, 0.53), (side * 0.09, -0.09, 0.47), 0.045, 0.05, body.back)
    foam.path([(0, 0.13, 0.46), (0, 0.13, 0.1)], [0.1, 0.1], body.back).done()
    for z in (0.14, 0.28):
        strap = [(-0.2, -0.05, z), (-0.1, -0.222, z), (0.1, -0.222, z), (0.2, -0.05, z)]
        body.on_back(shapes.tube(solid("#23262B", 0.8), strap, 0.012, 6))
        body.on_back(shapes.box(solid("#E9E4D4", 0.5), (0.05, 0.02, 0.036), (0, -0.236, z)))
    for side in (-1, 1):
        body.on_back(shapes.box(glow("#FFF6D8", 0.5), (0.055, 0.012, 0.045), (side * 0.09, -0.205, 0.41)), ink=False)


def armour(body):
    """A plate carrier with pouches."""
    tone = "#4A5535"
    plate = body.clay(tone, 0.9, 0.3, 1.0, 2)
    plate.ball((0, 0, 0.3), (0.2, 0.155, 0.2), body.back)
    for side in (-1, 1):
        plate.path([(side * 0.1, -0.1, 0.46), (side * 0.11, 0.01, 0.545), (side * 0.1, 0.1, 0.46)], [0.03] * 3, body.back)
    plate.done()
    for i in range(4):
        body.on_back(shapes.box(solid("#3C462B", 0.9), (0.066, 0.05, 0.12), ((i - 1.5) * 0.074, -0.172 + abs(i - 1.5) * 0.017, 0.2), (0, 0, (i - 1.5) * 13), 0.01))
    _belt(body, "#262A1C")


def _belt(body, colour):
    ring = [(0.186 * body.look.build * math.cos(a * math.tau / 16), 0.143 * body.look.build * math.sin(a * math.tau / 16), -0.01) for a in range(17)]
    body.on_back(shapes.tube(solid(colour, 0.5), ring, 0.019, 6))
    for x, y in ((-0.15, -0.085), (0.16, -0.07), (0.1, -0.135)):
        body.on_back(shapes.box(solid(colour, 0.5), (0.05, 0.045, 0.085), (x, y, -0.025), bevel=0.008))


def police_kit(body):
    """Badge, epaulettes and a loaded belt over the shirt."""
    _belt(body, "#101216")
    gold = solid("#F0C245", 0.3, 0.6)
    body.on_back(shapes.lathe(gold, [(0.001, 0), (0.024, 0.004), (0.016, 0.012), (0.001, 0.014)], (0.09, -0.13, 0.4), 8, rotation=(90, 0, 0)))
    for side in (-1, 1):
        body.on_back(shapes.box(gold, (0.085, 0.045, 0.012), (side * 0.145, 0.005, 0.572), (0, side * 14, 0), 0.004))


def backpack(body):
    bag = body.clay("#7C4B2C", 0.85, 0.3, 1.0, 3)
    bag.ball((0, 0.21, 0.28), (0.15, 0.1, 0.21), body.back).ball((0, 0.28, 0.2), (0.1, 0.06, 0.09), body.back).done()
    for side in (-1, 1):
        body.on_back(shapes.tube(solid("#4E2E1A", 0.8), [(side * 0.1, 0.13, 0.5), (side * 0.11, 0.0, 0.565), (side * 0.12, -0.13, 0.42), (side * 0.17, -0.06, 0.2)], 0.017, 6))


def scarf(body):
    wool = body.clay("#C7A24A", 0.95, 0.4, 0.8, 2)
    wool.path([(-0.075, 0.0, 0.575), (0, -0.088, 0.56), (0.075, 0.0, 0.575), (0, 0.085, 0.59), (-0.075, 0.0, 0.575)], [0.034] * 5, body.back)
    wool.path([(0.03, -0.1, 0.55), (0.05, -0.16, 0.42), (0.05, -0.165, 0.3)], [0.028, 0.03, 0.026], body.back).done()


def blanket(body):
    """Wrapped round the shoulders."""
    wool = body.clay("#8C8F96", 0.95, 0.4, 1.2, 4)
    wool.path([(-0.2, -0.03, 0.46), (0, 0.09, 0.53), (0.2, -0.03, 0.46)], [0.09, 0.09, 0.09], body.back)
    wool.path([(-0.23, -0.02, 0.4), (-0.25, -0.02, 0.1)], [0.1, 0.12], body.back).path([(0.23, -0.02, 0.4), (0.25, -0.02, 0.1)], [0.1, 0.12], body.back)
    wool.path([(0, 0.1, 0.45), (0, 0.11, 0.05)], [0.15, 0.19], body.back).done()


def rifle(body):
    """Held across the chest between both hands."""
    left, right = (body.arms[side][0] + (body.arms[side][0] - body.arms[side][1]).normalized() * 0.07 for side in (-1, 1))
    along = (left - right).normalized()
    frame = along.to_track_quat("X", "Z").to_matrix().to_4x4()
    frame.translation = right
    steel, grip = solid("#22252A", 0.35, 0.6), solid("#33372C", 0.7)
    for material, size, spot in (
        (steel, (0.44, 0.045, 0.062), (0.16, 0, 0.045)), (grip, (0.24, 0.05, 0.055), (0.42, 0, 0.045)),
        (grip, (0.26, 0.04, 0.1), (-0.2, 0, 0.02)), (steel, (0.05, 0.034, 0.15), (0.17, 0, -0.045)),
        (steel, (0.12, 0.03, 0.03), (0.14, 0, 0.1)), (grip, (0.042, 0.036, 0.1), (0.0, 0, -0.02)),
    ):
        part(body.root, shapes.box(material, size, spot, bevel=0.006), frame)
    part(body.root, shapes.lathe(steel, [(0.011, 0), (0.011, 0.24), (0.016, 0.25), (0.016, 0.3)], (0.53, 0, 0.05), 10, rotation=(0, 90, 0)), frame)


def mate(body):
    """The gourd in the right hand."""
    wrist, elbow = body.arms[1]
    spot = wrist + (wrist - elbow).normalized() * 0.09 + Vector((0, -0.045, 0.02))
    gourd = [(0.001, -0.05), (0.032, -0.042), (0.042, -0.01), (0.034, 0.03), (0.036, 0.04), (0.028, 0.04), (0.001, 0.034)]
    part(body.root, shapes.lathe(solid("#7A3F1E", 0.5), gourd, tuple(spot), 16, 80))
    part(body.root, shapes.tube(solid("#D9DCE0", 0.2, 0.9), [spot + Vector((0.005, 0, 0.02)), spot + Vector((0.02, 0.03, 0.13))], 0.005, 6))


def gloves(body):
    """The hands already read this name and paint themselves."""


GEAR = {
    build.__name__: build
    for build in (army_helmet, rescue_helmet, police_cap, beanie, flat_cap, life_vest, armour, police_kit, backpack, scarf, blanket, rifle, mate, gloves)
}
