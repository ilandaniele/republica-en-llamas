"""Things no scene of the game has, drawn on the grid of the cards."""

import numpy as np
from PIL import Image, ImageDraw

from canvas import HEIGHT, ILLUSTRATIONS, INK, WIDTH

PORTRAIT_GROUND = np.array((25, 26, 44))


def viewfinder(picture):
    """The corners of a photograph taken from far away."""
    draw = ImageDraw.Draw(picture)
    for x, across in ((28, 1), (WIDTH - 29, -1)):
        for y, down in ((24, 1), (HEIGHT - 25, -1)):
            draw.line((x, y, x + 34 * across, y), fill=(240, 240, 232), width=3)
            draw.line((x, y, x, y + 24 * down), fill=(240, 240, 232), width=3)
    draw.line((WIDTH // 2 - 9, HEIGHT // 2, WIDTH // 2 + 9, HEIGHT // 2), fill=(240, 240, 232), width=2)
    draw.line((WIDTH // 2, HEIGHT // 2 - 9, WIDTH // 2, HEIGHT // 2 + 9), fill=(240, 240, 232), width=2)
    return picture


def envelope(picture, left=130, top=92, sealed=True):
    draw = ImageDraw.Draw(picture)
    right, bottom, middle = left + 220, top + 132, left + 110
    draw.rectangle((left + 7, top + 8, right + 8, bottom + 8), fill=(16, 10, 16))
    draw.rectangle((left, top, right, bottom), fill=(222, 200, 158), outline=INK, width=3)
    draw.polygon(((left + 3, bottom - 3), (middle, top + 62), (right - 3, bottom - 3)), fill=(206, 182, 138))
    draw.line((left + 3, bottom - 3, middle, top + 62, right - 3, bottom - 3), fill=(150, 122, 84), width=2)
    draw.polygon(((left + 3, top + 3), (right - 3, top + 3), (middle, top + 78)), fill=(236, 216, 176))
    draw.line((left + 3, top + 3, middle, top + 78, right - 3, top + 3), fill=(128, 100, 66), width=3)
    if sealed:
        draw.ellipse((middle - 19, top + 58, middle + 19, top + 96), fill=(150, 26, 30), outline=INK, width=2)
        draw.ellipse((middle - 12, top + 65, middle + 12, top + 89), outline=(214, 78, 66), width=2)
        draw.line((middle - 5, top + 77, middle + 5, top + 77), fill=(214, 78, 66), width=2)
    return picture


def orb(picture, centre=(240, 138), radius=62):
    """A sphere of metal plates, lit from the left."""
    y, x = np.mgrid[0:HEIGHT, 0:WIDTH]
    across, down = (x - centre[0]) / radius, (y - centre[1]) / radius
    inside = across**2 + down**2 <= 1
    height = np.sqrt(np.clip(1 - across**2 - down**2, 0, 1))
    light = np.clip(-0.45 * across - 0.6 * down + 0.65 * height, 0.08, 1)
    light = np.round((light + ((x + y) % 2) * 0.05) * 7) / 7
    seams = (np.abs(down) < 0.03) | (np.abs(across - 0.55 * height) < 0.02) | (np.abs(across + 0.55 * height) < 0.02)
    colour = light[..., None] * np.array((190, 214, 226)) * np.where(seams, 0.45, 1)[..., None]
    pixels = np.where(inside[..., None], colour, np.asarray(picture).astype(float))
    result = Image.fromarray(pixels.clip(0, 255).astype(np.uint8))
    draw = ImageDraw.Draw(result)
    left, top, right, bottom = centre[0] - radius, centre[1] - radius, centre[0] + radius, centre[1] + radius
    draw.ellipse((left, top, right, bottom), outline=INK, width=3)
    for foot in (-38, 32):
        draw.rectangle((centre[0] + foot, bottom - 12, centre[0] + foot + 7, bottom + 24), fill=(70, 78, 92), outline=INK)
    draw.rectangle((left - 6, bottom + 22, right + 6, bottom + 32), fill=(84, 92, 108), outline=INK, width=2)
    return result


def ribbon(picture, height=196):
    draw = ImageDraw.Draw(picture)
    for x in range(WIDTH):
        sag = height + round(12 * np.sin(np.pi * x / WIDTH))
        draw.line((x, sag, x, sag + 15), fill=(206, 34, 44))
        draw.line((x, sag + 11, x, sag + 15), fill=(140, 18, 34))
        draw.point((x, sag - 1), fill=INK)
        draw.point((x, sag + 16), fill=INK)
    middle, knot = WIDTH // 2, height + 19
    for side in (-1, 1):
        draw.polygon(((middle, knot), (middle + 44 * side, knot - 25), (middle + 44 * side, knot + 21)), fill=(222, 46, 54), outline=INK)
        draw.polygon(((middle, knot), (middle + 14 * side, knot + 48), (middle + 32 * side, knot + 42)), fill=(176, 24, 38), outline=INK)
    draw.rectangle((middle - 9, knot - 10, middle + 9, knot + 10), fill=(240, 78, 78), outline=INK, width=2)
    return picture


def capsule(picture, left=292, feet=214):
    draw = ImageDraw.Draw(picture)
    draw.rectangle((left, feet - 34, left + 19, feet), fill=(176, 226, 244), outline=INK, width=2)
    draw.rectangle((left - 3, feet - 40, left + 22, feet - 32), fill=(96, 128, 150), outline=INK, width=2)
    draw.rectangle((left + 5, feet - 26, left + 8, feet - 6), fill=(240, 254, 255))
    return picture


def train(picture, body, stripe, ground=216, front=404, length=430):
    """A diesel railcar arriving from the left, with its rails."""
    draw = ImageDraw.Draw(picture)
    shade = tuple(round(part * 0.66) for part in body)
    top, base, back = ground - 108, ground - 18, front - length
    draw.rectangle((0, ground - 2, WIDTH, HEIGHT), fill=(104, 88, 76))
    rng = np.random.default_rng(9)
    for x, y in zip(rng.integers(0, WIDTH, 900), rng.integers(ground, HEIGHT, 900)):
        draw.rectangle((x, y, x + 2, y + 1), fill=((134, 116, 100), (76, 62, 56))[(x + y) % 2])
    for x in range(-8, WIDTH, 22):
        draw.rectangle((x, ground + 4, x + 11, ground + 12), fill=(78, 52, 38), outline=INK)
    draw.rectangle((0, ground, WIDTH, ground + 4), fill=(172, 178, 188), outline=INK)
    draw.polygon(((back, top), (front - 46, top), (front - 14, top + 26), (front, base - 22), (front, base), (back, base)), fill=body, outline=INK)
    draw.rectangle((back, top + 3, front - 48, top + 10), fill=tuple(min(255, part + 26) for part in body))
    draw.rectangle((back, base - 12, front - 1, base - 1), fill=shade)
    draw.rectangle((back, top + 56, front - 5, top + 67), fill=stripe, outline=INK)
    for x in range(back + 14, front - 96, 46):
        draw.rectangle((x, top + 20, x + 32, top + 48), fill=(40, 62, 92), outline=INK, width=2)
        draw.polygon(((x + 4, top + 45), (x + 16, top + 23), (x + 24, top + 23), (x + 12, top + 45)), fill=(116, 160, 196))
    draw.polygon(((front - 58, top + 18), (front - 38, top + 18), (front - 18, top + 48), (front - 58, top + 48)), fill=(52, 84, 118), outline=INK)
    draw.polygon(((front - 52, top + 45), (front - 42, top + 22), (front - 37, top + 24), (front - 44, top + 45)), fill=(150, 196, 222))
    draw.ellipse((front - 17, base - 31, front - 5, base - 19), fill=(255, 236, 150), outline=INK, width=2)
    for x in (back + 40, back + 76, front - 104, front - 68):
        draw.ellipse((x, ground - 24, x + 25, ground + 1), fill=(56, 58, 68), outline=INK, width=2)
        draw.ellipse((x + 8, ground - 16, x + 17, ground - 7), fill=(150, 154, 164))
    return picture


def blackboard(doodles=True):
    """The front wall of a classroom."""
    picture = Image.new("RGB", (WIDTH, HEIGHT), (196, 156, 104))
    draw = ImageDraw.Draw(picture)
    for y in range(0, HEIGHT, 3):
        draw.line((0, y, WIDTH, y), fill=(186, 146, 96))
    draw.rectangle((0, 214, WIDTH, HEIGHT), fill=(112, 146, 128), outline=INK, width=2)
    draw.rectangle((26, 20, WIDTH - 27, 196), fill=(116, 72, 40), outline=INK, width=3)
    draw.rectangle((38, 32, WIDTH - 39, 184), fill=(34, 74, 62), outline=INK, width=2)
    rng = np.random.default_rng(3)
    for x, y in zip(rng.integers(44, WIDTH - 60, 160), rng.integers(38, 180, 160)):
        draw.line((x, y, x + 9, y), fill=(44, 86, 72))
    chalk, yellow, blue = (232, 236, 224), (246, 216, 120), (136, 194, 232)
    if doodles:
        draw.rectangle((70, 104, 132, 158), outline=chalk, width=3)
        draw.line((62, 106, 101, 68, 140, 106), fill=chalk, width=3)
        draw.rectangle((92, 126, 110, 158), outline=yellow, width=2)
        draw.ellipse((356, 50, 392, 86), outline=yellow, width=3)
        for turn in range(8):
            across, down = np.cos(turn * np.pi / 4), np.sin(turn * np.pi / 4)
            draw.line((374 + across * 23, 68 + down * 23, 374 + across * 32, 68 + down * 32), fill=yellow, width=3)
        for y in (116, 134, 152):
            draw.line((338, y, 418, y), fill=(chalk, blue)[y == 134], width=3)
    else:
        draw.line((74, 128, 134, 128), fill=chalk, width=4)
        draw.line((118, 114, 136, 128, 118, 142), fill=chalk, width=4)
        draw.rectangle((336, 78, 420, 98), outline=chalk, width=3)
        for x in (346, 400):
            draw.line((x, 98, x, 148), fill=chalk, width=3)
        draw.ellipse((366, 118, 384, 136), outline=yellow, width=3)
        draw.arc((358, 134, 392, 166), 180, 360, fill=yellow, width=3)
    return picture


def balloons(picture):
    draw = ImageDraw.Draw(picture)
    colours = ((246, 206, 60), (92, 190, 92), (70, 150, 220), (240, 132, 50), (222, 70, 78))
    spots = ((40, 60, 17), (92, 34, 13), (150, 72, 11), (322, 40, 13), (372, 74, 17), (430, 44, 20), (448, 120, 12), (22, 128, 12))
    for turn, (x, y, size) in enumerate(spots):
        colour = colours[turn % len(colours)]
        draw.line((x, y + size, x - 4, y + size * 2, x + 3, y + size * 3), fill=(236, 236, 236))
        draw.ellipse((x - size, y - size, x + size, y + round(size * 1.2)), fill=colour, outline=INK, width=2)
        draw.ellipse((x - size // 2, y - size // 2, x - size // 6, y), fill=tuple(min(255, part + 70) for part in colour))
    return picture


def portrait(picture, name, left, height):
    """One of the faces of the game, without the ground behind it."""
    face = Image.open(ILLUSTRATIONS / f"{name}.webp").convert("RGB").resize((height, height), Image.BOX)
    pixels = np.asarray(face).astype(int)
    solid = (np.abs(pixels - PORTRAIT_GROUND).sum(axis=2) > 26).astype(np.uint8) * 255
    picture.paste(face, (left, HEIGHT - height), Image.fromarray(solid))
    return picture
