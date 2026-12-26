"""Illustrations of the living world cards. Each module has one function per picture, listed in SCENES.

A function builds its scene, puts the camera and returns the exposure.
"""

from . import abroad_home, ashes, camps, cartel, danger, desks, faces, fields, freight, globe, laboratory, neighbours, rails, rivals, sirens, stories, streets, vivid, works

SCENES = {
    name: build
    for module in (camps, danger, desks, fields, rails, stories, streets, works, vivid, sirens, laboratory, ashes, faces, globe, freight, abroad_home, neighbours, cartel, rivals)
    for name, build in module.SCENES.items()
}


def grid_of(name):
    """How many pixels a picture has: the portraits are tall, the rest are wide."""
    return faces.GRID if name in faces.SCENES else (480, 270)
