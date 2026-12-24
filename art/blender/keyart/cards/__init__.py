"""Illustrations of the living world cards. Each module has one function per picture, listed in SCENES.

A function builds its scene, puts the camera and returns the exposure.
"""

from . import camps, desks, fields, rails, stories, streets, vivid, works

SCENES = {
    name: build
    for module in (camps, desks, fields, rails, stories, streets, works, vivid)
    for name, build in module.SCENES.items()
}
