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


def army_belt(body):
    _belt(body, "#262A1C")


def hard_hat(body):
    _shell(body, "#F2B82A", 0.35)
    brim = [(0.112, -0.004), (0.142, -0.012), (0.14, -0.02), (0.11, -0.014)]
    body.on_head(shapes.lathe(solid("#F2B82A", 0.35, coat=0.3), brim, (0, 0.006, 0.02), 30, 60, (-7, 0, 0), (0.93, 1.12, 1), caps=False))
    body.on_head(shapes.box(solid("#D99A18", 0.4), (0.026, 0.235, 0.012), (0, 0.018, 0.158), (-7, 0, 0)))


def hi_vis(body):
    """An orange vest with reflective bands."""
    vest = body.clay("#F0701E", 0.8, 0.2, 1.0, 2)
    vest.ball((0, 0, 0.3), (0.196 * body.look.build, 0.15, 0.22), body.back).done()
    for z in (0.16, 0.3):
        ring = [(0.2 * body.look.build * math.cos(a * math.tau / 20), 0.158 * math.sin(a * math.tau / 20), z) for a in range(21)]
        body.on_back(shapes.tube(solid("#EDEBC8", 0.4), ring, 0.014, 6))


def beret(body):
    felt = body.clay("#1E2320", 0.95, 0.4, 0.7, 2)
    felt.ball((0.022, 0.02, 0.098), (0.112, 0.118, 0.03), body.skull).rod((0, 0.018, 0.062), (0, 0.018, 0.09), 0.09, 0.094, body.skull)
    felt.done()
    body.on_head(shapes.lathe(solid("#D8362A", 0.5), [(0.001, 0), (0.014, 0.003), (0.001, 0.008)], (-0.03, -0.09, 0.085), 8, rotation=(90, 0, 0)))


def bandana(body):
    """A red neckerchief."""
    cloth = body.clay("#C8322C", 0.9, 0.4, 0.8, 2)
    cloth.path([(-0.075, 0.0, 0.57), (0, -0.09, 0.545), (0.075, 0.0, 0.57), (0, 0.085, 0.585), (-0.075, 0.0, 0.57)], [0.026] * 5, body.back)
    cloth.path([(0, -0.11, 0.53), (0, -0.142, 0.43)], [0.05, 0.012], body.back).done()


def mask(body):
    """A dark cloth over the nose and the mouth."""
    cloth = body.clay("#23252E", 0.9, 0.3, 0.6, 2)
    cloth.ball((0, -0.05, -0.05), (0.072, 0.066, 0.05), body.skull)
    cloth.path([(-0.088, 0.03, -0.01), (0, -0.108, -0.018), (0.088, 0.03, -0.01)], [0.02, 0.018, 0.02], body.skull)
    cloth.path([(0, -0.09, -0.06), (0, -0.09, -0.12)], [0.05, 0.02], body.skull).done()


def hood(body):
    """The hood of the sweater, up, with the face in its shadow."""
    cloth = body.clay(body.look.colour, 0.9, 0.35, 0.8, 3)
    cloth.ball((0, 0.05, 0.04), (0.112, 0.112, 0.122), body.skull).ball((0, 0.09, -0.08), (0.1, 0.08, 0.09), body.skull)
    cloth.path([(-0.085, -0.03, -0.13), (-0.108, -0.055, 0.03), (0, -0.075, 0.142), (0.108, -0.055, 0.03), (0.085, -0.03, -0.13)], [0.024, 0.026, 0.028, 0.026, 0.024], body.skull)
    cloth.done()


def stethoscope(body):
    tube = solid("#1E242E", 0.5)
    body.on_back(shapes.tube(tube, [(-0.075, 0.0, 0.58), (-0.07, -0.13, 0.42), (0, -0.165, 0.28), (0.07, -0.13, 0.42), (0.075, 0.0, 0.58)], 0.009, 8))
    body.on_back(shapes.tube(tube, [(0, -0.165, 0.28), (0.02, -0.17, 0.2)], 0.009, 8))
    body.on_back(shapes.lathe(solid("#C9CDD2", 0.3, 0.9), [(0.001, 0), (0.03, 0), (0.03, 0.014), (0.001, 0.014)], (0.02, -0.17, 0.18), 18, rotation=(90, 0, 0)))


def medals(body):
    """Ribbons over the heart and gold on the shoulders."""
    for i, tone in enumerate(("#C8322C", "#4E9BC8", "#F2CE3C", "#F4F1E8", "#4C8C4A", "#8CBCE6")):
        body.on_back(shapes.box(solid(tone, 0.6), (0.026, 0.012, 0.014), (0.05 + 0.028 * (i % 3), -0.147, 0.36 - 0.017 * (i // 3)), (0, 0, 14)))
    gold = solid("#D9A93A", 0.35, 0.8)
    for side in (-1, 1):
        body.on_back(shapes.box(gold, (0.1, 0.06, 0.014), (side * 0.145, 0.005, 0.574), (0, side * 14, 0), 0.004))


def pistol(body):
    """A handgun in the right fist, along the forearm."""
    wrist, elbow = body.arms[1]
    along = (wrist - elbow).normalized()
    turn = Vector((0, -1, 0)).rotation_difference(along).to_matrix().to_4x4()
    frame = Matrix.Translation(wrist + along * 0.09) @ turn
    steel = solid("#1B1D22", 0.35, 0.7)
    part(body.root, shapes.box(steel, (0.028, 0.2, 0.036), (0, -0.07, 0.045), bevel=0.005), frame)
    part(body.root, shapes.box(steel, (0.026, 0.045, 0.1), (0, 0.0, -0.005), (-12, 0, 0), 0.005), frame)


def _in_hands(body, obj):
    """Puts something between both palms, upright."""
    palms = [body.arms[side][0] + (body.arms[side][0] - body.arms[side][1]).normalized() * 0.075 for side in (-1, 1)]
    return part(body.root, obj, Matrix.Translation((palms[0] + palms[1]) / 2))


def phone(body):
    _in_hands(body, shapes.box(solid("#15171C", 0.3), (0.16, 0.014, 0.085), (0, -0.03, 0.03), bevel=0.006))
    _in_hands(body, shapes.box(glow("#BFE0FF", 1.6), (0.146, 0.004, 0.072), (0, -0.02, 0.03)))


def box(body):
    _in_hands(body, shapes.box(solid("#C49560", 0.9, grime=0.15), (0.44, 0.32, 0.3), (0, -0.1, 0.1), bevel=0.006))
    _in_hands(body, shapes.box(solid("#E0CBA0", 0.6), (0.07, 0.325, 0.305), (0, -0.1, 0.1)))


def folder(body):
    _in_hands(body, shapes.box(solid("#C98A3A", 0.8), (0.25, 0.02, 0.33), (0, -0.03, 0.06), (-14, 0, 0)))
    _in_hands(body, shapes.box(solid("#F6F2E4", 0.8), (0.22, 0.01, 0.31), (0, -0.018, 0.075), (-14, 0, 0)))


def portrait(body):
    """A framed photograph held against the chest."""
    for tone, size, gap, z in (("#6B4226", (0.34, 0.02, 0.42), 0, 0.06), ("#EFE9DA", (0.29, 0.01, 0.37), 0.012, 0.06), ("#7A8494", (0.24, 0.01, 0.31), 0.018, 0.06)):
        _in_hands(body, shapes.box(solid(tone, 0.8), size, (0, -0.05 - gap, z)))
    for tone, size, z in (("#D09A74", (0.055, 0.004, 0.07), 0.1), ("#2C3444", (0.1, 0.004, 0.06), -0.03), ("#241812", (0.06, 0.005, 0.034), 0.155)):
        _in_hands(body, shapes.lathe(solid(tone, 0.8), [(0.001, 0), (1.0, 0), (1.0, 1.0), (0.001, 1.0)], (0, -0.075, z), 16, rotation=(90, 0, 0), scale=(size[0], size[2], size[1])))


def candle(body):
    _in_hands(body, shapes.lathe(solid("#F6E8C8", 0.5), [(0.024, 0), (0.022, 0.15)], (0, -0.03, 0), 12))
    flame = shapes.lathe(glow("#FFB43C", 5), [(0.001, 0), (0.017, 0.022), (0.001, 0.08)], (0, -0.03, 0.155), 10, 80)
    _in_hands(body, flame).pass_index = 1


def tie(body):
    dark = solid(body.look.lining if body.look.lining != "#F4F1E8" else "#A8282C", 0.6)
    body.on_back(shapes.tube(dark, [(0, -0.122, 0.485), (0, -0.142, 0.42), (0, -0.152, 0.33)], 0.017, 6, 1.4))


def shades(body):
    lens = solid("#0A0C12", 0.55)
    for side in (-1, 1):
        body.on_head(shapes.box(lens, (0.048, 0.01, 0.034), (side * 0.034, -0.108, 0.0), (0, 0, side * 14), 0.006))
        body.on_head(shapes.tube(lens, [(side * 0.058, -0.1, 0.006), (side * 0.089, 0.0, 0.008)], 0.004, 5))
    body.on_head(shapes.box(lens, (0.03, 0.008, 0.008), (0, -0.112, 0.006)))


def collar(body):
    """The white tab of a priest."""
    body.on_back(shapes.box(solid("#FBF9F2", 0.6), (0.045, 0.016, 0.034), (0, -0.108, 0.515), (-24, 0, 0)))


def kerchief(body):
    """A white scarf over the hair, tied under the chin."""
    cloth = body.clay("#F4F1EA", 0.9, 0.3, 0.7, 2)
    cloth.ball((0, 0.035, 0.05), (0.098, 0.106, 0.103), body.skull).ball((0, 0.06, -0.04), (0.09, 0.075, 0.095), body.skull)
    for side in (-1, 1):
        cloth.path([(side * 0.092, -0.005, 0.03), (side * 0.085, -0.03, -0.06), (0, -0.075, -0.125)], [0.022, 0.024, 0.016], body.skull)
    cloth.done()


GEAR = {
    build.__name__: build
    for build in (
        army_helmet, rescue_helmet, police_cap, beanie, flat_cap, life_vest, armour, police_kit, backpack, scarf, blanket, rifle, mate, gloves,
        army_belt, hard_hat, hi_vis, beret, bandana, phone, box, folder, portrait, candle, tie, shades, collar, kerchief, mask, hood,
        stethoscope, medals, pistol,
    )
}
