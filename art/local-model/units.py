"""Draws the units of the map with FLUX.2 klein 4B on this computer: a metal token and a photograph of each.

Run: python art/local-model/units.py <folder for the raw pictures> [--publish] [--seed N] [name ...]
A name is a kind and a unit, as in token-armor or photo-police. A raw picture that exists is not drawn again.
With --publish it also writes apps/web/public/units/<name>.webp.
"""

import argparse
import zlib
from pathlib import Path

import numpy as np
from PIL import Image, ImageFilter
from generate import HERE, ROOT, draw

UNITS = ROOT / "apps/web/public/units"
SIZE = (768, 768)
TOKEN_PIXELS = 144
PHOTO_PIXELS = 256
PROMPTS = {
    "token": (
        "Product photograph of a single vintage die-cast board game playing piece made of solid polished pewter: {}. "
        "The whole piece is one chunky miniature of shiny silver metal with worn edges, soft rounded detail and dark "
        "patina in the recesses, everything the same bare metal, no paint. The whole piece in view, centered, filling "
        "the frame, soft studio light, on a plain flat saturated green chroma key background. No text, no logos."
    ),
    "photo": (
        "Realistic documentary photograph, natural colours, sharp focus, telephoto lens: {}. "
        "One clear subject filling a square frame. No text, no letters, no logos, no watermark."
    ),
}


def scenes(kind):
    lines = (HERE / f"units-{kind}s.txt").read_text(encoding="utf8").splitlines()
    return {f"{kind}-{name}": PROMPTS[kind].format(text) for name, text in (line.split(" | ", 1) for line in lines)}


def outside(is_green):
    """The green that touches the border: what shines green inside the metal is a reflection."""
    reached = np.zeros_like(is_green)
    reached[[0, -1], :] = is_green[[0, -1], :]
    reached[:, [0, -1]] |= is_green[:, [0, -1]]
    while True:
        grown = reached.copy()
        grown[1:] |= reached[:-1]
        grown[:-1] |= reached[1:]
        grown[:, 1:] |= reached[:, :-1]
        grown[:, :-1] |= reached[:, 1:]
        grown &= is_green
        if (grown == reached).all():
            return reached
        reached = grown


def cut_out(picture):
    """The bare metal over nothing: grey as pewter is, and cropped to a square around it."""
    colours = np.asarray(picture.convert("RGB")).astype(float)
    red, green, blue = colours[..., 0], colours[..., 1], colours[..., 2]
    purity = (green - np.maximum(red, blue)) / np.maximum(green, 1)
    corner = purity[:12, :12].mean()
    background = outside((purity > corner * 0.74) & (green > 60))
    alpha = Image.fromarray(np.uint8(~background * 255)).filter(ImageFilter.MinFilter(3)).filter(
        ImageFilter.GaussianBlur(1)
    )
    light = np.minimum(green, np.maximum(red, blue)) * 0.6 + (red + blue) * 0.2
    light = np.clip((light - 12) * 1.12, 0, 255)
    metal = np.stack([light, light * 0.985, light * 0.95], axis=-1)
    token = Image.fromarray(np.uint8(metal)).convert("RGBA")
    token.putalpha(alpha)
    left, top, right, bottom = alpha.point(lambda value: 255 if value > 40 else 0).getbbox()
    side = round(max(right - left, bottom - top) * 1.04)
    square = Image.new("RGBA", (side, side))
    square.paste(token.crop((left, top, right, bottom)), ((side - right + left) // 2, side - (bottom - top)))
    return square


def publish(name, raw):
    UNITS.mkdir(exist_ok=True)
    picture = Image.open(raw)
    if name.startswith("token"):
        ready = cut_out(picture).resize((TOKEN_PIXELS, TOKEN_PIXELS), Image.Resampling.LANCZOS)
    else:
        ready = picture.resize((PHOTO_PIXELS, PHOTO_PIXELS), Image.Resampling.LANCZOS)
    ready.save(UNITS / f"{name}.webp", quality=82, method=6)


def main():
    parser = argparse.ArgumentParser()
    parser.add_argument("folder", type=Path)
    parser.add_argument("names", nargs="*")
    parser.add_argument("--publish", action="store_true")
    parser.add_argument("--seed", type=int, default=0)
    args = parser.parse_args()
    args.folder.mkdir(parents=True, exist_ok=True)
    prompts = {**scenes("token"), **scenes("photo")}
    chosen = {name: args.folder / f"{name}.png" for name in prompts if not args.names or name in args.names}
    jobs = [
        (prompts[name], SIZE, zlib.crc32(name.encode()) + args.seed, raw)
        for name, raw in chosen.items()
        if not raw.exists()
    ]
    if jobs:
        draw(jobs)
    if args.publish:
        for name, raw in chosen.items():
            publish(name, raw)


if __name__ == "__main__":
    main()
