"""Builds the player's own figures (hero, hero_president, hero_rebel) with real human anatomy.

Needs MPFB 2.0.18, installed as the extension `user_default.mpfb` of the Blender profile in use, and one folder with
the CC0 packs `makehuman_system_assets` and `suits01` unpacked over each other.

Run: blender -b --factory-startup --python art/blender/human_models.py -- <assets dir> <output dir> [model ...]
"""
import os
import sys

import addon_utils
import bpy

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))

from mapkit.finish import finish, reset  # noqa: E402
from mapkit.humans import MODELS  # noqa: E402

ARGS = sys.argv[sys.argv.index("--") + 1 :]
ASSETS, OUT, ONLY = ARGS[0], ARGS[1], set(ARGS[2:])

addon_utils.extensions_refresh()
bpy.ops.preferences.addon_enable(module="bl_ext.user_default.mpfb")

for build in MODELS:
    name = build.__name__
    if ONLY and name not in ONLY:
        continue
    reset()
    build(ASSETS)
    core, full, vertices, size = finish(os.path.join(OUT, f"{name}.glb"), occlusion=0.45)
    print(f"MODEL {name:16} {core:5} -> {full:5} triangles, {vertices:5} vertices, {size / 1024:6.1f} KB", flush=True)
print("MODELS_OK")
