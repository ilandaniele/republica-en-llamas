"""The common grid of the cards, and what every new picture is made with: crops, light, things in front."""

from pathlib import Path

import numpy as np
from PIL import Image, ImageDraw

ROOT = Path(__file__).resolve().parents[2]
ILLUSTRATIONS = ROOT / "apps/web/public/illustrations"
WIDTH, HEIGHT, ZOOM = 480, 270, 4
INK = (18, 14, 28)


def scene(name, box=(0, 0, 1, 1), flip=False):
    """A crop of an existing scene, given in fractions of its size, on the common grid."""
    picture = Image.open(ILLUSTRATIONS / f"{name}.webp").convert("RGB")
    w, h = picture.size
    left, top, right, bottom = box
    crop = picture.crop((int(left * w), int(top * h), int(right * w), int(bottom * h)))
    small = crop.resize((WIDTH, HEIGHT), Image.BOX)
    return small.transpose(Image.FLIP_LEFT_RIGHT) if flip else small


def tint(picture, colour, strength, light=1.0):
    """Another hour of the day: everything leans towards one colour."""
    pixels = np.asarray(picture).astype(float)
    grey = pixels.mean(axis=2, keepdims=True) / 255
    mixed = pixels * (1 - strength) + grey * np.array(colour) * strength * 1.5
    return Image.fromarray(np.clip(mixed * light, 0, 255).astype(np.uint8))


def glow(picture, centre, radius, colour, strength):
    """A lamp, a fire or a siren, with a dithered edge."""
    pixels = np.asarray(picture).astype(float)
    rows, columns = np.mgrid[0:HEIGHT, 0:WIDTH]
    distance = np.hypot(columns - centre[0], (rows - centre[1]) * 1.15) / radius
    dither = ((columns + rows) % 2) * 0.5 / 7
    rings = np.round((np.clip(1 - distance, 0, 1) ** 1.6 + dither) * 7) / 7
    rings[distance > 1] = 0
    lit = pixels + rings[..., None] * np.array(colour) * strength
    return Image.fromarray(np.clip(lit, 0, 255).astype(np.uint8))


def bars(picture, spacing=46, width=9, first=14, rails=(24, 226)):
    """The front of a cell, lit from the left."""
    draw = ImageDraw.Draw(picture)
    for top in rails:
        draw.rectangle((0, top - 1, WIDTH, top + 10), fill=INK)
        draw.rectangle((0, top, WIDTH, top + 8), fill=(58, 64, 84))
        draw.rectangle((0, top, WIDTH, top + 2), fill=(112, 122, 148))
    for left in range(first, WIDTH, spacing):
        draw.rectangle((left - 1, 0, left + width, HEIGHT), fill=INK)
        draw.rectangle((left, 0, left + width - 1, HEIGHT), fill=(52, 58, 78))
        draw.rectangle((left + 1, 0, left + 3, HEIGHT), fill=(126, 137, 163))
        draw.rectangle((left + 1, 0, left + 1, HEIGHT), fill=(172, 182, 204))
    return picture


def bricks(draw, box, colour, seed):
    """A wall of uneven bricks."""
    rng = np.random.default_rng(seed)
    left, top, right, bottom = box
    draw.rectangle(box, fill=tuple(int(c * 0.55) for c in colour))
    for row, y in enumerate(range(top, bottom, 12)):
        for x in range(left - (row % 2) * 13, right, 26):
            shade = rng.uniform(0.82, 1.1)
            tone = tuple(int(min(255, c * shade)) for c in colour)
            edge = tuple(int(min(255, c * shade * 1.22)) for c in colour)
            a, b = max(left, x + 1), min(right, x + 24)
            if b <= a:
                continue
            draw.rectangle((a, y + 1, b, min(bottom, y + 10)), fill=tone)
            draw.line((a, y + 1, b, y + 1), fill=edge)


def sprite(picture, name, left, feet, height, flip=False, recolour=None):
    """Somebody or something cut out of the game, standing with its feet at a height of the picture."""
    figure = Image.open(ILLUSTRATIONS / f"{name}.webp").convert("RGBA")
    figure = figure.resize((max(1, round(figure.width * height / figure.height)), height), Image.BOX)
    if flip:
        figure = figure.transpose(Image.FLIP_LEFT_RIGHT)
    if recolour:
        figure = recolour(figure)
    solid = figure.getchannel("A").point(lambda alpha: 255 if alpha > 110 else 0)
    picture.paste(figure.convert("RGB"), (left, feet - height), solid)
    return picture


def flag_of(top, middle):
    """Dyes the sky blue and the white of a flag."""

    def dye(figure):
        pixels = np.asarray(figure).astype(float)
        red, blue = pixels[..., 0], pixels[..., 2]
        light = pixels[..., :3].max(axis=2, keepdims=True) / 255
        pixels[..., :3] = np.where((blue - red > 40)[..., None], light * np.array(top), light * np.array(middle))
        return Image.fromarray(pixels.astype(np.uint8), "RGBA")

    return dye


def hooded(figure):
    """Somebody whose clothes and face are lost in the dark."""
    pixels = np.asarray(figure).astype(float)
    light = pixels[..., :3].mean(axis=2, keepdims=True) / 255
    pixels[..., :3] = light * np.array((128, 130, 158)) + 14
    return Image.fromarray(pixels.astype(np.uint8), "RGBA")


def falling(picture, colour, count, seed, slant=0):
    """Snow, ash or rain in the air."""
    rng = np.random.default_rng(seed)
    draw = ImageDraw.Draw(picture)
    for x, y, size in zip(rng.integers(0, WIDTH, count), rng.integers(0, HEIGHT, count), rng.integers(0, 3, count)):
        draw.rectangle((x, y, x + size, y + size + slant), fill=colour)
    return picture
