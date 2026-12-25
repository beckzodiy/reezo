"""Where everything lies on the map. The app gets the same numbers through src/components/tg/map/places.json."""

import math

WIDTH = 12.0  # units on the screen
PIXELS = 1080  # the width of a picture, and
TALL = 1680  # its height. One picture shows one unit of the course
TILT = 42.0  # degrees between the ground and the look of the camera

PER_UNIT = PIXELS / WIDTH
#: How long the ground of one unit is
LENGTH = TALL / PER_UNIT / math.sin(math.radians(TILT))
BEND = 3.55
#: Where the five lessons are, from the top to the bottom of the picture
STOPS = (0.175, 0.345, 0.515, 0.685, 0.855)


def road(v, side=1):
    """How far to the right the road is. `v` goes from 0 to 1 along a unit, and the next unit bends the other way"""
    return side * BEND * math.sin(math.pi * v)


def stops():
    return [(round((0.5 + road(v) / WIDTH) * 100, 2), round(v * 100, 2)) for v in STOPS]
