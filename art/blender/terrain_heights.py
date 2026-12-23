"""Writes the real heights of the conquest map for the game: one byte per terrain raster cell.

Run: python art/blender/terrain_heights.py <raster.bin> <folder> apps/web/src/assets/terrain-heights.json
`heights` is base64: each byte is the square root of the height, 255 at `top` metres, less the byte before it.
"""
import base64
import json
import os
import sys

import numpy as np

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))

from terrain import geodata  # noqa: E402
from terrain.raster import Raster, Window  # noqa: E402

TOP = 6600
SAMPLES = 4

raster = Raster(sys.argv[1])
window = Window([0, 0, raster.cols, raster.rows], SAMPLES)
lon, lat = window.of(raster.lon)[0], window.of(raster.lat)[:, 0]
height = np.maximum(geodata.heights(sys.argv[2], lon, lat), 0)
cells = height.reshape(raster.rows, SAMPLES, raster.cols, SAMPLES).mean(axis=(1, 3)) * (raster.land > 0)
coded = np.round(np.sqrt(np.clip(cells / TOP, 0, 1)) * 255).astype(np.uint8).ravel()
steps = np.diff(coded, prepend=np.uint8(0))
with open(sys.argv[3], "w", encoding="utf8", newline="\n") as file:
    json.dump({"top": TOP, "heights": base64.b64encode(steps.tobytes()).decode()}, file)
    file.write("\n")
print("HEIGHTS_OK", raster.cols, raster.rows, round(float(cells.max())))
