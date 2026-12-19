"""Low-poly building blocks for scene builders. Runs inside Blender (bpy only)."""

import math

import bpy

OUTLINE = "#14101E"


def srgb_to_linear(channel: float) -> float:
    return channel / 12.92 if channel <= 0.04045 else ((channel + 0.055) / 1.055) ** 2.4


def rgba(hex_color: str) -> tuple[float, float, float, float]:
    value = hex_color.lstrip("#")
    return (*(srgb_to_linear(int(value[i : i + 2], 16) / 255) for i in (0, 2, 4)), 1.0)


SHADOW_FACTOR = 0.68  # same shadow step as scripts/pixel_core.scene_palette()
SHADOW_THRESHOLD = 0.3

_materials: dict[tuple[str, bool], bpy.types.Material] = {}


def shade(hex_color: str, factor: float) -> str:
    value = hex_color.lstrip("#")
    return "#" + "".join(f"{round(int(value[i : i + 2], 16) * factor):02X}" for i in (0, 2, 4))


def material(hex_color: str, glow: bool = False) -> bpy.types.Material:
    """Two-tone toon material (shadow and base, hard step), or a flat unlit colour if `glow`.

    Every rendered pixel is already a palette colour, so quantization adds no noise.
    """
    key = (hex_color, glow)
    if key in _materials:
        return _materials[key]
    mat = bpy.data.materials.new(f"{hex_color}_{'glow' if glow else 'toon'}")
    mat.use_nodes = True
    nodes, links = mat.node_tree.nodes, mat.node_tree.links
    nodes.clear()
    output = nodes.new("ShaderNodeOutputMaterial")
    emission = nodes.new("ShaderNodeEmission")
    links.new(emission.outputs["Emission"], output.inputs["Surface"])
    if glow:
        emission.inputs["Color"].default_value = rgba(hex_color)
    else:
        diffuse = nodes.new("ShaderNodeBsdfDiffuse")
        to_rgb = nodes.new("ShaderNodeShaderToRGB")
        ramp = nodes.new("ShaderNodeValToRGB")
        ramp.color_ramp.interpolation = "CONSTANT"
        ramp.color_ramp.elements[0].color = rgba(shade(hex_color, SHADOW_FACTOR))
        ramp.color_ramp.elements[1].position = SHADOW_THRESHOLD
        ramp.color_ramp.elements[1].color = rgba(hex_color)
        links.new(diffuse.outputs["BSDF"], to_rgb.inputs["Shader"])
        links.new(to_rgb.outputs["Color"], ramp.inputs["Fac"])
        links.new(ramp.outputs["Color"], emission.inputs["Color"])
    _materials[key] = mat
    return mat


def _finish(obj: bpy.types.Object, color: str, glow: bool, smooth: bool = False) -> bpy.types.Object:
    obj.data.materials.append(material(color, glow))
    if not smooth:
        for polygon in obj.data.polygons:
            polygon.use_smooth = False
    return obj


def box(location, size, color: str, glow: bool = False, rotation=(0, 0, 0)) -> bpy.types.Object:
    bpy.ops.mesh.primitive_cube_add(location=location, rotation=rotation)
    obj = bpy.context.object
    obj.scale = (size[0] / 2, size[1] / 2, size[2] / 2)
    return _finish(obj, color, glow)


def cylinder(location, radius: float, depth: float, color: str, glow: bool = False, sides: int = 8):
    bpy.ops.mesh.primitive_cylinder_add(vertices=sides, radius=radius, depth=depth, location=location)
    return _finish(bpy.context.object, color, glow)


def cone(location, radius: float, depth: float, color: str, glow: bool = False, sides: int = 6, tip=0.0):
    bpy.ops.mesh.primitive_cone_add(vertices=sides, radius1=radius, radius2=tip, depth=depth, location=location)
    return _finish(bpy.context.object, color, glow)


def ball(location, radius: float, color: str, glow: bool = False, detail: int = 1):
    bpy.ops.mesh.primitive_ico_sphere_add(subdivisions=detail, radius=radius, location=location)
    return _finish(bpy.context.object, color, glow)


def point_light(location, color: str, energy: float, radius: float = 0.05):
    data = bpy.data.lights.new("point", "POINT")
    data.color = rgba(color)[:3]
    data.energy = energy
    data.shadow_soft_size = radius
    obj = bpy.data.objects.new("point", data)
    obj.location = location
    bpy.context.collection.objects.link(obj)
    return obj


def sun(rotation_deg, color: str = "#F4F1E8", strength: float = 3.0):
    """Key light; the style guide asks for light from the upper left."""
    data = bpy.data.lights.new("sun", "SUN")
    data.color = rgba(color)[:3]
    data.energy = strength
    data.angle = 0.0
    obj = bpy.data.objects.new("sun", data)
    obj.rotation_euler = [math.radians(angle) for angle in rotation_deg]
    bpy.context.collection.objects.link(obj)
    return obj


def ortho_camera(location, rotation_deg, scale: float):
    data = bpy.data.cameras.new("camera")
    data.type = "ORTHO"
    data.ortho_scale = scale
    obj = bpy.data.objects.new("camera", data)
    obj.location = location
    obj.rotation_euler = [math.radians(angle) for angle in rotation_deg]
    bpy.context.collection.objects.link(obj)
    bpy.context.scene.camera = obj
    return obj


def world(color: str, strength: float = 1.0):
    scene_world = bpy.context.scene.world or bpy.data.worlds.new("world")
    bpy.context.scene.world = scene_world
    scene_world.use_nodes = True
    background = scene_world.node_tree.nodes["Background"]
    background.inputs["Color"].default_value = rgba(color)
    background.inputs["Strength"].default_value = strength
