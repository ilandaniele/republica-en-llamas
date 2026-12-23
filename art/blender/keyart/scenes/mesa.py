"""Conquest: the country in relief on the war table, with cast metal armies under a lamp.

Needs the public height and satellite data of terrain/fetch.sh in the folder named by KEYART_GEO.
"""

import json
import math
import os

import bpy
import numpy as np

from .. import desk, shapes, stage
from ..shading import new, solid, surface

ROOT = os.path.join(os.path.dirname(os.path.abspath(__file__)), "..", "..", "..", "..")
WEST, SOUTH, EAST, NORTH = -76.0, -56.0, -52.0, -20.5
SCALE = 2.3 / (NORTH - SOUTH)
NARROW = math.cos(math.radians(38))
PER_DEGREE = 40
TOP = 0.05
EXPOSURE = 0.1


def spot(lon, lat):
    return (lon - (WEST + EAST) / 2) * SCALE * NARROW, (lat - (SOUTH + NORTH) / 2) * SCALE


class Relief:
    def __init__(self):
        from terrain import geodata
        from terrain.raster import blur

        columns, rows = round((EAST - WEST) * PER_DEGREE), round((NORTH - SOUTH) * PER_DEGREE)
        self.lons = np.linspace(WEST, EAST, columns)
        self.lats = np.linspace(NORTH, SOUTH, rows)
        folder = os.environ["KEYART_GEO"]
        metres = geodata.heights(folder, self.lons, self.lats)
        self.colours = np.asarray(geodata.colours(folder, self.lons, self.lats), np.float32)
        self.land = metres > 0
        metres = blur(metres, 1.2)
        self.z = np.where(self.land, 0.004 + np.clip(metres, 0, None) / 6600 * 0.085, -0.004)

    def at(self, lon, lat):
        column = int(np.clip(np.searchsorted(self.lons, lon), 0, len(self.lons) - 1))
        row = int(np.clip(np.searchsorted(-self.lats, -lat), 0, len(self.lats) - 1))
        return TOP + float(self.z[row, column])

    def build(self):
        rows, columns = self.z.shape
        xs = (self.lons - (WEST + EAST) / 2) * SCALE * NARROW
        ys = (self.lats - (SOUTH + NORTH) / 2) * SCALE
        grid = np.stack([np.tile(xs, rows), np.repeat(ys, columns), self.z.ravel() + TOP], axis=1)
        index = np.arange(rows * columns).reshape(rows, columns)
        quads = np.stack([index[1:, :-1], index[1:, 1:], index[:-1, 1:], index[:-1, :-1]], axis=-1).reshape(-1, 4)
        mesh = bpy.data.meshes.new("relief")
        mesh.from_pydata(grid.tolist(), [], quads.tolist())
        mesh.shade_smooth()
        paint = mesh.color_attributes.new("paint", "FLOAT_COLOR", "POINT")
        tones = self.colours if self.colours.max() <= 1.5 else self.colours / 255
        tones = np.clip(tones * 1.15 + 0.02, 0, 1) ** 1.25
        sea = np.array([0.01, 0.06, 0.12], np.float32)
        tones = np.where(self.land[..., None], tones, sea)
        flat = np.concatenate([tones.reshape(-1, 3), np.ones((rows * columns, 1), np.float32)], axis=1)
        paint.data.foreach_set("color", flat.astype(np.float32).ravel())
        shapes.place(mesh, _painted())


def _painted():
    material, graph = new("relief")
    paint = graph.add("ShaderNodeVertexColor", layer_name="paint").outputs["Color"]
    grain = graph.noise(260, 6.0, graph.add("ShaderNodeNewGeometry").outputs["Position"])
    bump = graph.add("ShaderNodeBump", {"Height": grain, "Strength": 0.18, "Distance": 0.001})
    height = graph.add("ShaderNodeSeparateXYZ", {0: graph.add("ShaderNodeNewGeometry").outputs["Position"]}).outputs["Z"]
    dry = graph.add("ShaderNodeMapRange", {"Value": height, "From Min": TOP, "From Max": TOP + 0.003, "To Min": 0.12, "To Max": 0.7}).outputs[0]
    inputs = {"Base Color": paint, "Roughness": dry, "Normal": bump.outputs[0]}
    surface(graph, graph.add("ShaderNodeBsdfPrincipled", inputs))
    return material


def borders(relief):
    """Brass wire along the provinces."""
    brass = solid("#E2B45C", 0.25, 1.0)
    path = os.path.join(ROOT, "art", "geography", "argentina-provincias.geojson")
    with open(path, encoding="utf8") as file:
        features = json.load(file)["features"]
    for feature in features:
        shape = feature["geometry"]
        rings = shape["coordinates"] if shape["type"] == "Polygon" else [r for part in shape["coordinates"] for r in part]
        for ring in rings:
            points, last = [], None
            for lon, lat, *_ in ring:
                if not (WEST < lon < EAST and SOUTH < lat < NORTH):
                    continue
                if last and math.hypot(lon - last[0], lat - last[1]) < 0.09:
                    continue
                last = (lon, lat)
                points.append((*spot(lon, lat), relief.at(lon, lat) + 0.0025))
            if len(points) > 8:
                shapes.tube(brass, [*points, points[0]], 0.0016, 6)


STEEL, BRONZE, RED = "#9FB3C4", "#C08A4A", "#A8322A"
ARMIES = (
    ("tank", -64.2, -31.4, 0.12, 200, STEEL),
    ("tank", -61.2, -32.6, 0.12, 225, STEEL),
    ("soldier", -65.4, -33.6, 0.1, 160, STEEL),
    ("tank", -60.6, -36.6, 0.12, 100, RED),
    ("rebel", -63.2, -36.4, 0.1, 30, RED),
    ("apc", -58.6, -34.9, 0.11, 130, RED),
    ("casa_rosada", -57.2, -35.9, 0.13, -20, "#E2B45C"),
    ("soldier", -68.2, -38.6, 0.1, 150, STEEL),
    ("tank", -66.4, -26.6, 0.11, 160, BRONZE),
    ("soldier", -69.2, -45.5, 0.1, 170, BRONZE),
    ("soldier", -58.2, -29.6, 0.1, 200, STEEL),
    ("tank", -62.0, -28.8, 0.11, 170, RED),
    ("ship", -58.8, -42.6, 0.17, 60, STEEL),
    ("ship", -62.6, -46.2, 0.15, 40, STEEL),
)


def build():
    stage.sky([(0.0, "#05070A"), (1.0, "#0C121C")], 0.5)
    shapes.box(desk.wood(), (3.4, 4.4, 0.08), (0, 0, -0.04), bevel=0.01)
    frame = desk.wood("#1C0F0A", "#4A2A18")
    half_x, half_y = (EAST - WEST) / 2 * SCALE * NARROW, (NORTH - SOUTH) / 2 * SCALE
    for side in (-1, 1):
        shapes.box(frame, (0.05, half_y * 2 + 0.1, 0.075), (side * (half_x + 0.025), 0, 0.037), bevel=0.006)
        shapes.box(frame, (half_x * 2, 0.05, 0.075), (0, side * (half_y + 0.025), 0.037), bevel=0.006)
    relief = Relief()
    relief.build()
    borders(relief)
    for name, lon, lat, length, turn, colour in ARMIES:
        x, y = spot(lon, lat)
        shapes.lathe(solid(colour, 0.35, 0.9), [(0.03, 0), (0.032, 0.002), (0.032, 0.006), (0.03, 0.008)], (x, y, relief.at(lon, lat) + 0.002), 32)
        desk.game_model(name, (x, y, relief.at(lon, lat) + 0.01), length, turn, colour)
    clutter()
    desk.lamp_shade(0.1, 0.8, 0.66, 0.24, 0.17, strength=60)
    stage.light("SPOT", (0.1, 0.8, 0.7), "#FFD3A0", 210, (0.0, -0.05, 0), 0.07, 150, 0.8)
    stage.light("AREA", (2.6, 1.8, 1.6), "#6FA0E0", 70, (0, 0, 0), 1.6, visible=False)
    stage.light("AREA", (-2.8, -1.0, 1.4), "#E0835A", 28, (0, 0, 0), 1.2, visible=False)


def clutter():
    desk.paper(1.02, -0.78, 0.001, 18, 3)
    desk.paper(1.1, -0.98, 0.002, -8, 4)
    desk.pile(1.2, -0.35, 0, 4, 12, 5)
    desk.mate(0.86, -0.42, 0, 150)
    desk.pen(0.98, -0.86, 0.004, 62)
    desk.paper(-1.08, -0.7, 0.001, -24, 9)
    desk.pile(-1.22, 0.1, 0, 5, -10, 8)
    desk.pen(-1.0, -0.62, 0.004, 20, "#7A1F1B")


WIDE = lambda: stage.camera((0.16, -1.02, 0.72), (0.02, 0.32, 0.1), 32, 1.25, 4.0, (-0.14, 0.0))  # noqa: E731
TALL = lambda: stage.camera((0.14, -1.15, 0.9), (0.06, 0.32, 0.12), 34, 1.45, 4.0)  # noqa: E731
