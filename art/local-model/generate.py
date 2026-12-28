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

from PIL import Image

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


class Kind:
    """A list of pictures that share a size: the drawing, the pixel grid and how much each pixel grows."""

    def __init__(self, scenes, size, grid, zoom, colors, frame):
        lines = (HERE / scenes).read_text(encoding="utf8").splitlines()
        self.scenes = dict(line.split(" | ", 1) for line in lines if line)
        self.size, self.grid, self.zoom, self.colors, self.frame = size, grid, zoom, colors, frame

    def prompt(self, name):
        return STYLE + self.frame.format(self.scenes[name]) + RULES


KINDS = [
    Kind("scenes-cards.txt", (1456, 816), (480, 270), 4, 64, "Wide scene with one clear focal point: {}"),
    Kind(
        "scenes-people.txt",
        (1008, 1200),
        (100, 120),
        4,
        32,
        "Character portrait, gentle caricature of an invented person, bust facing the viewer, the head fills "
        "60 percent of the frame, plain dark navy background: {}.",
    ),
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
    small = pixelate_scene(Image.open(raw), kind.grid, kind.colors)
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
