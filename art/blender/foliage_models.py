"""Grows the plants of the map as textured GLBs; see mapkit/foliage.py.

Run: blender -b --factory-startup --python art/blender/foliage_models.py -- <output dir>
"""
import os
import sys

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))

from mapkit.foliage import PLANTS  # noqa: E402

OUT = sys.argv[sys.argv.index("--") + 1]
for grow in PLANTS:
    plant = grow()
    vertices, size = plant.write(os.path.join(OUT, f"{grow.__name__}.glb"))
    print(f"PLANT {grow.__name__:8} {len(plant.core)} + {len(plant.extra)} triangles, {vertices} vertices, {size / 1024:.1f} KB", flush=True)
