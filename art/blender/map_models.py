"""Builds the 3D map models as single-mesh GLBs with vertex colours and baked ambient occlusion.

Run: blender -b --factory-startup --python art/blender/map_models.py -- <output dir> [model ...]
Units are world units of the conquest map. The models live in mapkit/, grouped by theme: each one is a function
that draws coloured parts; what it draws inside `detail()` only shows close to the camera.
"""
import os
import sys

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))

from mapkit import MODELS, options  # noqa: E402
from mapkit.finish import finish, reset  # noqa: E402

ARGS = sys.argv[sys.argv.index("--") + 1 :]
OUT, ONLY = ARGS[0], set(ARGS[1:])

#: Only for the pictures (keyart/models): the plants of the map come from foliage_models.py.
STUDIO = {"broadleaf", "pine"}

reset()
for build in MODELS:
    name = build.__name__
    if name not in ONLY if ONLY else name in STUDIO:
        continue
    build()
    core, full, vertices, size = finish(os.path.join(OUT, f"{name}.glb"), **options(name))
    print(f"MODEL {name:16} {core:5} -> {full:5} triangles, {vertices:5} vertices, {size / 1024:6.1f} KB", flush=True)
print("MODELS_OK")
