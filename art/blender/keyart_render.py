"""Renders one picture of the menus.

Run: blender -b --factory-startup --python art/blender/keyart_render.py -- <scene[:mood]> <wide|tall|band> <out.png> [scale] [samples]
Then art/blender/keyart_finish.py turns the PNG into the WebP that the game loads.
"""
import importlib
import os
import sys

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))

from keyart import stage  # noqa: E402

SIZES = {"wide": (2400, 1500), "tall": (1200, 1500), "band": (1200, 675)}

name, crop, out, *rest = sys.argv[sys.argv.index("--") + 1 :]
scale = float(rest[0]) if rest else 1.0
samples = int(rest[1]) if len(rest) > 1 else 400

module, _, mood = name.partition(":")
scene = importlib.import_module(f"keyart.scenes.{module}")
stage.reset()
scene.build(*([mood] if mood else []))
getattr(scene, crop.upper())()
width, height = (round(side * scale) for side in SIZES[crop])
stage.render(os.path.abspath(out), width, height, samples, scene.EXPOSURE)
