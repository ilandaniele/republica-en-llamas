"""Draws the game's cards with FLUX.2 klein 4B (Apache 2.0) on this computer, at their own pixel size.

Run: python art/local-model/generate.py <folder for the raw pictures> [--publish] [name ...]
Without names it draws every scene of the two lists. A raw picture that exists is not drawn again.
With --publish it also writes apps/web/public/illustrations/<name>.webp.
"""

import argparse
import gc
import sys
import zlib
from pathlib import Path

import numpy as np
from PIL import Image, ImageDraw, ImageFilter, ImageOps

HERE = Path(__file__).resolve().parent
ROOT = HERE.parents[1]
sys.path.insert(0, str(ROOT / "scripts"))
from pixel_core import pixelate_scene  # noqa: E402

ILLUSTRATIONS = ROOT / "apps/web/public/illustrations"
MODEL = "black-forest-labs/FLUX.2-klein-4B"
STYLE = (
    "16-bit SNES era pixel art, crisp square pixels, dark pixel outlines, flat cel shading with three tones, "
    "limited rich palette, detailed adventure game illustration of a satirical Argentine political game. "
)
RULES = " Every sign, paper and screen is blank. No text, no letters, no numbers, no logos, no watermark, no border."
SCENE = STYLE + "Wide scene with one clear focal point: {}" + RULES
# The look of the presidents, so every character of the game seems drawn by the same hand.
PORTRAIT = (
    "Detailed 16-bit pixel art portrait with realistic human proportions, like a digitized photograph in a 1990s "
    "adventure game, lifelike adult face with wrinkles, cheekbones and shaded skin in many tones, fine strands of "
    "hair, soft side light, muted natural colours. Head and shoulders facing the viewer, the shoulders are cut by "
    "the edges of the frame, small space above the head, plain dark navy background. An invented Argentine person: "
    "{}. No text, no letters, no logos."
)
PORTRAIT_BACKGROUND = (24, 26, 48)
BACKGROUND_TOLERANCE = 24
WARMTH = (1, 0.97, 0.9)
UNUSED_COLOUR = (255, 0, 255)


def pixelate_portrait(picture, grid, colors):
    """Keeps the wrinkles and the strands of hair, and stands the person before the navy of the presidents."""
    small = ImageOps.fit(picture.convert("RGB"), grid, Image.Resampling.LANCZOS)
    sharp = small.filter(ImageFilter.UnsharpMask(radius=1, percent=80, threshold=0))
    warm = Image.merge("RGB", [band.point(lambda value, by=by: value * by) for band, by in zip(sharp.split(), WARMTH)])
    for corner in ((0, 0), (grid[0] - 1, 0)):
        ImageDraw.floodfill(warm, corner, UNUSED_COLOUR, thresh=BACKGROUND_TOLERANCE)
    pixels = np.array(warm)
    pixels[(pixels == UNUSED_COLOUR).all(axis=-1)] = PORTRAIT_BACKGROUND
    return Image.fromarray(pixels).quantize(colors=colors, kmeans=4, dither=Image.Dither.NONE).convert("RGB")


class Kind:
    """A list of pictures that share a look: the prompt, the size, the pixel grid and how much each pixel grows."""

    def __init__(self, scenes, size, grid, zoom, colors, frame, pixelate):
        lines = (HERE / scenes).read_text(encoding="utf8").splitlines()
        self.scenes = dict(line.split(" | ", 1) for line in lines if line)
        self.size, self.grid, self.zoom, self.colors = size, grid, zoom, colors
        self.frame, self.pixelate = frame, pixelate

    def prompt(self, name):
        return self.frame.format(self.scenes[name])


KINDS = [
    Kind("scenes-cards.txt", (1456, 816), (480, 270), 4, 64, SCENE, pixelate_scene),
    Kind("scenes-people.txt", (1008, 1200), (100, 120), 4, 32, PORTRAIT, pixelate_portrait),
]


def read_prompts(prompts):
    """What the model understands of each prompt. Its reader leaves the memory before the painter comes in."""
    import torch
    from diffusers import Flux2KleinPipeline

    reader = Flux2KleinPipeline.from_pretrained(MODEL, transformer=None, vae=None, torch_dtype=torch.bfloat16)
    reader.text_encoder.to("cuda")
    with torch.no_grad():
        understood = [reader.encode_prompt(prompt, device="cuda")[0].cpu() for prompt in prompts]
    del reader
    gc.collect()
    torch.cuda.empty_cache()
    return understood


def draw(jobs):
    """Draws every (prompt, size, seed, file)."""
    import torch
    from diffusers import Flux2KleinPipeline

    understood = read_prompts([prompt for prompt, *_ in jobs])
    painter = Flux2KleinPipeline.from_pretrained(
        MODEL, text_encoder=None, tokenizer=None, torch_dtype=torch.bfloat16
    )
    # Half the memory, so it also fits beside another program that uses the graphics card.
    painter.transformer.enable_layerwise_casting(torch.float8_e4m3fn, torch.bfloat16)
    painter.vae.enable_tiling()
    painter.to("cuda")
    painter.set_progress_bar_config(disable=True)
    for embeds, (_, (width, height), seed, file) in zip(understood, jobs):
        picture = painter(
            prompt_embeds=embeds.to("cuda"),
            width=width,
            height=height,
            guidance_scale=1.0,
            num_inference_steps=4,
            generator=torch.Generator(device="cuda").manual_seed(seed),
        ).images[0]
        picture.save(file)
        print(file.stem, flush=True)
        torch.cuda.empty_cache()


def publish(raw, kind, name):
    small = kind.pixelate(Image.open(raw), kind.grid, kind.colors)
    size = (kind.grid[0] * kind.zoom, kind.grid[1] * kind.zoom)
    small.resize(size, Image.Resampling.NEAREST).save(ILLUSTRATIONS / f"{name}.webp", lossless=True, method=6)


def main():
    parser = argparse.ArgumentParser()
    parser.add_argument("folder", type=Path)
    parser.add_argument("names", nargs="*")
    parser.add_argument("--publish", action="store_true")
    parser.add_argument("--seed", type=int, default=0)
    args = parser.parse_args()
    args.folder.mkdir(parents=True, exist_ok=True)
    chosen = [
        (kind, name, args.folder / f"{name}.png")
        for kind in KINDS
        for name in kind.scenes
        if not args.names or name in args.names
    ]
    jobs = [
        (kind.prompt(name), kind.size, zlib.crc32(name.encode()) + args.seed, raw)
        for kind, name, raw in chosen
        if not raw.exists()
    ]
    if jobs:
        draw(jobs)
    if args.publish:
        for kind, name, raw in chosen:
            publish(raw, kind, name)


if __name__ == "__main__":
    main()
