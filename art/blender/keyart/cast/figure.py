"""Builds one person from a look and a pose."""

import math
from dataclasses import dataclass, field

import bpy
from mathutils import Euler, Matrix, Vector

from .. import shapes
from ..shading import solid
from . import gear as kit
from .clay import Clay, bend, fabric, part
from .head import head
from .poses import POSES


@dataclass
class Look:
    skin: str = "#D79B72"
    hair: str = "short"
    hair_colour: str = "#2A1A12"
    brow_colour: str = "#1D120D"
    beard: bool = False
    glasses: bool = False
    old: bool = False
    mood: str = "calm"
    glance: float = 0.0
    top: str = "jacket"
    colour: str = "#3A5C86"
    lining: str = "#E4DED0"
    trousers: str = "#2C3850"
    shoes: str = "#2A1E18"
    build: float = 1.0
    height: float = 1.0
    skull: float = 1.2
    gear: tuple = field(default_factory=tuple)
    seed: int = 1


def _turned(turn, nod, tilt):
    """Turn to a side, nod down and tilt, in degrees."""
    return Euler((math.radians(nod), math.radians(tilt), math.radians(turn)), "XYZ").to_matrix().to_4x4()


def figure(x, y, turn, look, pose="stand", z=0.0, voxel=0.008, **changes):
    """One person at (x, y, z) turned `turn` degrees; `changes` replaces parts of the pose."""
    stance = {**(POSES[pose] if isinstance(pose, str) else pose), **changes}
    root = bpy.data.objects.new("figure", None)
    bpy.context.collection.objects.link(root)
    hips = Vector(stance["hips"])
    back = Matrix.Translation(hips) @ _turned(stance["twist"], stance["lean"], stance["sway"])
    neck = back @ Vector((0, -0.004, 0.55))
    skull = Matrix.Translation(neck + (back.to_3x3() @ Vector((0, -0.022, 0.158 * look.skull)))) @ _turned(stance["twist"] + stance["head"][0], stance["head"][1] + stance["lean"] * 0.35, stance["head"][2])
    head(root, skull @ Matrix.Scale(look.skull, 4), look, voxel * look.skull)
    arms = _torso(root, back, stance, look, voxel)
    for side, (wrist, elbow) in arms.items():
        _hand(root, wrist, (wrist - elbow).normalized(), side, stance["grip"][side], look, voxel)
    _legs(root, back, stance, look, voxel)
    body = kit.Body(root, back, skull @ Matrix.Scale(look.skull, 4), arms, look, voxel)
    for name in look.gear:
        kit.GEAR[name](body)
    root.location, root.scale = (x, y, z), (look.height,) * 3
    root.rotation_euler = (0, 0, math.radians(turn))
    return root


def _torso(root, back, stance, look, voxel):
    wide = look.build
    cloth = Clay(root, fabric(look.colour, 0.85, 0.3, 4.5), voxel, 3)
    thick = 0.012 if look.top in ("jacket", "coat", "hoodie") else 0.0
    cloth.ball((0, 0, 0.05), (0.165 * wide + thick, 0.122 * wide + thick, 0.12), back)
    cloth.path([(0, 0, 0.0), (0, -0.004, 0.2), (0, 0, 0.34)], [0.125 * wide, 0.128 * wide, 0.12], back)
    for side in (-1, 1):
        cloth.path([(side * 0.055, 0, 0.0), (side * 0.05, 0, 0.2), (side * 0.075, 0, 0.38)], [0.118 * wide, 0.118 * wide, 0.115], back)
    cloth.ball((0, 0.0, 0.38), (0.178 * wide + thick, 0.125 + thick, 0.155), back)
    cloth.rod((-0.12, 0.008, 0.49), (0.12, 0.008, 0.49), 0.06, 0.06, back).rod((-0.05, 0.01, 0.53), (0.05, 0.01, 0.53), 0.052, 0.052, back)
    if look.top == "coat":
        for i in range(20):
            across, along = math.cos(math.tau * i / 20) * wide, math.sin(math.tau * i / 20) * wide
            cloth.rod((across * 0.14, along * 0.1, 0.02), (across * 0.185, along * 0.15, -0.3), 0.045, 0.03, back)
    arms = {}
    for side in (-1, 1):
        shoulder = back @ Vector((side * 0.172 * wide, 0.005, 0.478))
        target = Vector(stance["hands"][side])
        elbow, wrist = bend(shoulder, target, 0.29, 0.27, stance["elbows"][side])
        bare = look.top == "tee"
        end = elbow if bare else wrist
        sleeve = [shoulder, shoulder.lerp(elbow, 0.55), elbow] if bare else [shoulder, elbow, elbow.lerp(end, 0.8), end]
        cloth.path(sleeve, [0.076, 0.068, 0.062] if bare else [0.066 + thick, 0.053 + thick, 0.046 + thick, 0.041 + thick])
        if bare:
            Clay(root, fabric(look.skin, 0.6, 0.1, 9.0), voxel, 3).path([elbow, wrist], [0.044, 0.031]).done()
        arms[side] = (wrist, elbow)
    cloth.done(0.016)
    _trim(root, back, arms, look, voxel)
    return arms


def _trim(root, back, arms, look, voxel):
    """Collar, zip, hem and cuffs: the lines that say which garment it is."""
    dark = fabric(_darker(look.colour), 0.85, 0.2)
    front = -0.142 - 0.05 * (look.build - 1)
    inner = Clay(root, fabric(look.lining, 0.8, 0.15), voxel * 0.8, 2)
    inner.path([(0, -0.035, 0.545), (0, -0.098, 0.475), (0, front + 0.016, 0.41)], [0.05, 0.036, 0.012], back)
    inner.done()
    if look.top == "tee":
        return
    collar = Clay(root, dark, voxel * 0.8, 2)
    for side in (-1, 1):
        rise = [(0, 0.075, 0.585), (side * 0.07, 0.035, 0.58), (side * 0.072, -0.05, 0.535), (side * 0.04, -0.118, 0.455)]
        collar.path(rise, [0.02, 0.021, 0.022, 0.016], back)
        if look.top in ("jacket", "coat"):
            collar.rod((side * 0.04, -0.118, 0.455), (side * 0.012, front, 0.33), 0.018, 0.008, back)
    if look.top == "hoodie":
        collar.ball((0, 0.12, 0.5), (0.12, 0.055, 0.085), back)
    collar.done()
    zip_line = [(0, front - 0.006, 0.36), (0, front - 0.012 - 0.03 * (look.build - 1), 0.2), (0, front - 0.004, 0.02)]
    part(root, shapes.tube(solid(_darker(look.colour, 0.45), 0.7), zip_line, 0.006, 6), back)
    for side in (-1, 1):
        pocket = [(side * 0.075, front + 0.004, 0.12), (side * 0.125, front + 0.038, 0.05)]
        part(root, shapes.tube(solid(_darker(look.colour, 0.45), 0.7), pocket, 0.0055, 6), back)
        wrist, elbow = arms[side]
        Clay(root, dark, voxel, 1).rod(wrist.lerp(elbow, 0.1), wrist.lerp(elbow, -0.02), 0.056, 0.054).done()
    hem = Clay(root, dark, voxel, 1)
    hem.ball((0, 0, -0.045), (0.176 * look.build, 0.134 * look.build, 0.035), back)
    hem.done()


def _darker(colour, factor=0.68):
    value = colour.lstrip("#")
    return "#" + "".join(f"{round(int(value[i : i + 2], 16) * factor):02X}" for i in (0, 2, 4))


def _hand(root, wrist, along, side, grip, look, voxel):
    """A palm with four fingers and a thumb that follows the forearm."""
    skin = Clay(root, fabric("#2B2D30" if "gloves" in look.gear else look.skin, 0.6, 0.1, 9.0), voxel * 0.6, 2)
    out = Vector((side, 0, 0))
    flat = (out - out.dot(along) * along).normalized()
    face = along.cross(flat)
    palm = wrist + along * 0.055
    frame = Matrix((flat, face, along)).transposed().to_4x4()
    frame.translation = palm
    skin.ball((0, 0, 0), (0.042, 0.022, 0.05), frame).rod((0, 0, -0.07), (0, 0, -0.03), 0.03, 0.028, frame)
    spread = 0.011 if grip == "open" else 0.0
    for i in range(4):
        x = (i - 1.5) * 0.021
        tip = (i - 1.5) * spread
        length = (0.074, 0.084, 0.08, 0.064)[i]
        if grip == "open":
            skin.rod((x, 0, 0.035), (x + tip, 0, 0.035 + length), 0.0115, 0.0095, frame)
        elif grip == "loose":
            skin.path([(x, 0, 0.035), (x, -0.012, 0.035 + length * 0.55), (x, -0.036, 0.035 + length * 0.85)], [0.0115, 0.011, 0.009], frame)
        else:
            skin.path([(x, 0, 0.036), (x, -0.04, 0.046), (x, -0.045, 0.01)], [0.014, 0.014, 0.012], frame)
    thumb = [(-side * 0.036, -0.006, -0.012), (-side * 0.066, -0.014, 0.018), (-side * 0.076, -0.016, 0.052)]
    if grip == "fist":
        thumb = [(-side * 0.034, -0.012, 0.0), (-side * 0.03, -0.05, 0.02), (side * 0.0, -0.06, 0.028)]
    skin.path(thumb, [0.015, 0.0125, 0.01], frame).done()


def _legs(root, back, stance, look, voxel):
    cloth = Clay(root, fabric(look.trousers, 0.88, 0.35, 5.0), voxel, 3)
    cloth.ball((0, 0.005, -0.02), (0.155 * look.build, 0.118 * look.build, 0.1), back)
    for side in (-1, 1):
        hip = back @ Vector((side * 0.088 * look.build, 0, -0.04))
        knee, ankle = bend(hip, stance["feet"][side], 0.43, 0.42, stance["knees"][side])
        cloth.path([hip, hip.lerp(knee, 0.5), knee, knee.lerp(ankle, 0.35), ankle], [0.092, 0.082, 0.066, 0.066, 0.056])
        _shoe(root, ankle, side, stance, look, voxel)
    cloth.done(0.014)


def _shoe(root, ankle, side, stance, look, voxel):
    away = Vector((side * 0.22, -1, 0)).normalized()
    boot = Clay(root, fabric(look.shoes, 0.45, 0.15), voxel * 0.8, 2)
    heel, toe = ankle + Vector((0, 0.02, -0.03)), ankle + away * 0.165 + Vector((0, 0, -0.04))
    boot.rod(ankle + Vector((0, 0, 0.03)), heel, 0.054, 0.052).rod(heel, toe, 0.05, 0.043)
    boot.done()
    sole = Clay(root, fabric("#1A1512" if look.shoes != "#E8E4DA" else "#F3F0E8", 0.8, 0.0), voxel * 0.8, 0)
    sole.rod(heel + Vector((0, 0, -0.035)), toe + Vector((0, 0, -0.027)), 0.045, 0.041).done()
