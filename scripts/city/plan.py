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
    """How far to the right the road is. `v` goes from 0 to 1 along a unit. The first unit of a region bends to the right
    (1), the second one to the left (-1), and the third one to both sides (0), so that the next region can begin again"""
    if side == 0:
        return BEND / 2 * math.sin(2 * math.pi * v)
    return side * BEND * math.sin(math.pi * v)
