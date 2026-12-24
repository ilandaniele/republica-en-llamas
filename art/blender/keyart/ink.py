"""What the finisher needs to draw outlines: which surface each cell shows, which way it faces and how far it is."""

import os

import bpy
import numpy as np

from .cast.clay import NO_INK
from .shading import new

GRID = (480, 270)


def _flat(name, build):
    material, graph = new(name)
    emission = graph.add("ShaderNodeEmission", {"Color": build(graph)})
    graph.links.new(emission.outputs[0], graph.add("ShaderNodeOutputMaterial").inputs["Surface"])
    return material


def _surface_colour(graph):
    about = graph.add("ShaderNodeObjectInfo")
    depth = graph.add("ShaderNodeCameraData").outputs["View Z Depth"]
    packed = graph.add("ShaderNodeCombineXYZ", {0: about.outputs["Random"], 1: about.outputs["Object Index"], 2: depth})
    return packed.outputs[0]


def _facing_colour(graph):
    facing = graph.add("ShaderNodeNewGeometry").outputs["Normal"]
    seen = graph.add("ShaderNodeVectorTransform", {"Vector": facing}, vector_type="NORMAL", convert_from="WORLD", convert_to="CAMERA").outputs[0]
    return graph.add("ShaderNodeVectorMath", {0: seen, 1: (1, 1, 1)}, operation="ADD").outputs[0]


def save(path):
    """Renders both passes on the pixel grid of the illustration and saves them as numbers."""
    scene, layer = bpy.context.scene, bpy.context.view_layer
    scene.world = None
    scene.cycles.samples, scene.cycles.use_denoising, scene.cycles.use_adaptive_sampling = 1, False, False
    scene.cycles.pixel_filter_type, scene.cycles.filter_width = "BLACKMAN_HARRIS", 0.01
    scene.cycles.sample_clamp_indirect = 0
    scene.render.resolution_x, scene.render.resolution_y = GRID
    scene.view_settings.view_transform, scene.view_settings.look, scene.view_settings.exposure = "Raw", "None", 0
    scene.render.image_settings.file_format, scene.render.image_settings.color_depth = "OPEN_EXR", "32"
    passes = {}
    for name, build in (("surface", _surface_colour), ("facing", _facing_colour)):
        layer.material_override = _flat(name, build)
        scene.render.filepath = f"{path}.{name}.exr"
        bpy.ops.render.render(write_still=True)
        image = bpy.data.images.load(scene.render.filepath)
        image.colorspace_settings.name = "Non-Color"
        pixels = np.empty(GRID[0] * GRID[1] * 4, np.float32)
        image.pixels.foreach_get(pixels)
        os.remove(scene.render.filepath)
        passes[name] = pixels.reshape(GRID[1], GRID[0], 4)[::-1, :, :3]
    np.savez_compressed(f"{path}.npz", no_ink=NO_INK, rain=scene.get("rain", 0), **passes)
