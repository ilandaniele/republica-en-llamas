"""Build one scene from art/blender/scenes/ and render it. Runs inside Blender.

    blender -b --factory-startup -P art/blender/blender_scene.py -- SCENE OUT.png WIDTH HEIGHT LINE_PX

Called by render_pixel.py; LINE_PX is the Freestyle outline width in render pixels
(one logical pixel), so outlines survive the downsample as 1-px lines.
"""

import importlib
import sys
from pathlib import Path

import bpy

HERE = Path(__file__).resolve().parent
sys.path.insert(0, str(HERE))

import kit  # noqa: E402


def reset() -> None:
    bpy.ops.wm.read_factory_settings(use_empty=True)


def configure(width: int, height: int, line_px: float, transparent: bool) -> None:
    scene = bpy.context.scene
    scene.render.engine = "BLENDER_EEVEE_NEXT"
    scene.render.resolution_x = width
    scene.render.resolution_y = height
    scene.render.resolution_percentage = 100
    scene.render.film_transparent = transparent
    scene.render.filter_size = 0.0
    scene.view_settings.view_transform = "Standard"
    scene.view_settings.look = "None"
    scene.eevee.taa_render_samples = 1
    scene.render.use_freestyle = True
    bpy.context.view_layer.use_freestyle = True
    scene.render.line_thickness_mode = "ABSOLUTE"
    scene.render.line_thickness = 1.0
    freestyle = bpy.context.view_layer.freestyle_settings
    lineset = freestyle.linesets.active or freestyle.linesets.new("outline")
    lineset.select_by_visibility = True
    lineset.select_silhouette = True
    lineset.select_border = True
    lineset.select_crease = False
    lineset.linestyle = lineset.linestyle or bpy.data.linestyles.new("outline")
    lineset.linestyle.color = kit.rgba(kit.OUTLINE)[:3]
    lineset.linestyle.thickness = line_px


def main() -> None:
    name, out, width, height, line_px = sys.argv[sys.argv.index("--") + 1 :]
    reset()
    builder = importlib.import_module(f"scenes.{name}")
    builder.build()
    configure(int(width), int(height), float(line_px), getattr(builder, "TRANSPARENT", False))
    bpy.context.scene.render.filepath = out
    bpy.ops.render.render(write_still=True)


main()
