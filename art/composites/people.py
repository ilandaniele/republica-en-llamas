"""The faces of the people the player can be, from the portraits and the scenes of the game."""

from functools import partial

import numpy as np
from PIL import Image

from canvas import ILLUSTRATIONS
from drawn import PORTRAIT_GROUND

WIDE, TALL = 400, 480
WARM, COLD = np.array((74, 48, 40)), np.array((30, 52, 92))


def from_portrait(name, ground):
    """A portrait on its own ground, lighter behind the head."""
    face = Image.open(ILLUSTRATIONS / f"{name}.webp").convert("RGB").resize((TALL, TALL), Image.NEAREST)
    pixels = np.asarray(face).astype(float)[:, (TALL - WIDE) // 2 : (TALL + WIDE) // 2]
    y, x = np.mgrid[0:TALL, 0:WIDE] // 8
    light = np.clip(1.35 - np.hypot(x - 25, y - 22) / 42 + ((x + y) % 2) * 0.05, 0.5, 1.35)
    behind = np.abs(pixels - PORTRAIT_GROUND).sum(axis=2) < 26
    pixels[behind] = (light[..., None] * ground)[behind]
    return Image.fromarray(pixels.clip(0, 255).astype(np.uint8))


def from_scene(name, left, top, width):
    """Somebody of a scene, from close up."""
    whole = Image.open(ILLUSTRATIONS / f"{name}.webp").convert("RGB")
    across = width * whole.width
    x, y = left * whole.width, top * whole.height
    return whole.crop((round(x), round(y), round(x + across), round(y + across * TALL / WIDE))).resize((WIDE, TALL), Image.NEAREST)


PEOPLE = {
    "personaje_doctor": partial(from_scene, "soc_health", 0.38, 0.22, 0.18),
    "personaje_teacher": partial(from_portrait, "char_docente_normal", WARM),
    "personaje_general": partial(from_portrait, "char_militar_normal", COLD),
    "personaje_tycoon": partial(from_scene, "event_int_002", 0.4, 0.0, 0.25),
    "personaje_union_leader": partial(from_portrait, "char_sindicalista_normal", COLD),
    "personaje_governor": partial(from_portrait, "char_gobernadora_normal", COLD),
    "personaje_mayor": partial(from_portrait, "char_ministro_normal", COLD),
    "personaje_deputy": partial(from_scene, "event_pol_003", 0.29, 0.14, 0.18),
    "personaje_commissioner": partial(from_scene, "event_malvinas_002", 0.0, 0.4, 0.18),
    "personaje_spymaster": partial(from_scene, "event_int_002", 0.07, 0.1, 0.21),
    "personaje_kingpin": partial(from_scene, "event_scn_007", 0.38, 0.17, 0.18),
    "personaje_commander": partial(from_scene, "event_hist_prim_003", 0.24, 0.36, 0.25),
    "personaje_neighbour": partial(from_scene, "event_cri_hyper_010", 0.58, 0.29, 0.2),
    "personaje_worker": partial(from_scene, "eco_growth", 0.37, 0.5, 0.17),
    "personaje_outlaw": partial(from_scene, "event_char_sind_002", 0.0, 0.31, 0.15),
    "personaje_family": partial(from_scene, "soc_housing", 0.35, 0.44, 0.22),
}
