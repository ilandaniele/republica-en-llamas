"""The game's terrain raster (export_terrain.ts) and the resampling every step shares."""
import numpy as np

RECORD = np.dtype([
    ("height", "<f4"), ("land", "u1"), ("humidity", "u1"), ("river", "<u2"), ("lon", "<f4"), ("lat", "<f4"),
])
MAP_UNITS_PER_CELL = 2.0


class Raster:
    """Grids of the whole continent, one value per cell of two map units."""

    def __init__(self, path):
        raw = open(path, "rb").read()
        self.cols, self.rows = (int(n) for n in np.frombuffer(raw[:8], dtype="<u4"))
        cells = np.frombuffer(raw[8:], dtype=RECORD).reshape(self.rows, self.cols)
        self.height = cells["height"].astype(np.float64)
        self.land = (cells["land"] > 0).astype(np.float64)
        self.argentina = (cells["land"] == 1).astype(np.float64)
        self.humidity = cells["humidity"] / 255.0
        self.river = cells["river"] / 64.0
        self.lon = cells["lon"].astype(np.float64)
        self.lat = cells["lat"].astype(np.float64)


class Window:
    """A crop of the raster (first column, first row, end column, end row) seen `scale` times finer."""

    def __init__(self, crop, scale):
        self.crop, self.scale = crop, scale
        left, top, right, bottom = crop
        self.ys = top + (np.arange((bottom - top) * scale) + 0.5) / scale - 0.5
        self.xs = left + (np.arange((right - left) * scale) + 0.5) / scale - 0.5
        self.shape = (len(self.ys), len(self.xs))

    def of(self, grid):
        """A raster grid at this window's resolution."""
        return sample(grid, self.ys, self.xs)


def sample(grid, ys, xs):
    """Bilinear samples of a grid at every crossing of fractional rows and columns."""
    rows, cols = grid.shape[:2]
    ys, xs = np.clip(ys, 0, rows - 1), np.clip(xs, 0, cols - 1)
    y0, x0 = np.floor(ys).astype(int), np.floor(xs).astype(int)
    y1, x1 = np.minimum(y0 + 1, rows - 1), np.minimum(x0 + 1, cols - 1)
    fy, fx = (ys - y0)[:, None], (xs - x0)[None, :]
    if grid.ndim == 3:
        fy, fx = fy[..., None], fx[..., None]
    top = grid[y0][:, x0] * (1 - fx) + grid[y0][:, x1] * fx
    bottom = grid[y1][:, x0] * (1 - fx) + grid[y1][:, x1] * fx
    return top * (1 - fy) + bottom * fy


def smoothstep(edge0, edge1, x):
    t = np.clip((x - edge0) / (edge1 - edge0), 0, 1)
    return t * t * (3 - 2 * t)


def blur(grid, sigma):
    """Separable Gaussian blur, by running sums so wide ones stay quick."""
    width = max(1, int(round(np.sqrt(12 * sigma * sigma / 3 + 1))) | 1)
    if width < 3:
        return grid
    out = grid
    for _ in range(3):
        for axis in (0, 1):
            out = box_blur(out, width, axis)
    return out


def box_blur(grid, width, axis):
    half = width // 2
    pad = [(half + 1, half) if a == axis else (0, 0) for a in range(grid.ndim)]
    sums = np.cumsum(np.pad(grid, pad, mode="edge"), axis=axis)
    upper = np.take(sums, range(width, sums.shape[axis]), axis=axis)
    lower = np.take(sums, range(0, sums.shape[axis] - width), axis=axis)
    return (upper - lower) / width


def fractal(window, seed, cells_per_noise=64, octaves=8, gain=0.5):
    """Value-noise fBm fixed to the raster (about -1 to 1), the same through every window."""
    rng = np.random.default_rng(seed)
    out, total = 0, 0
    size = 4096
    for octave in range(octaves):
        step = cells_per_noise / 2 ** octave
        grid = rng.standard_normal((257, 257))
        ys, xs = (window.ys + size) / step % 256, (window.xs + size) / step % 256
        grid[256], grid[:, 256] = grid[0], grid[:, 0]
        out = out + sample(grid, ys, xs) * gain ** octave
        total += gain ** (2 * octave)
    return out / np.sqrt(total) * 0.6
