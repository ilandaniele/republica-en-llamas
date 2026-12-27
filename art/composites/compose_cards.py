"""Builds new cards out of the game's own pixel-art scenes: a crop, another light and new things in front.

Run: python art/composites/compose_cards.py [folder for previews]
Writes apps/web/public/illustrations/<name>.webp and lists each one in image-manifest.json.
With a folder it only writes the pictures there.
"""

import json
import sys
from pathlib import Path

import numpy as np
from PIL import Image, ImageDraw

ROOT = Path(__file__).resolve().parents[2]
ILLUSTRATIONS = ROOT / "apps/web/public/illustrations"
MANIFEST = ROOT / "apps/web/src/assets/image-manifest.json"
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


def cell_inside():
    """A cell by night: the moon through a small window, a bunk and the light of the corridor."""
    picture = Image.new("RGB", (WIDTH, HEIGHT))
    draw = ImageDraw.Draw(picture)
    bricks(draw, (0, 0, WIDTH, 196), (74, 80, 108), 3)
    draw.rectangle((0, 196, WIDTH, HEIGHT), fill=(38, 40, 58))
    for x in range(-60, WIDTH, 60):
        draw.line((x + 40, 196, x, HEIGHT), fill=(26, 27, 42), width=2)
    draw.line((0, 226, WIDTH, 226), fill=(26, 27, 42), width=2)
    draw.rectangle((186, 26, 296, 104), fill=INK)
    draw.rectangle((192, 32, 290, 98), fill=(24, 38, 84))
    draw.rectangle((192, 74, 290, 98), fill=(38, 58, 112))
    draw.ellipse((244, 40, 270, 66), fill=(250, 244, 206))
    draw.ellipse((250, 45, 257, 52), fill=(222, 212, 170))
    for x, y in ((202, 42), (214, 60), (226, 46), (280, 72), (208, 84)):
        draw.point((x, y), fill=(230, 236, 255))
        draw.point((x + 1, y), fill=(230, 236, 255))
    for x in range(208, 290, 20):
        draw.rectangle((x, 32, x + 5, 98), fill=INK)
        draw.line((x + 1, 32, x + 1, 98), fill=(120, 132, 164))
    draw.rectangle((184, 104, 298, 110), fill=(104, 112, 142))
    for top in (112, 176):
        draw.rectangle((14, top, 172, top + 8), fill=INK)
        draw.rectangle((16, top + 1, 170, top + 6), fill=(92, 100, 128))
        draw.rectangle((18, top - 13, 168, top), fill=(126, 116, 104))
        draw.rectangle((18, top - 13, 168, top - 10), fill=(160, 150, 132))
        draw.rectangle((22, top - 21, 54, top - 9), fill=(206, 204, 196))
    for x in (16, 164):
        draw.rectangle((x, 84, x + 6, 226), fill=(70, 77, 104))
        draw.line((x + 1, 84, x + 1, 226), fill=(134, 144, 174))
    draw.polygon(((70, 165), (150, 165), (158, 214), (118, 206), (92, 216), (66, 204)), fill=INK)
    draw.polygon(((72, 166), (148, 166), (154, 210), (118, 202), (92, 212), (70, 201)), fill=(150, 66, 58))
    for x in (84, 100, 116, 132):
        draw.line((x, 167, x + 1, 202), fill=(112, 46, 46), width=2)
    for x, y in ((330, 130), (338, 130), (346, 130), (354, 130), (330, 150), (338, 150)):
        draw.line((x, y, x, y + 13), fill=(176, 184, 206))
    draw.line((326, 141, 358, 134), fill=(176, 184, 206))
    beam = Image.new("L", (WIDTH, HEIGHT), 0)
    ImageDraw.Draw(beam).polygon(((192, 98), (290, 98), (390, HEIGHT), (230, HEIGHT)), fill=46)
    picture.paste(Image.new("RGB", (WIDTH, HEIGHT), (190, 212, 255)), (0, 0), beam)
    return picture


def cell():
    return bars(cell_inside(), spacing=78, first=30)


def dug_wall():
    """The same cell with a hole behind the loose bricks, and a candle to dig by."""
    picture = cell_inside()
    draw = ImageDraw.Draw(picture)
    hole = ((366, 196), (364, 168), (378, 150), (392, 136), (418, 134), (440, 148), (450, 170), (448, 196))
    draw.polygon(hole, fill=INK)
    draw.line((*hole, hole[0]), fill=(36, 38, 58), width=3)
    draw.polygon(((380, 194), (380, 170), (396, 152), (416, 150), (432, 164), (434, 194)), fill=(8, 8, 16))
    for x, y in ((338, 206), (352, 218), (372, 208), (398, 214), (424, 206), (444, 216), (384, 226)):
        draw.rectangle((x, y, x + 22, y + 10), fill=INK)
        draw.rectangle((x + 1, y + 1, x + 21, y + 9), fill=(84, 90, 118))
        draw.line((x + 1, y + 1, x + 21, y + 1), fill=(124, 132, 164))
    draw.rectangle((318, 194, 324, 214), fill=(226, 218, 196))
    draw.rectangle((312, 214, 330, 217), fill=(104, 112, 142))
    picture = glow(picture, (321, 186), 118, (255, 170, 80), 0.62)
    draw = ImageDraw.Draw(picture)
    draw.polygon(((321, 178), (326, 188), (321, 194), (316, 188)), fill=(255, 206, 96))
    draw.rectangle((320, 186, 322, 192), fill=(255, 248, 214))
    return bars(picture, spacing=78, first=30)


def tower(draw, x):
    """A watchtower over the wall."""
    draw.rectangle((x - 9, 62, x + 9, 150), fill=INK)
    draw.rectangle((x - 7, 62, x + 7, 150), fill=(92, 98, 122))
    draw.rectangle((x - 25, 24, x + 25, 66), fill=INK)
    draw.rectangle((x - 23, 48, x + 23, 64), fill=(108, 116, 142))
    draw.rectangle((x - 21, 28, x + 21, 48), fill=(58, 84, 122))
    draw.rectangle((x - 21, 28, x + 21, 31), fill=(150, 188, 214))
    draw.polygon(((x - 31, 25), (x + 31, 25), (x + 19, 11), (x - 19, 11)), fill=INK)
    draw.polygon(((x - 27, 23), (x + 27, 23), (x + 17, 13), (x - 17, 13)), fill=(148, 74, 60))
    draw.rectangle((x - 5, 34, x + 5, 48), fill=(30, 34, 54))


def yard():
    """The people of a crowd scene, shut in behind a wall with wire and a tower."""
    picture = scene("event_session_law_004", (0.02, 0.24, 0.8, 1))
    base = tint(picture, (255, 214, 170), 0.18, 1.12)
    draw = ImageDraw.Draw(base)
    for y in range(74):
        t = y / 74
        draw.line((0, y, WIDTH, y), fill=(int(118 + 90 * t), int(170 + 40 * t), int(214 - 10 * t)))
    bricks(draw, (0, 74, WIDTH, 116), (150, 134, 116), 9)
    draw.rectangle((0, 70, WIDTH, 75), fill=(188, 174, 152))
    draw.line((0, 117, WIDTH, 117), fill=INK, width=2)
    for x in range(0, WIDTH, 11):
        draw.arc((x - 3, 56, x + 13, 72), 0, 360, fill=(64, 70, 92))
    tower(draw, 392)
    return base


def flood():
    """A street with the water up to the doors: what stands above, upside down and blue below."""
    street = tint(scene("soc_housing"), (120, 150, 190), 0.34, 0.86)
    pixels = np.asarray(street).astype(float).copy()
    line = 176
    rng = np.random.default_rng(4)
    for y in range(line, HEIGHT):
        depth = y - line
        source = max(0, line - 1 - int(depth * 1.25))
        shift = int(3 * np.sin(depth * 0.9) + rng.integers(-1, 2))
        mixed = np.roll(pixels[source], shift, axis=0) * 0.42 + np.array((44, 78, 104)) * 0.72
        pixels[y] = mixed
    picture = Image.fromarray(np.clip(pixels, 0, 255).astype(np.uint8))
    draw = ImageDraw.Draw(picture)
    draw.line((0, line, WIDTH, line), fill=(176, 206, 222), width=2)
    for _ in range(80):
        y = int(rng.integers(line + 5, HEIGHT))
        x, length = int(rng.integers(0, WIDTH)), int(rng.integers(8, 34))
        draw.line((x, y, x + length, y), fill=(126, 164, 186))
    for _ in range(230):
        x, y = int(rng.integers(0, WIDTH)), int(rng.integers(0, HEIGHT))
        draw.line((x, y, x - 3, y + 9), fill=(158, 184, 208))
    return picture


def flash(draw, x, y, size):
    """The shot itself."""
    draw.polygon(
        ((x - size, y), (x - 3, y - 4), (x, y - size), (x + 4, y - 4), (x + size, y), (x + 4, y + 4), (x, y + size), (x - 3, y + 4)),
        fill=(255, 176, 60),
    )
    draw.rectangle((x - 4, y - 3, x + 4, y + 3), fill=(255, 250, 214))


def shots():
    """Gunfire at the end of a street that was quiet."""
    night = tint(scene("event_arg_005", (0, 0.3, 0.7, 1)), (60, 70, 140), 0.5, 0.6)
    lit = glow(night, (150, 92), 120, (255, 150, 60), 0.5)
    lit = glow(lit, (344, 74), 100, (255, 130, 50), 0.45)
    draw = ImageDraw.Draw(lit)
    for a, b in (((150, 92), (330, 76)), ((344, 74), (168, 108)), ((150, 92), (420, 40))):
        draw.line((*a, *b), fill=(255, 226, 150))
    flash(draw, 150, 92, 20)
    flash(draw, 344, 74, 16)
    return lit


def cameras():
    """The morning after, with sirens and cameras."""
    street = tint(scene("event_hist_corral_002"), (80, 90, 160), 0.3, 0.86)
    lit = glow(street, (70, 60), 150, (255, 40, 50), 0.62)
    return glow(lit, (410, 60), 150, (50, 90, 255), 0.72)


def corner():
    """Somebody young keeping watch, apart from everyone else."""
    street = tint(scene("scenario_cepo_2011", (0.55, 0.3, 1, 0.98)), (90, 90, 170), 0.3, 0.9)
    return glow(street, (420, 40), 190, (255, 206, 110), 0.4)


def rider():
    """Somebody on two wheels, alone in the night."""
    return scene("scenario_pandemia_2020", (0.12, 0.4, 0.84, 1), flip=True)


def lookout():
    """Two people waiting beside a closed shop, at dusk."""
    street = scene("event_cri_debt_008", (0.45, 0.2, 1, 1))
    return glow(tint(street, (150, 90, 150), 0.42, 0.74), (250, 40), 170, (255, 176, 84), 0.4)


def behind_bars(name, box, colour, light=0.8):
    return bars(tint(scene(name, box), colour, 0.36, light))


def gate():
    """The way out: the dark inside, and a street full of light."""
    street = tint(scene("scenario_commodity_boom", (0, 0, 0.36, 0.36)), (255, 226, 170), 0.16, 1.1)
    draw = ImageDraw.Draw(street)
    bricks(draw, (0, 0, 104, HEIGHT), (62, 66, 92), 5)
    bricks(draw, (376, 0, WIDTH, HEIGHT), (62, 66, 92), 6)
    bricks(draw, (0, 0, WIDTH, 40), (54, 58, 82), 7)
    draw.rectangle((104, 40, 376, 45), fill=INK)
    for left, right in ((104, 142), (338, 376)):
        draw.rectangle((left, 40, right, HEIGHT), fill=INK)
        for x in range(left + 3, right - 4, 9):
            draw.rectangle((x, 44, x + 4, HEIGHT), fill=(84, 92, 116))
            draw.line((x, 44, x, HEIGHT), fill=(148, 158, 184))
    return street


CARDS = {
    "carcel_noche": cell,
    "carcel_plan": dug_wall,
    "carcel_patio": yard,
    "carcel_visita": lambda: behind_bars("scenario_austerity", (0.05, 0.02, 0.95, 0.98), (110, 130, 180), 0.94),
    "carcel_ordenes": lambda: behind_bars("event_life_res_001", (0.1, 0, 0.9, 0.86), (120, 110, 150), 0.86),
    "carcel_rival": lambda: behind_bars("event_char_sind_001", (0.05, 0.05, 0.62, 0.72), (110, 120, 170), 0.92),
    "carcel_salida": gate,
    "barrio_tiros": shots,
    "barrio_sirenas": cameras,
    "barrio_esquina": corner,
    "barrio_moto": rider,
    "barrio_vigia": lookout,
    "calle_inundada": flood,
}


def main():
    preview = Path(sys.argv[1]) if len(sys.argv) > 1 else None
    folder = preview or ILLUSTRATIONS
    folder.mkdir(parents=True, exist_ok=True)
    for name, build in CARDS.items():
        big = build().resize((WIDTH * ZOOM, HEIGHT * ZOOM), Image.NEAREST)
        big.save(folder / f"{name}.webp", quality=82, method=6)
    if preview:
        return
    manifest = json.loads(MANIFEST.read_text(encoding="utf8"))
    manifest.update({name: f"/illustrations/{name}.webp" for name in CARDS})
    MANIFEST.write_text(json.dumps(manifest, indent=2, ensure_ascii=False) + "\n", encoding="utf8", newline="\n")


main()
