"""Shared pixel-art helpers: palette quantization and blend-free downsampling.

Colours are quantized at full resolution first, then each grid cell takes its most
frequent colour (mode). No step averages neighbouring pixels, so the output never
contains blended in-between colours or blurry edges.
"""

from PIL import Image, ImageFilter, ImageOps

OUTLINE = "#14101E"

# Master palette from art/STYLE-GUIDE.md.
MASTER_PALETTE = [
    "#1A1A2E", "#14101E", "#2E2A4A", "#74ACDF", "#B8D8F2", "#F4F1E8", "#F6B40E",
    "#E3A1A0", "#B06A72", "#23395B", "#C62828", "#F57C00", "#4C8C4A", "#C9A24A",
    "#F2C9A0", "#D99E78", "#A8694A", "#6E3F2C", "#2B1D16", "#5A3A22", "#9A9A9A",
    "#E0C27A", "#8C8C9A", "#5C5C6E", "#6A6470", "#3C3844",
]
SHADOW_FACTOR = 0.68


def hex_to_rgb(value: str) -> tuple[int, int, int]:
    value = value.lstrip("#")
    return tuple(int(value[i : i + 2], 16) for i in (0, 2, 4))


def scene_palette() -> list[tuple[int, int, int]]:
    """Master palette plus one shadow shade per hue (52 colours, within the guide's 64 cap)."""
    base = [hex_to_rgb(color) for color in MASTER_PALETTE]
    shadows = [tuple(round(channel * SHADOW_FACTOR) for channel in color) for color in base]
    return list(dict.fromkeys(base + shadows))


def palette_image(colors: list[tuple[int, int, int]]) -> Image.Image:
    flat = [channel for color in colors for channel in color]
    flat += flat[:3] * (256 - len(colors))
    image = Image.new("P", (1, 1))
    image.putpalette(flat)
    return image


def quantize(image: Image.Image, colors: int | list[tuple[int, int, int]]) -> Image.Image:
    """Quantize without dithering to an adaptive palette size or a fixed colour list."""
    rgb = image.convert("RGB")
    if isinstance(colors, int):
        return rgb.quantize(colors=colors, method=Image.Quantize.MEDIANCUT, dither=Image.Dither.NONE)
    return rgb.quantize(palette=palette_image(colors), dither=Image.Dither.NONE)


def mode_downsample(image: Image.Image, grid: tuple[int, int]) -> Image.Image:
    """Shrink a P or L image to `grid` by taking the most frequent value around each cell centre."""
    cell = max(image.width / grid[0], image.height / grid[1])
    size = int(cell) // 2 * 2 + 1
    if size >= 3:
        image = image.filter(ImageFilter.ModeFilter(size))
    return image.resize(grid, Image.Resampling.NEAREST)


def pixelate_scene(image: Image.Image, grid: tuple[int, int], colors) -> Image.Image:
    """Crop to the grid's aspect ratio, quantize, and return the logical-grid RGB image."""
    fitted = ImageOps.fit(image.convert("RGB"), _aspect_size(image.size, grid), Image.Resampling.NEAREST)
    return mode_downsample(quantize(fitted, colors), grid).convert("RGB")


def pixelate_sprite(image: Image.Image, alpha: Image.Image, grid: tuple[int, int], colors) -> Image.Image:
    """Return an RGBA logical-grid sprite with hard alpha; transparent areas become outline colour first."""
    hard_alpha = alpha.point(lambda value: 255 if value >= 128 else 0)
    backed = Image.composite(image.convert("RGB"), Image.new("RGB", image.size, OUTLINE), hard_alpha)
    color = mode_downsample(quantize(backed, colors), grid).convert("RGB")
    color.putalpha(mode_downsample(hard_alpha, grid))
    return color


def add_outline(sprite: Image.Image, color: str = OUTLINE) -> Image.Image:
    """Draw a 1-px outline just outside the opaque pixels of an RGBA sprite."""
    grown = sprite.getchannel("A").filter(ImageFilter.MaxFilter(3))
    out = Image.new("RGBA", sprite.size, (0, 0, 0, 0))
    out.paste(Image.new("RGBA", sprite.size, color), mask=grown)
    out.alpha_composite(sprite)
    return out


def upscale(image: Image.Image, size: tuple[int, int]) -> Image.Image:
    return image.resize(size, Image.Resampling.NEAREST)


def _aspect_size(size: tuple[int, int], grid: tuple[int, int]) -> tuple[int, int]:
    width, height = size
    if width * grid[1] > height * grid[0]:
        return round(height * grid[0] / grid[1]), height
    return width, round(width * grid[1] / grid[0])
