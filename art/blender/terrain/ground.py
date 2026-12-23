"""Colours of the ground: the satellite's, graded for the game, with fields, woods, river banks and snow."""
import numpy as np

from .raster import blur, fractal, smoothstep

ROCK = np.array([0.47, 0.40, 0.33])
SNOW = np.array([0.93, 0.95, 0.98])
LAKE = np.array([0.13, 0.30, 0.38])
#: Water too green from above to tell from marsh: centre and reach in degrees. Mar Chiquita.
SALT_LAKES = ((-62.62, -30.62, 0.52, 0.30),)
BANK = np.array([0.22, 0.36, 0.17])
BEACH = np.array([0.80, 0.72, 0.54])
#: The farmed plains of the Rio de la Plata: centre and reach in degrees.
PLAINS = {"lon": -60.9, "lat": -34.6, "east": 5.4, "south": 4.4}
CROPS = np.array([
    [1.22, 1.12, 0.84], [0.86, 0.98, 0.80], [1.12, 0.98, 0.88], [0.94, 1.03, 0.88], [1.04, 1.02, 0.98], [0.78, 0.88, 0.74],
])


def luminance(colour):
    return colour @ np.array([0.30, 0.59, 0.11])


def graded(colour):
    """Blue Marble is dark and brown: open its shadows, warm it and let the greens live."""
    lifted = np.clip(colour, 0, 1) ** 0.62 * 1.04
    grey = luminance(lifted)[..., None]
    vivid = grey + (lifted - grey) * 1.3
    green = np.clip((vivid[..., 1] - vivid[..., 0]) * 5 + 0.35, 0, 1)[..., None]
    return np.clip(vivid * (1 + green * (np.array([0.90, 1.02, 0.86]) - 1)), 0, 1)


def is_lake(colour, relief):
    """Still water: darker than any soil, never red, and flat."""
    dark = smoothstep(0.16, 0.10, luminance(colour)) * smoothstep(0.02, 0.05, colour[..., 1] - colour[..., 0])
    return dark * smoothstep(0.10, 0.04, relief)


def salt_lakes(window, lon, lat):
    ragged = fractal(window, 51, 5, 4) * 0.35
    return np.maximum.reduce([
        smoothstep(1.08, 0.94, np.hypot((lon - x) / east, (lat - y) / north) + ragged) for x, y, east, north in SALT_LAKES
    ])


def filled(colour, known, reach):
    """Known colours running on over the unknown: the sea takes the tone of its coast."""
    out, trust = colour * known[..., None], known
    result = colour * known[..., None]
    left = 1 - known
    for sigma in (1.5, 5, reach):
        weight = blur(trust, sigma)
        spread = blur(out, sigma) / np.maximum(weight, 1e-4)[..., None]
        near = smoothstep(0.002, 0.05, weight) * left
        result = result + spread * near[..., None]
        left = left - near
    return result + left[..., None] * 0.45


def hashed(a, b, seed):
    value = np.sin(a * 127.1 + b * 311.7 + seed * 74.7) * 43758.5453
    return value - np.floor(value)


def fields(window, lon, lat, relief):
    """Patchwork of the pampas: rows of plots of uneven width, each with its crop. Returns colour and strength."""
    ys, xs = np.meshgrid(window.ys, window.xs, indexing="ij")
    warp = fractal(window, 21, 30, 4) * 2.2
    turn = 0.21
    x = (xs * np.cos(turn) + ys * np.sin(turn) + warp) / 3.4
    y = (ys * np.cos(turn) - xs * np.sin(turn) + warp) / 2.2
    row = np.floor(y)
    x = x * (0.7 + 0.7 * hashed(row, 0, 1)) + hashed(row, 0, 2) * 7
    column = np.floor(x)
    split = hashed(column, row, 3)
    half = np.where(split > 0.45, np.floor((y - row) * 2), 0) + np.where(split > 0.75, 2 * np.floor((x - column) * 2), 0)
    crop = CROPS[(hashed(column, row + half * 0.37, 4) * len(CROPS)).astype(int)]
    tone = 0.9 + 0.2 * hashed(column, row + half * 0.61, 5)
    edge = np.minimum.reduce([(x - column) * 3.1, (1 - x + column) * 3.1, (y - row) * 2.2, (1 - y + row) * 2.2])
    tint = crop * tone[..., None] * (0.80 + 0.20 * smoothstep(0.02, 0.14, edge))[..., None]
    east = (lon - PLAINS["lon"]) / PLAINS["east"]
    south = (lat - PLAINS["lat"]) / PLAINS["south"]
    away = np.hypot(east, south) + fractal(window, 22, 30, 4) * 0.35
    # Farms come in clusters between natural pasture, not as one quilt.
    sown = smoothstep(-0.15, 0.35, fractal(window, 23, 9, 3) + 0.5 * hashed(column, row, 6) - 0.25)
    return tint, smoothstep(1.25, 0.75, away) * smoothstep(0.35, 0.10, relief) * (0.18 + 0.82 * sown)


def paint(window, colour, height, relief, slope, land, lon, lat, river):
    """The ground's colour, and what covers it: rock, woods and farmland, each 0 to 1."""
    lake = np.maximum(is_lake(colour, relief), salt_lakes(window, lon, lat)) * land
    snowy = smoothstep(0.50, 0.72, colour.min(axis=-1))
    soil = graded(colour)
    # The coast of the photo and the game's are not the same line: land colours run past both.
    known = land * smoothstep(0.07, 0.13, luminance(colour)) * (1 - lake)
    soil = filled(soil, np.clip(known, 0, 1), 14)
    mottle = fractal(window, 11, 16, 7)
    soil = soil * (1 + 0.13 * mottle[..., None])
    tint, farmed = fields(window, lon, lat, relief)
    soil = soil * (1 + (tint - 1) * farmed[..., None] * 0.62)
    leafy = np.clip((soil[..., 1] - soil[..., 0]) * 9, 0, 1)
    woods = leafy * smoothstep(0.42, 0.27, luminance(soil)) * (1 - farmed)
    canopy = fractal(window, 31, 1.6, 4)
    soil = soil * (1 + (0.34 * canopy * woods)[..., None])
    bank = smoothstep(1.7, 0.3, river + mottle * 0.9) * 0.55 * smoothstep(1800, 700, height)
    soil = soil * (1 - bank[..., None]) + BANK * bank[..., None]
    rock = np.clip(smoothstep(0.16, 0.62, slope) * smoothstep(250, 1300, height), 0, 1)
    stone = ROCK * (0.86 + 0.34 * fractal(window, 41, 6, 6)[..., None]) * 0.6 + soil * 0.55
    soil = soil * (1 - rock[..., None] * 0.7) + stone * rock[..., None] * 0.7
    # Deep snow keeps the crests; its ragged lower edge follows the slope like real melt.
    line = np.interp(lat, [-56, -50, -40, -33, -27, -18, 0], [700, 1100, 1900, 3500, 5000, 5300, 4900])
    cold = smoothstep(-350, 500, height - line + mottle * 420 - slope * 260)
    snow = np.clip(np.maximum(cold, snowy * smoothstep(-1300, -100, height - line)), 0, 1)
    soil = soil * (1 - snow[..., None]) + SNOW * snow[..., None]
    soil = soil * (1 - lake[..., None]) + LAKE * lake[..., None]
    return np.clip(soil, 0, 1), np.stack([rock * (1 - snow), woods * (1 - rock), farmed], axis=-1)
