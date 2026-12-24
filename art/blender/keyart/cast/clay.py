"""Soft shapes: rods and balls that melt into one skin."""

import math

import bmesh
import bpy
from mathutils import Matrix, Vector

from .. import shapes
from ..shading import grey, linear, new, surface

#: Object index that tells the ink pass to leave a part without outline.
NO_INK = 1
_fabrics = {}


def fabric(colour, roughness=0.85, folds=0.35, scale=5.0, sheen=0.25):
    """Cloth, skin or hair with broad soft creases painted in a darker tone."""
    key = (colour, roughness, folds, scale, sheen)
    if key in _fabrics and _fabrics[key].name in bpy.data.materials:
        return _fabrics[key]
    material, graph = new(f"fabric {colour}")
    where = graph.add("ShaderNodeTexCoord").outputs["Object"]
    bend = graph.add("ShaderNodeTexNoise", {"Vector": where, "Scale": scale, "Detail": 2.0, "Distortion": 1.6}).outputs[0]
    crease = graph.ramp(bend, [(0.36, grey(1 - folds)), (0.46, grey(1.0)), (0.62, grey(1.0)), (0.7, grey(1 + folds * 0.35))])
    mix = graph.add("ShaderNodeMix", {"Factor": 1.0}, data_type="RGBA", blend_type="MULTIPLY")
    mix.inputs[6].default_value = linear(colour)
    graph.links.new(crease, mix.inputs[7])
    normal = graph.add("ShaderNodeBump", {"Height": bend, "Strength": min(1.0, folds * 1.4), "Distance": 0.03}).outputs[0]
    inputs = {"Base Color": mix.outputs[2], "Roughness": roughness, "Sheen Weight": sheen, "Normal": normal}
    surface(graph, graph.add("ShaderNodeBsdfPrincipled", inputs))
    _fabrics[key] = material
    return material


def reset():
    _fabrics.clear()


class Clay:
    """Collects rods and balls and turns them into one smooth object under `root`."""

    def __init__(self, root, material, voxel=0.008, smooth=4):
        self.root, self.material, self.voxel, self.smooth = root, material, voxel, smooth
        self.mesh = bmesh.new()

    def ball(self, centre, size, frame=None):
        size = (size,) * 3 if isinstance(size, (int, float)) else size
        matrix = Matrix.Translation(Vector(centre)) @ Matrix.Diagonal((*size, 1.0))
        bmesh.ops.create_icosphere(self.mesh, subdivisions=3, radius=1.0, matrix=frame @ matrix if frame else matrix)
        return self

    def rod(self, start, end, first, last, frame=None):
        start, end = Vector(start), Vector(end)
        if frame:
            start, end = frame @ start, frame @ end
        along = end - start
        if along.length > 1e-5:
            matrix = Matrix.Translation((start + end) / 2) @ along.to_track_quat("Z", "Y").to_matrix().to_4x4()
            bmesh.ops.create_cone(self.mesh, cap_ends=True, segments=14, radius1=first, radius2=last, depth=along.length, matrix=matrix)
        for centre, radius in ((start, first), (end, last)):
            bmesh.ops.create_icosphere(self.mesh, subdivisions=2, radius=radius, matrix=Matrix.Translation(centre))
        return self

    def path(self, points, radii, frame=None):
        for i in range(len(points) - 1):
            self.rod(points[i], points[i + 1], radii[i], radii[i + 1], frame)
        return self

    def done(self, wrinkle=0.0, ink=True):
        mesh = bpy.data.meshes.new("clay")
        self.mesh.to_mesh(mesh)
        self.mesh.free()
        obj = shapes.place(mesh, self.material)
        obj.parent = self.root
        remesh = obj.modifiers.new("melt", "REMESH")
        remesh.mode, remesh.voxel_size, remesh.use_smooth_shade = "VOXEL", self.voxel, True
        if self.smooth:
            soft = obj.modifiers.new("soft", "SMOOTH")
            soft.factor, soft.iterations = 0.5, self.smooth
        if wrinkle:
            texture = bpy.data.textures.new("wrinkle", "CLOUDS")
            texture.noise_scale, texture.noise_depth = 0.11, 1
            bend = obj.modifiers.new("wrinkle", "DISPLACE")
            bend.texture, bend.strength, bend.mid_level = texture, wrinkle, 0.5
        if not ink:
            obj.pass_index = NO_INK
        return obj


def part(root, obj, frame=None, ink=True):
    """Puts any object under `root`, moved by `frame`."""
    if frame is not None:
        obj.matrix_world = frame @ Matrix.LocRotScale(obj.location, obj.rotation_euler, obj.scale)
    obj.parent = root
    if not ink:
        obj.pass_index = NO_INK
    return obj


def bend(start, end, upper, lower, hint):
    """The elbow or knee between two points, pushed towards `hint`. Returns it with the end that can be reached."""
    start, end, hint = Vector(start), Vector(end), Vector(hint)
    along = end - start
    reach = min(along.length, (upper + lower) * 0.995)
    end = start + along.normalized() * reach
    near = (upper**2 - lower**2 + reach**2) / (2 * reach)
    out = math.sqrt(max(upper**2 - near**2, 0.0))
    axis = along.normalized()
    side = (hint - hint.dot(axis) * axis).normalized()
    return start + axis * near + side * out, end
