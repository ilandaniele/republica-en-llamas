"""Real heights (NOAA ETOPO1) and colours (NASA Blue Marble): fetch.sh says where each file comes from."""
import os

import numpy as np

from .raster import sample

#: File, west, south, east, north (degrees) and arc minutes between points of each height grid.
HEIGHTS = [("etopo-arg.nc", -80, -58, -50, -19, 1), ("etopo-sa.nc", -94, -60, -32, 16, 2)]
COLOURS = [("bm-arg.jpg", -80, -58, -50, -19), ("bm-sa.jpg", -94, -60, -32, 16)]


def read_heights(path, west, south, east, north, minutes):
    """The only variable of a classic NetCDF file is its tail: big-endian shorts from south to north."""
    rows, cols = (north - south) * 60 // minutes + 1, (east - west) * 60 // minutes + 1
    raw = open(path, "rb").read()
    size = rows * cols * 2
    end = len(raw) - (-size % 4)
    return np.frombuffer(raw[end - size:end], ">i2").reshape(rows, cols)[::-1].astype(np.float64)


def read_colours(path):
    import bpy

    image = bpy.data.images.load(path)
    image.colorspace_settings.name = "Non-Color"
    width, height = image.size
    pixels = np.empty(width * height * 4, dtype=np.float32)
    image.pixels.foreach_get(pixels)
    return pixels.reshape(height, width, 4)[::-1, :, :3].astype(np.float64)


def lay(grid, box, lons, lats, on_nodes):
    """A longitude and latitude grid sampled at every crossing of `lats` and `lons`."""
    west, south, east, north = box
    rows, cols = grid.shape[:2]
    edge = 0 if on_nodes else 0.5
    spans = (cols - 1, rows - 1) if on_nodes else (cols, rows)
    return sample(grid, (north - lats) / (north - south) * spans[1] - edge, (lons - west) / (east - west) * spans[0] - edge)


def covering(sources, lons, lats):
    """The first, sharpest source that holds the whole window."""
    for source in sources:
        west, south, east, north = source[1:5]
        if west <= lons.min() and lons.max() <= east and south <= lats.min() and lats.max() <= north:
            return source
    return sources[-1]


def heights(folder, lons, lats):
    source = covering(HEIGHTS, lons, lats)
    return lay(read_heights(os.path.join(folder, source[0]), *source[1:]), source[1:5], lons, lats, True)


def colours(folder, lons, lats):
    source = covering(COLOURS, lons, lats)
    return lay(read_colours(os.path.join(folder, source[0])), source[1:5], lons, lats, False)
