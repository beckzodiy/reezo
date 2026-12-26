"""The world beyond Uzbekistan, for the levels B2 and C1: the landmarks of ten countries and regions, three each, and what lies
around them there. B2 follows the old Silk Road to the west, C1 leads through countries where people speak English.

Each landmark stands around its own middle and looks towards -y, like the ones in regions.py."""

import math
import random

from kit import (LOW_DOME, _gable, _roof, arch, at, ball, balloon, bay, boat, box, bus, bush, cable, camel, car, cottage, cyl, dome,
                 flag, flowers, hill, jug, kangaroo, lake, lamp, mat, plaza, rect, ribbon, ring, rock, row, sheep, slab, stall,
                 street_lamp, tower, tree, turned, wall, water_material)

HALF_BALL = [(1.0, 0.0), (0.985, 0.17), (0.94, 0.34), (0.866, 0.5), (0.766, 0.643), (0.643, 0.766), (0.5, 0.866), (0.342, 0.94), (0.174, 0.985), (0.02, 1.0)]


def round_arch(w, h, x=0.0, z=0.0, n=8):
    """The outline of an arch with half a circle at the top, as the Romans built them"""
    r = w / 2
    points = [(x - r, z)] + [(x - r * math.cos(math.pi * i / n), z + h - r + r * math.sin(math.pi * i / n)) for i in range(n + 1)] + [(x + r, z)]
    return [(round(a, 4), round(b, 4)) for a, b in points]


def circle(r, count, start=0.0):
    """Points on a circle, and the angle in degrees"""
    return [(math.cos(a) * r, math.sin(a) * r, math.degrees(a)) for a in (start + i * 2 * math.pi / count for i in range(count))]


def water(points, bank="#dcc593", wide=0.35):
    lake(points, bank, wide)


# ─── Arab Emirates ───


def burj():
    """Dubai: Burj Khalifa, with its 828 metres the highest building of the world"""
    plaza(7.2, 5.8, 0, -0.6)
    steel, glass = "#c9d8e0", lamp("#8fb9cf", 0.75)
    with at(0, 0.9, 0.1):
        levels = 12
        for i in range(levels):  # three wings become shorter one after another, as on a stair that winds up
            z, h = i * 0.52, 0.53
            cyl(0.42 - i * 0.012, h + 0.03, z=z, m=glass if i % 3 else steel, n=6, soft=0.01)
            for k in range(3):
                reach = 1.12 - (i + (k * 4) % 3) // 3 * 0.24 - i * 0.012
                if reach < 0.3:
                    continue
                a = math.radians(-90 + k * 120)
                for t, r in ((0.45, 0.34), (0.8, 0.29), (1.0, 0.23)):
                    d = reach * t
                    cyl(r - i * 0.009, h + 0.012 * t + 0.004 * k, math.cos(a) * d, math.sin(a) * d, z, glass if (i + k) % 2 else steel, n=20, soft=0.01)
                    if i % 2:
                        cyl(r - i * 0.009 + 0.012, 0.045, math.cos(a) * d, math.sin(a) * d, z, "white", n=20, soft=0)
        cyl(0.27, 0.9, z=levels * 0.52, m=glass, top=0.2, n=20, soft=0.01)
        cyl(0.16, 0.8, z=levels * 0.52 + 0.9, m=steel, top=0.1, n=16, soft=0.01)
        cyl(0.075, 1.25, z=levels * 0.52 + 1.7, m=steel, top=0.012, n=10, soft=0)
        ball(0.05, 0, 0, levels * 0.52 + 2.95, lamp("red", 20.0, "#ff4a3a"), detail=1)
    slab(bay(6.2, 2.1, 0, -2.35, 21), 0.05, 0.1, "white")
    slab(bay(5.9, 1.8, 0, -2.35, 21), 0.065, 0.1, water_material())
    spray = mat("#e6f7fb")
    for i in range(11):  # the fountain dances
        x = -2.1 + i * 0.42
        h = 0.45 + 0.4 * abs(math.sin(i * 0.9))
        cyl(0.03, h, x, -2.35 + 0.22 * math.sin(i * 0.6), 0.16, spray, top=0.055, n=8, soft=0)
        ball(0.075, x, -2.35 + 0.22 * math.sin(i * 0.6), 0.16 + h, spray, (1, 1, 1.3), detail=1)
    for x, y, w, h in ((-2.85, 1.4, 0.9, 2.3), (2.75, 1.7, 0.95, 2.8), (2.9, 0.2, 0.8, 1.5), (-2.9, 0.1, 0.8, 1.2)):
        tower(w, w * 0.9, h, x, y, "windows_warm")
    for i, (x, y) in enumerate(((-1.7, -0.75), (1.7, -0.75), (-3.3, -1.15), (3.35, -1.2), (-3.3, -3.0), (3.3, -3.0))):
        tree(x, y, 0.72, "palm", i, 0.1)


def fahidi():
    """Dubai: the old quarter Al Fahidi with its wind towers, and boats on the creek"""
    slab(rect(7.2, 4.2, 0, -1.0), 0.07, 0, mat("paving", 2.0))
    sand, light_ = "#e2c496", "#efdab2"
    for x, y, w, d, h, t, m in ((-2.35, 1.9, 2.0, 1.7, 1.5, (0.3, 0.1), sand), (0.05, 2.1, 2.1, 1.6, 1.85, (-0.55, 0.1), light_), (2.45, 1.8, 1.9, 1.7, 1.45, (0.35, 0.0), sand),
                                (-1.45, 0.2, 1.9, 1.3, 1.15, (-0.45, 0.0), light_), (1.4, 0.15, 2.1, 1.3, 1.25, (0.5, 0.1), sand)):
        with at(x, y, 0.05):
            box(w, d, h, m=m, soft=0.04)
            box(w + 0.06, d + 0.06, 0.09, 0, 0, h - 0.02, "#d3b382", soft=0.02)
            for i in range(int(w / 0.3)):
                box(0.05, 0.12, 0.05, -w / 2 + 0.17 + i * 0.3, -d / 2 - 0.03, h - 0.22, "wood_dark", soft=0)
            box(0.4, 0.05, 0.75, -w * 0.2, -d / 2 - 0.01, 0, "wood_dark", soft=0.01)
            for px in (0.12, 0.36):
                wall(arch(0.26, 0.42), 0.04, w * px, -d / 2 - 0.025, h * 0.42, lamp("wood", 2.6), soft=0)
            with at(t[0] * w * 0.6, t[1], h):  # it catches the wind and leads it down into the rooms
                box(0.72, 0.72, 1.3, m=m, soft=0.03)
                for s in range(4):
                    with at(turn=s * 90):
                        for k in (-0.17, 0.17):
                            box(0.24, 0.05, 0.72, k, -0.36, 0.42, "#6b4a30", soft=0)
                            box(0.03, 0.07, 0.72, k, -0.37, 0.42, m, soft=0)
                        box(0.62, 0.06, 0.05, 0, -0.37, 0.74, m, soft=0)
                box(0.8, 0.8, 0.09, 0, 0, 1.28, "#d3b382", soft=0.02)
                for s in (-0.2, 0.2):
                    cable((-0.55, s, 0.98), (0.55, s, 0.98), "wood_dark", 0.02)
    shore = [(-4.0, -3.55), (4.0, -3.55), (4.0, -1.25), (2.4, -1.35), (0.6, -1.15), (-1.4, -1.35), (-4.0, -1.2)]
    slab(shore, 0.06, 0, water_material())
    ribbon([(-4.0, -1.2), (-1.4, -1.35), (0.6, -1.15), (2.4, -1.35), (4.0, -1.25)], 0.18, 0, "stone", 0.16)
    for x, y, turn, m in ((-1.75, -2.1, 8, "wood"), (0.95, -2.75, -10, "wood_dark"), (2.5, -1.95, 12, "wood")):  # abras
        with at(x, y, 0.06, turn, 1.15):
            ball(0.6, 0, 0, 0.06, m, (1.2, 0.42, 0.34))
            box(0.85, 0.36, 0.06, 0, 0, 0.17, "#d9b98a", soft=0.02)
            for px in (-0.36, 0.36):
                for py in (-0.17, 0.17):
                    cyl(0.018, 0.5, px, py, 0.2, "wood_dark", n=6, soft=0)
            box(0.95, 0.5, 0.05, 0, 0, 0.7, mat("stripes_blue", 0.7), soft=0.015)
    for i, (x, y) in enumerate(((-3.35, 0.15), (3.35, -0.35), (0.0, -0.75), (-3.3, 3.1), (3.4, 3.0))):
        tree(x, y, 0.8, "palm", i)
    jug(-0.65, -0.85, 0.5, "girih_brick", 0.06)
    box(0.8, 0.5, 0.05, 0.75, -0.85, 0.07, mat("suzani", 0.8), 6, 0.01)


def zoyid():
    """Abu Dhabi: the white mosque of Sheikh Zayed with its pools and four minarets"""
    m = "#fdfcf8"
    box(7.4, 6.6, 0.12, 0, -0.1, 0, "#eef1f1", soft=0.03)
    white_arch = lambda w, count, d=0.5: _hall(w, 0.78, count, d, m)
    with at(0, 1.55, 0.12):
        box(4.6, 2.2, 1.15, m=m, soft=0.03)
        for x, r, z, drum in ((0, 0.95, 1.12, 0.42), (-1.55, 0.6, 1.12, 0.32), (1.55, 0.6, 1.12, 0.32)):
            dome(r, x, 0.1, z, m, 0, drum, m, spike=False)
            cyl(r * 0.99, 0.05, x, 0.1, z + drum, "gold", n=48, soft=0)
            turned([(0.05, 0), (0.11, 0.06), (0.05, 0.16), (0.08, 0.22), (0.01, 0.42)], x, 0.1, z + drum + r * 1.48, "gold", 16)
        for x, y in ((-2.05, -0.85), (-1.0, -0.85), (1.0, -0.85), (2.05, -0.85), (-0.85, 0.95), (0.85, 0.95), (-2.05, 0.95), (2.05, 0.95)):
            dome(0.27, x, y, 1.12, m, 0, 0.12, m, spike=False)
            ball(0.035, x, y, 1.68, "gold", detail=1)
        with at(0, -1.12):
            wall(rect(1.3, 1.55), 0.16, 0, -0.1, 0, m, [arch(0.82, 1.2)], soft=0.01)
            box(1.24, 0.12, 1.5, 0, 0.1, 0, lamp("#e8d9b8", 1.4), soft=0)
    for s in (-1, 1):  # the arcades around the court
        with at(s * 3.0, -0.35, 0.12, -s * 90):
            white_arch(3.3, 8)
            for i in range(4):
                dome(0.2, -1.2 + i * 0.8, 0.25, 0.8, m, 0, 0.06, m, spike=False)
        with at(s * 2.05, -2.35, 0.12):
            white_arch(2.2, 5)
            for i in range(3):
                dome(0.2, -0.72 + i * 0.72, 0.25, 0.8, m, 0, 0.06, m, spike=False)
    with at(0, -2.45, 0.12):
        wall(rect(1.5, 1.35), 0.4, 0, 0, 0, m, [arch(0.86, 1.05)], soft=0.02)
        dome(0.4, 0, 0.2, 1.32, m, 0, 0.12, m, spike=False)
        ball(0.05, 0, 0.2, 2.1, "gold", detail=1)
    for x, y in ((-3.25, 2.45), (3.25, 2.45), (-3.25, -2.45), (3.25, -2.45)):
        for r, z, h in ((0.27, 0, 1.9), (0.2, 1.9, 1.25), (0.14, 3.15, 0.75)):
            cyl(r, h, x, y, z + 0.12, m, n=4 if z == 0 else 8 if z < 3 else 20, turn=45 if z == 0 else 0, soft=0.02)
            cyl(r * 1.45, 0.08, x, y, z + h + 0.08, m, n=24)
        cyl(0.12, 0.3, x, y, 4.05, lamp("glass", 3.0), n=12, soft=0)
        turned([(0.17, 0), (0.13, 0.12), (0.02, 0.4)], x, y, 4.32, "gold", 20)
    slab(rect(4.6, 2.0, 0, -1.6), 0.02, 0.12, mat("vines_green", 2.0))
    slab(rect(4.0, 1.5, 0, -1.35), 0.03, 0.12, "white")
    for x, y, w, d in ((0, -3.15, 5.2, 0.42), (-3.62, 0, 0.3, 4.2), (3.62, 0, 0.3, 4.2)):
        box(w, d, 0.03, x, y, 0.12, water_material(), soft=0)
    for i, (x, y) in enumerate(((-1.6, 2.95), (1.6, 2.95), (0, 3.05))):
        tree(x, y, 0.62, "palm", i, 0.1)


def _hall(w, h, count, d, m, back=None):
    """A row of arches on thin columns, with a roof"""
    step = w / count
    wall(rect(w, h), 0.12, 0, 0, 0, m, [arch(step * 0.72, h * 0.84, -w / 2 + step * (i + 0.5)) for i in range(count)], soft=0.01)
    box(w, d, 0.1, 0, d / 2, h - 0.04, m, soft=0.02)
    box(w * 0.99, 0.05, h - 0.04, 0, d, 0, back or lamp("#e8dcc4", 0.9), soft=0)


# ─── Egypt ───


def giza():
    """Egypt: the pyramids of Giza and the Sphinx"""
    pick = random.Random(3)
    for x, y, w, h, cap in ((-1.75, 2.35, 3.5, 2.5, False), (1.55, 1.7, 3.1, 2.3, True), (3.35, 0.0, 1.55, 1.05, False)):
        steps = max(7, round(h / 0.17))
        for i in range(steps):  # every layer of stone is a little smaller
            t = i / steps
            m = "#efe0bd" if cap and t > 0.72 else ("#dcbc85" if i % 2 else "#e4c792")
            box(w * (1 - t), w * (1 - t), h / steps * 1.02, x, y, h * t, m, soft=0.02)
        box(w * 0.06, w * 0.06, h / steps, x, y, h - 0.02, "#efe0bd" if cap else "#e4c792", soft=0.01)
    with at(-1.65, -1.15, 0, -18, 1.12):  # the Sphinx
        stone, dark = "#dbb67c", "#c79f64"
        box(2.3, 0.86, 0.12, 0.1, 0, 0, dark, soft=0.03)
        ball(0.5, -0.45, 0, 0.42, stone, (1.55, 0.78, 0.78), 0.05, 1)
        ball(0.36, -0.95, 0, 0.42, stone, (0.95, 1.1, 0.98), 0.05, 2)
        for s in (-0.24, 0.24):
            box(1.15, 0.22, 0.2, 0.75, s, 0.1, stone, soft=0.07)
            box(0.75, 0.16, 0.26, -0.85, s * 1.75, 0.1, stone, soft=0.07)
        cyl(0.33, 0.45, 0.12, 0, 0.42, stone, top=0.25, n=20)
        ball(0.235, 0.33, 0, 1.17, stone, (0.86, 0.9, 1.2), detail=3)
        cloth = [(-0.42, 0.6), (0.24, 0.6), (0.33, 0.98), (0.36, 1.38), (0.2, 1.5), (-0.08, 1.47), (-0.27, 1.2)]  # on the head of a king
        wall(cloth, 0.62, 0, -0.31, 0, dark, soft=0.07)
        for i in range(5):
            z = 0.7 + i * 0.13
            for s in (-0.318, 0.303):
                box(0.62 - 0.05 * i, 0.015, 0.045, -0.02 + 0.028 * i, s, z, stone, soft=0)
        for s in (-0.09, 0.09):
            ball(0.032, 0.525, s, 1.22, "dark", detail=1)
        box(0.05, 0.05, 0.1, 0.54, 0, 1.11, stone, soft=0.015)
        box(0.04, 0.13, 0.025, 0.525, 0, 1.03, dark, soft=0)
        box(0.07, 0.07, 0.2, 0.47, 0, 0.8, dark, soft=0.02)
    camel(1.05, -2.1, 172, 1.25, "ikat")
    camel(2.55, -2.45, 176, 1.15, "suzani")
    for i, (x, y) in enumerate(((-3.5, 0.2), (-3.2, -2.9), (3.7, -1.3), (0.0, 0.35))):
        tree(x, y, 0.82, "palm", i)
    for i in range(7):
        ball(1, pick.uniform(-3.4, 3.4), -3.0 + i * 0.75, -0.3, "#ead3a2", (pick.uniform(1.1, 1.8), 0.6, 0.42), 0.1, i)


def karnak():
    """Egypt: the temple of Karnak in Luxor with its columns and an obelisk"""
    stone, light_, dark = "#e0bf8a", "#ecd2a3", "#c79f64"
    slab(rect(7.0, 6.2, 0, -3.2), 0.07, 0, "#e9d3a6")
    for s in (-1, 1):  # the two towers of the gate lean back
        with at(s * 1.72, 1.0, 0.06):
            layers = 9
            for i in range(layers):
                t = i / layers
                box(2.3 - 0.36 * t, 0.95 - 0.26 * t, 2.35 / layers * 1.02, 0, 0, 2.35 * t, stone if i % 2 else light_, soft=0.015)
            box(2.1, 0.86, 0.12, 0, 0, 2.35, light_, soft=0.03)
            # Pictures in the stone: a sun with wings, and rows of signs that mean nothing
            cyl(0.17, 0.06, 0.05 * s, -0.4, 1.72, "red", n=20, tilt=(82, 0), soft=0)
            for k in (-1, 1):
                wall([(0, 0), (k * 0.6, 0.13), (k * 0.55, 0.0), (0, -0.09)], 0.04, 0.05 * s + k * 0.14, -0.46, 1.72, "turquoise", soft=0)
            for r in range(3):
                for c in range(6):
                    kind = (r * 5 + c * 3 + s) % 4
                    x, z, y = -0.72 + c * 0.29, 0.35 + r * 0.36, -0.5 + 0.055 * (0.35 + r * 0.36) - 0.02
                    if kind == 0:
                        cyl(0.07, 0.04, x, y, z + 0.09, "#a8743c", n=12, tilt=(90, 0), soft=0)
                    elif kind == 1:
                        box(0.05, 0.04, 0.2, x, y, z, "cobalt", soft=0)
                    elif kind == 2:
                        box(0.16, 0.04, 0.05, x, y, z + 0.08, "#a8743c", soft=0)
                    else:
                        wall([(-0.08, 0), (0.08, 0), (0, 0.18)], 0.04, x, y - 0.02, z, "turquoise", soft=0)
            for px in (-0.62, 0.62):  # flags on high poles
                cyl(0.03, 3.0, px, -0.58, 0, "wood", n=8, soft=0)
                wall([(0, 0), (0.42, 0.09), (0, 0.2)], 0.02, px, -0.58, 2.72, "red" if px * s < 0 else "yellow", soft=0)
    box(1.25, 0.7, 0.5, 0, 1.0, 1.45, light_, soft=0.03)
    box(1.35, 0.8, 0.12, 0, 1.0, 1.92, stone, soft=0.03)
    for ix in range(4):  # the hall of columns behind it
        for iy in range(2):
            x, y = -1.95 + ix * 1.3, 2.15 + iy * 0.85
            cyl(0.25, 1.95, x, y, 0.06, light_, top=0.22, n=20)
            for k, m in enumerate(("turquoise", "red", "yellow")):
                cyl(0.262 - k * 0.006, 0.1, x, y, 0.5 + k * 0.42, m, n=20, soft=0)
            turned([(0.2, 0), (0.27, 0.12), (0.42, 0.34), (0.4, 0.38)], x, y, 1.98, "#8fae6a", 20)
            box(0.42, 0.42, 0.14, x, y, 2.34, stone, soft=0.02)
    for y in (2.15, 3.0):
        box(4.7, 0.4, 0.22, 0, y, 2.47, light_, soft=0.02)
    for x in (-1.95, -0.65, 0.65, 1.95):  # what is left of its roof
        box(0.5, 1.25, 0.12, x, 2.57, 2.69, stone, soft=0.02)
    with at(-1.15, -0.55, 0.06):  # the obelisk
        box(0.62, 0.62, 0.2, m=dark, soft=0.02)
        cyl(0.27, 3.0, z=0.2, m="#d9a57c", top=0.17, n=4, turn=45, soft=0)
        cyl(0.17, 0.3, z=3.2, m="gold", top=0.0, n=4, turn=45, soft=0)
        for i in range(6):
            box(0.1, 0.03, 0.14, 0, -0.2 + 0.0095 * i, 0.55 + i * 0.4, "#a8743c", soft=0)
    for s in (-1, 1):  # sphinxes with the heads of rams along the way
        for i in range(3):
            with at(s * 0.98, -1.35 - i * 0.82, 0.06, 180 if s > 0 else 0, 0.62):
                box(1.15, 0.52, 0.24, 0, 0, 0, dark, soft=0.03)
                ball(0.26, -0.12, 0, 0.45, light_, (1.55, 0.8, 0.8), detail=2)
                for k in (-0.13, 0.13):
                    box(0.45, 0.12, 0.12, 0.32, k, 0.24, light_, soft=0.03)
                ball(0.17, 0.3, 0, 0.72, light_, (1.15, 0.85, 1.0), detail=2)
                for k in (-0.17, 0.17):
                    ball(0.09, 0.24, k, 0.74, dark, (1.1, 0.5, 1.1), detail=1)
    slab(rect(1.0, 3.6, 0, -3.2), 0.03, 0.06, mat("paving", 1.4))
    for i, (x, y) in enumerate(((-3.2, -1.9), (3.1, -0.6), (2.75, -2.6), (-2.6, -3.0))):
        tree(x, y, 0.85, "palm", i)


def nil():
    """Egypt: feluccas on the Nile, palms and a village"""
    shore = bay(7.6, 4.9, -0.7, 1.0, 14)
    slab([(x * 1.09 + 0.05, y * 1.12 - 0.05) for x, y in shore], 0.016, 0, "#8fae5a")
    slab([(x * 1.03, y * 1.04) for x, y in shore], 0.022, 0, "#d9c391")
    slab(shore, 0.03, 0, water_material())
    for x, y, turn, size, m in ((-2.35, 1.75, 10, 1.5, "white"), (0.45, 2.25, -8, 1.25, "#f7e2b4"), (-0.7, 0.15, 14, 1.7, "white")):
        with at(x, y, 0.02, turn, size):  # a felucca has one long slanting sail
            ball(0.55, 0, 0, 0.05, "wood", (1.25, 0.42, 0.32))
            box(0.85, 0.3, 0.05, 0, 0, 0.14, "#d9b98a", soft=0.02)
            cable((0.12, 0, 0.1), (0.12, 0, 1.2), "wood_dark", 0.026)
            cable((0.42, 0, 0.42), (-0.42, 0, 1.95), "wood_dark", 0.02)
            wall([(0.42, 0.42), (-0.42, 1.95), (-0.62, 0.42)], 0.02, 0, 0.02, 0, m, soft=0)
    with at(1.3, -2.0, 0.0, -6):  # a village
        for x, y, w, h, m in ((-2.6, 0.3, 1.25, 0.95, "#f3e4c4"), (-1.2, 0.0, 1.4, 1.2, "#7fb3c4"), (0.25, 0.25, 1.2, 0.9, "#f7efdf"), (1.55, -0.05, 1.25, 1.1, "#e3b98a")):
            box(w, 1.05, h, x, y, 0, m, soft=0.05)
            box(w * 0.98, 0.05, 0.12, x, y - 0.53, h - 0.24, mat("lattice", 0.5), soft=0)
            if h > 1:
                turned(LOW_DOME, x, y, h, m, 32, size=0.42)
            wall(arch(0.34, 0.66), 0.05, x - w * 0.18, y - 0.56, 0, "wood_dark", soft=0)
            box(0.24, 0.05, 0.26, x + w * 0.24, y - 0.53, 0.4, lamp(), soft=0.01)
    for i in range(24):  # reeds
        a = 3.7 + i * 0.12
        x, y = -0.7 + math.cos(a) * 3.55, 1.0 + math.sin(a) * 2.25
        cyl(0.022, 0.42 + 0.2 * ((i * 7) % 3), x, y, 0, "leaf_dark", top=0.012, n=5, soft=0, tilt=((i % 5 - 2) * 4, (i % 3 - 1) * 6))
        if i % 3 == 0:
            ball(0.05, x, y, 0.62, "#d8b46a", (1, 1, 1.5), detail=1)
    for i, (x, y) in enumerate(((-3.1, -1.75), (-2.4, -2.9), (0.55, -2.95), (3.3, -0.9), (3.2, 0.9), (2.9, 2.6), (-3.6, 3.0))):
        tree(x, y, 0.85 + 0.1 * (i % 2), "palm", i)
    camel(1.9, -3.1, 174, 0.95, "atlas_green")


# ─── Turkey ───


def kok_masjid():
    """Istanbul: the Blue Mosque with its six minarets"""
    m, lead = "#d9d6cd", "#7d93a3"
    box(7.2, 6.2, 0.1, 0, -0.1, 0, "#d9d2bf", soft=0.03)

    def cap(r, x, y, z, low=0.62):
        turned([(a * r, b * r * low) for a, b in HALF_BALL], x, y, z, lead, 48)

    with at(0, 1.05, 0.1):
        box(4.3, 3.0, 1.25, m=m, soft=0.04)
        for z, w, count in ((0.18, 0.3, 9), (0.72, 0.24, 11)):
            for i in range(count):
                wall(round_arch(w * 0.9, 0.36), 0.04, -1.95 + 3.9 * i / (count - 1), -1.53, z, lamp("glass", 2.6), soft=0)
        box(3.2, 2.5, 0.42, 0, 0, 1.24, m, soft=0.04)
        for x, y in ((0, -1.15), (0, 1.15), (-1.45, 0), (1.45, 0)):  # four half domes carry the great one
            cyl(0.78, 0.3, x, y, 1.4, m, n=40)
            cap(0.8, x, y, 1.7)
        for x in (-1.75, 1.75):
            for y in (-1.2, 1.2):
                cyl(0.36, 0.35, x, y, 1.2, m, n=24)
                cap(0.38, x, y, 1.55, 0.8)
                ball(0.035, x, y, 1.9, "gold", detail=1)
        for x in (-0.95, 0.95):
            for y in (-0.95, 0.95):
                cyl(0.2, 0.9, x, y, 1.5, m, n=8)
                cap(0.21, x, y, 2.4, 0.9)
        cyl(1.12, 0.5, z=1.75, m=m, n=48)
        for x, y, a in circle(1.1, 16):
            with at(x, y, 1.9, a + 90):
                box(0.16, 0.05, 0.24, 0, 0, 0, lamp("glass", 3.0), soft=0)
        cap(1.16, 0, 0, 2.24, 0.72)
        cyl(0.03, 0.3, z=3.05, m="gold", n=8, soft=0)
        ball(0.07, 0, 0, 3.38, "gold", detail=2)
    with at(0, -1.75, 0.1):  # the court
        for s in (-1, 1):
            with at(s * 1.95, 0.1, 0, -s * 90):
                _round_hall(2.1, 0.75, 5, 0.42, m)
        with at(0, -1.0):
            _round_hall(3.9, 0.75, 9, 0.4, m)
            wall(rect(0.95, 1.25), 0.45, 0, -0.03, 0, m, [arch(0.5, 0.9)], soft=0.02)
        for i in range(8):
            cap(0.2, -1.75 + i * 0.5, -0.82, 0.78, 0.8)
        cyl(0.36, 0.42, 0, 0.05, 0, m, n=6)
        cap(0.4, 0, 0.05, 0.42, 0.75)
        for s in (-1, 1):
            for i in range(3):
                cap(0.2, s * 1.76, -0.3 + i * 0.5, 0.78, 0.8)
    for x, y, h in ((-2.55, 2.75, 4.6), (2.55, 2.75, 4.6), (-2.55, -0.62, 4.6), (2.55, -0.62, 4.6), (-2.25, -2.95, 3.5), (2.25, -2.95, 3.5)):
        cyl(0.19, 0.6, x, y, 0.1, m, n=12)
        cyl(0.135, h, x, y, 0.1, m, top=0.115, n=20)
        for k in range(3 if h > 4 else 2):
            z = h * (0.5 + 0.19 * k)
            turned([(0.12, 0), (0.24, 0.1), (0.24, 0.17), (0.13, 0.18)], x, y, z, "white", 20)
        turned([(0.15, 0), (0.07, 0.34), (0.012, 0.78)], x, y, h + 0.1, lead, 20)
        ball(0.035, x, y, h + 0.92, "gold", detail=1)
    for i, (x, y) in enumerate(((-3.2, 1.2), (3.2, 1.2), (-3.2, -1.8), (3.25, -1.9))):
        tree(x, y, 0.72, "cypress", i)
    for k in (-1, 1):
        flowers(k * 3.15, -2.9, 0.75, 0.6, ("red", "yellow"), 12, k + 6)


def _round_hall(w, h, count, d, m):
    step = w / count
    wall(rect(w, h), 0.12, 0, 0, 0, m, [round_arch(step * 0.68, h * 0.78, -w / 2 + step * (i + 0.5)) for i in range(count)], soft=0.01)
    box(w, d, 0.08, 0, d / 2, h - 0.03, m, soft=0.02)
    box(w * 0.99, 0.05, h - 0.04, 0, d, 0, lamp("#cfc7b4", 0.7), soft=0)


def galata():
    """Istanbul: the tower of Galata above the roofs, and the red tram"""
    slab(rect(7.0, 6.0, 0, -3.2), 0.05, 0, mat("paving", 2.2))
    with at(-0.35, 0.95, 0.05):
        cyl(1.12, 0.3, m="stone_dark", n=48)
        cyl(0.98, 4.1, z=0.25, m="#cdb898", top=0.9, n=48)
        pick = random.Random(2)
        for i in range(46):  # single stones that are a little darker
            a, z = pick.uniform(3.2, 6.2), pick.uniform(0.5, 3.4)
            r = 0.985 - 0.02 * z
            box(0.2, 0.05, 0.1, math.cos(a) * r, math.sin(a) * r, z, pick.choice(("#bfa884", "#d9c7a8", "#b39b77")), math.degrees(a) + 90, 0.01)
        for row_, (z, w, h) in enumerate(((1.1, 0.16, 0.34), (2.0, 0.16, 0.34), (2.9, 0.18, 0.38))):
            for x, y, a in circle(0.95 - 0.018 * row_, 8, 0.2):
                with at(x, y, z, a + 90):
                    wall(round_arch(w, h), 0.05, 0, -0.03, 0, lamp("wood_dark", 3.0), soft=0)
        cyl(0.96, 0.12, z=3.62, m="stone_dark", n=48)
        for x, y, a in circle(0.92, 14):
            with at(x, y, 3.76, a + 90):
                wall(round_arch(0.26, 0.5), 0.05, 0, -0.04, 0, lamp("glass", 3.0), soft=0)
        cyl(1.12, 0.09, z=4.36, m="#cdb898", n=48)
        for x, y, a in circle(1.08, 22):
            cyl(0.02, 0.24, x, y, 4.44, "dark", n=6, soft=0)
        ring(1.08, 0.04, 0.04, 0, 0, 4.66, "dark", 48)
        cyl(0.78, 0.62, z=4.4, m="#d9c7a8", n=48)
        for x, y, a in circle(0.78, 12):
            with at(x, y, 4.5, a + 90):
                wall(round_arch(0.22, 0.42), 0.05, 0, -0.03, 0, lamp("glass", 4.0), soft=0)
        turned([(0.92, 0), (0.86, 0.06), (0.42, 0.88), (0.05, 1.62)], z=5.0, m="#5d7583", n=48)
        cyl(0.025, 0.4, z=6.55, m="gold", n=8, soft=0)
        ball(0.08, 0, 0, 6.95, "gold", detail=2)
    for x, y, turn, count, colors, floors in ((-2.75, 1.6, 78, 3, ("#e9b26a", "#d98f6b", "#f0dcb4"), 2), (2.35, 1.9, -84, 3, ("#8fb7bd", "#f0dcb4", "#d9836a"), 3), (-2.2, -1.35, 12, 2, ("#f0dcb4", "#c9d3b0"), 2), (2.5, -0.9, -14, 2, ("#e3a27a", "#f7efdf"), 2)):
        with at(x, y, 0.04, turn, 0.86):
            row(count, colors, "#b8573d", floors)
    way = [(-3.6, -2.75), (-1.2, -2.35), (1.2, -2.45), (3.6, -2.85)]
    ribbon(way, 0.95, 0.04, "#b9b0a0", 0.03)
    for s in (-0.15, 0.15):
        ribbon(way, 0.05, 0.06, "dark", 0.025, s)
    with at(0.45, -2.42, 0.08, -2, 1.05):  # the old tram
        box(1.5, 0.56, 0.28, 0, 0, 0.12, "red", soft=0.05)
        box(1.5, 0.56, 0.12, 0, 0, 0.38, "white", soft=0.02)
        box(1.4, 0.5, 0.34, 0, 0, 0.48, lamp("glass", 2.2), soft=0.02)
        for i in range(6):
            box(0.07, 0.54, 0.36, -0.7 + i * 0.28, 0, 0.47, "red", soft=0.01)
        box(1.6, 0.62, 0.1, 0, 0, 0.82, "white", soft=0.04)
        cable((0, 0, 0.9), (-0.35, 0, 1.3), "dark", 0.018)
        for sx in (-0.45, 0.45):
            box(0.4, 0.5, 0.14, sx, 0, 0, "dark", soft=0.04)
    for i, (x, y) in enumerate(((-0.4, -1.15), (1.2, -0.35), (-3.3, -0.2))):
        tree(x, y, 0.62, "round" if i else "plane", i)
    pick = random.Random(6)
    for i in range(6):  # gulls
        a = i * 1.05
        with at(-0.35 + math.cos(a) * (1.6 + 0.3 * (i % 2)), 0.9 + math.sin(a) * 1.2, 4.6 + 0.35 * (i % 3), pick.uniform(0, 360)):
            ball(0.07, 0, 0, 0, "white", (1.8, 0.8, 0.8), detail=1)
            for s in (-1, 1):
                slab([(0.06, 0), (-0.06, 0), (-0.09, s * 0.28), (0.0, s * 0.28)][:: s], 0.015, 0.02, "white")


def kappadokiya():
    """Turkey: balloons above the stone chimneys of Cappadocia"""
    pick = random.Random(11)
    slab(bay(7.6, 6.4, 0, -0.1, 7), 0.04, 0, "#e6cfa6")
    for i, (x, y, r, h) in enumerate(((-2.7, 2.2, 0.72, 2.5), (-1.45, 2.75, 0.62, 2.0), (-0.35, 1.9, 0.78, 2.9), (0.95, 2.65, 0.66, 2.2), (2.15, 2.1, 0.75, 2.6), (3.2, 2.7, 0.6, 1.8),
                                      (-2.95, 0.45, 0.55, 1.5), (1.45, 0.75, 0.6, 1.75), (2.95, 0.6, 0.55, 1.45), (-1.4, 0.55, 0.62, 1.85), (2.55, -1.2, 0.5, 1.25), (-3.0, -1.6, 0.52, 1.35))):
        m = ("#e9d0a3", "#f0dcb8", "#dfbf8d")[i % 3]
        turned([(r * 1.25, 0), (r * 0.95, h * 0.18), (r * 0.66, h * 0.5), (r * 0.42, h * 0.82), (r * 0.36, h)], x, y, 0, m, 32, 7, 0.08)
        ball(r * 0.62, x, y, h + r * 0.16, "#8a6a55", (1.0, 1.0, 0.72), 0.16, i % 6, 3)  # the hard stone on top protects it
        if i in (0, 2, 4, 7, 9, 11):  # people made rooms in them
            for k, (a, z) in enumerate(((-0.35, 0.18), (0.4, 0.42), (-0.1, 0.62))):
                rr = r * (0.95 - 0.62 * z) * 0.985
                with at(x + math.sin(a) * rr, y - math.cos(a) * rr, h * z, math.degrees(a)):
                    wall(arch(0.2, 0.34 if k else 0.5), 0.06, 0, -0.03, 0 if k else -h * z + 0.05, lamp("#4a3527", 3.0), soft=0)
    with at(-0.35, -1.75, 0, 6):  # a hotel in front of the cliff
        for x, w, h in ((-0.75, 1.3, 0.95), (0.55, 1.4, 1.3)):
            box(w, 0.95, h, x, 0, 0, "#efdcb6", soft=0.04)
            box(w * 1.04, 1.0, 0.08, x, 0, h, "#d9bc8a", soft=0.02)
            for i in range(3):
                wall(round_arch(0.24, 0.42), 0.05, x - w * 0.3 + i * w * 0.3, -0.5, h * 0.36, lamp("wood_dark", 2.6), soft=0)
    for x, y, z, size, m in ((-2.35, 0.2, 3.0, 0.92, "stripes"), (0.25, 0.75, 4.1, 0.8, "stripes_blue"), (2.6, -0.2, 2.9, 0.98, "stripes_gold"), (1.15, -2.0, 1.35, 0.84, "#d8483f"), (-1.35, 2.9, 5.0, 0.62, "#f7cf4d"), (3.1, 2.9, 4.6, 0.6, "turquoise")):
        balloon(x, y, z, size, m)
    for i in range(8):
        bush(pick.uniform(-3.4, 3.4), pick.uniform(-3.0, -0.4), 0.8, "#93995a", i)


# ─── Italy ───


def kolizey():
    """Rome: the Colosseum"""
    slab(bay(7.6, 6.4, 0, 0.0, 5, 48), 0.05, 0, mat("paving", 2.4))
    stone, light_, dark = "#e3c79b", "#f0dcb6", "#c9a878"
    count = 40

    def tier(rx, ry, z, h, i, deep=0.4, m=stone):
        a = 2 * math.pi * (i + 0.5) / count
        x, y = math.cos(a) * rx, math.sin(a) * ry
        turn = math.degrees(math.atan2(math.sin(a) / ry, math.cos(a) / rx)) + 90
        step = 2 * math.pi / count * math.hypot(rx * math.sin(a), ry * math.cos(a)) * 1.04
        with at(x, y, z, turn):
            wall(rect(round(step, 3), h), deep, 0, 0, 0, m, [round_arch(round(step * 0.56, 3), h * 0.74)], soft=0)
            box(step * 0.56, 0.05, h * 0.74, 0, deep * 0.8, 0, lamp("#7a5a3a", 1.1), soft=0)
            box(step * 1.02, deep + 0.09, 0.07, 0, deep / 2 - 0.02, h - 0.035, light_, soft=0)

    with at(0, 0.3, 0.04):
        for i in range(count):
            share = i / count  # 0 is on the right, and it goes over the back to the left
            outside = 0.02 < share < 0.6
            high = 4 if 0.06 < share < 0.53 else 3 if outside and share < 0.57 else 2 if outside else 0
            for f in range(min(high, 3)):
                tier(3.1, 2.55, f * 0.68, 0.68, i)
            if high == 4:  # the highest floor has small windows
                a = 2 * math.pi * (i + 0.5) / count
                turn = math.degrees(math.atan2(math.sin(a) / 2.55, math.cos(a) / 3.1)) + 90
                step = 2 * math.pi / count * math.hypot(3.1 * math.sin(a), 2.55 * math.cos(a)) * 1.04
                with at(math.cos(a) * 3.1, math.sin(a) * 2.55, 2.04, turn):
                    box(step, 0.38, 0.62, 0, 0.2, 0, stone, soft=0)
                    box(step * 1.02, 0.46, 0.08, 0, 0.19, 0.6, light_, soft=0)
                    if i % 2:
                        box(0.12, 0.05, 0.16, 0, -0.01, 0.22, "#5a4330", soft=0)
            for f in range(2):  # the ring inside of it
                tier(2.52, 2.02, f * 0.62, 0.62, i, 0.34, light_ if f else stone)
        oval = lambda rx, ry, first=0.0, last=1.0: [(math.cos(a) * rx, math.sin(a) * ry) for a in ((first + (last - first) * j / 60) * 2 * math.pi for j in range(61))]
        ribbon(oval(2.9, 2.35, 0.062, 0.525), 0.5, 2.67, light_, 0.07)  # the tops of the walls
        ribbon(oval(2.9, 2.35, 0.025, 0.595), 0.5, 2.0, light_, 0.07)
        ribbon(oval(2.35, 1.85), 0.44, 1.23, light_, 0.07)
        for k, z in enumerate((0.72, 0.58, 0.44, 0.3, 0.17)):  # where the people sat
            ribbon(oval(2.1 - k * 0.17, 1.62 - k * 0.15), 0.2, 0.02, (dark, "#d6b688")[k % 2], z)
        slab(oval(1.36, 0.95)[:-1], 0.06, 0.02, "#efdfb9")
        for i in range(7):  # the rooms under the floor
            x = -0.9 + i * 0.3
            box(0.07, 1.62 * math.sqrt(1 - (x / 1.3) ** 2), 0.07, x, 0, 0.05, "#b8905c", soft=0)
        box(2.1, 0.07, 0.09, 0, 0, 0.05, "#b8905c", soft=0)
    for i, (x, y) in enumerate(((-3.6, -1.7), (3.55, -1.6), (-2.6, -2.85), (2.6, -2.9), (3.6, 2.8), (-3.5, 2.9))):
        tree(x, y, 0.8, "cypress" if i % 3 else "plane", i) if i % 3 else tree(x, y, 0.62, "dark", i)


def piza():
    """Pisa: the leaning tower beside the cathedral"""
    m, shade = "#f6f1e4", "#ddd3bd"
    slab(bay(7.6, 6.4, 0, -0.1, 9), 0.03, 0, "#86b35c")
    with at(-1.55, -0.35, 0.02, 0, 1.0, 5.6):  # it leans to the right
        cyl(0.86, 0.72, m=m, n=48)
        for x, y, a in circle(0.86, 15):
            with at(x, y, 0.08, a + 90):
                wall(round_arch(0.27, 0.56), 0.04, 0, -0.03, 0, shade, soft=0)
        for f in range(6):
            z = 0.74 + f * 0.56
            cyl(0.62, 0.56, z=z, m="#e9dfca", n=40, soft=0)
            cyl(0.86, 0.07, z=z - 0.02, m=m, n=48, soft=0.01)
            for x, y, a in circle(0.8, 20):
                cyl(0.032, 0.36, x, y, z + 0.05, m, n=8, soft=0)
            ring(0.8, 0.09, 0.13, 0, 0, z + 0.4, m, 48)
            for x, y, a in circle(0.622, 8, f * 0.4):
                if y < 0.2:
                    with at(x, y, z + 0.08, a + 90):
                        box(0.13, 0.03, 0.27, 0, 0, 0, lamp("wood_dark", 2.4), soft=0)
        cyl(0.86, 0.08, z=4.1, m=m, n=48)
        cyl(0.6, 0.66, z=4.16, m=m, n=40)
        for x, y, a in circle(0.6, 8, 0.39):
            with at(x, y, 4.24, a + 90):
                wall(round_arch(0.27, 0.5), 0.04, 0, -0.03, 0, lamp("wood_dark", 3.0), soft=0)
        cyl(0.66, 0.08, z=4.8, m=m, n=40)
        flag(0, 0, 0.8, "red", 4.86, 0.8)
    with at(1.45, 1.2, 0.02, -7):  # the cathedral
        box(3.2, 1.7, 1.25, 0.3, 0, 0, m, soft=0.03)
        for i in range(4):
            box(3.22, 1.72, 0.06, 0.3, 0, 0.22 + i * 0.3, "#b9c0bd", soft=0)
        with at(0.3, 0, 1.24):
            _gable(3.25, 1.8, 0.5, 0, "#b9907a")
        with at(0.55, -0.1):
            box(1.2, 2.7, 1.3, m=m, soft=0.03)
            with at(turn=90):
                _gable(2.75, 1.3, 0.42, 1.3, "#b9907a")
            cyl(0.6, 0.5, z=1.62, m=m, n=8, soft=0.02)
            turned([(0.66, 0), (0.58, 0.3), (0.36, 0.62), (0.05, 0.86)], z=2.1, m="#8ea7a0", n=8 * 5)
            ball(0.07, 0, 0, 3.02, "gold", detail=2)
            for i in range(3):
                wall(round_arch(0.22, 0.6), 0.04, -0.36 + i * 0.36, -1.38, 0.15, lamp("wood_dark" if i == 1 else "glass", 2.0), soft=0)
        for i in range(7):
            if abs(-1.05 + i * 0.44 - 0.55) > 0.66:
                wall(round_arch(0.2, 0.46), 0.04, -1.05 + i * 0.44, -0.88, 0.3, lamp("glass", 2.0), soft=0)
    with at(2.6, -1.75, 0.02):  # the round house where children are baptised
        cyl(0.82, 0.95, m=m, n=40)
        for x, y, a in circle(0.82, 14):
            with at(x, y, 0.1, a + 90):
                wall(round_arch(0.22, 0.62), 0.04, 0, -0.03, 0, shade, soft=0)
        turned([(0.86, 0), (0.8, 0.28), (0.52, 0.72), (0.14, 1.0), (0.1, 1.12)], z=0.93, m="#d98a5b", n=40)
        ball(0.09, 0, 0, 2.12, "gold", detail=2)
    ribbon([(-3.7, -2.35), (-1.6, -2.15), (0.6, -2.55), (3.6, -3.0)], 0.6, 0.02, mat("paving", 1.4), 0.025)
    for i, (x, y) in enumerate(((-3.3, 1.7), (-3.0, 2.6), (3.6, 0.0), (-3.4, -1.2), (0.7, -1.35))):
        tree(x, y, 0.72, "cypress" if i < 4 else "light", i)


def venetsiya():
    """Venice: houses beside a canal, a bridge of white stone and gondolas"""
    slab([(-3.8, -3.0), (3.8, -3.3), (3.8, 1.2), (0.95, 1.2), (0.95, 3.6), (-0.85, 3.6), (-0.85, 1.2), (-3.8, 1.2)], 0.04, 0, water_material())
    colors = ("#e2875f", "#f0c987", "#d96f56", "#f3e0bd", "#e8a86a", "#cf6a4c")
    for k, (x0, y0, count) in enumerate(((-3.3, 1.75, 3), (1.45, 1.75, 3))):
        slab(rect(3.0 if k else 3.05, 2.1, x0 + 1.02, y0 - 0.95), 0.16, 0, "stone")
        for i in range(count):
            x, h = x0 + i * 1.02 + (0.1 if k else 0), (1.85, 2.3, 1.65, 2.1, 1.75, 2.35)[i + k * 3]
            with at(x, y0 + 0.2, 0.14):
                box(0.98, 1.5, h, m=colors[i + k * 3], soft=0.02)
                _roof(1.12, 1.66, 0.42, h, "#b8573d")
                for f in range(int(h / 0.7)):
                    for j in (-0.27, 0.27) if f else (-0.3, 0, 0.3):
                        wall(arch(0.2, 0.42), 0.05, j, -0.78, 0.12 + f * 0.7, "white", soft=0)
                        wall(arch(0.14, 0.35), 0.05, j, -0.8, 0.12 + f * 0.7, lamp("glass" if f else "wood_dark", 2.6), soft=0)
                    if f == 1:
                        box(0.72, 0.16, 0.05, 0, -0.84, 0.76, "white", soft=0.01)
    # The bridge, on which there are shops
    with at(0.05, -0.2, 0.04):
        count = 14
        span = [(-1.95 + 3.9 * i / count, 1.12 * math.sin(math.pi * i / count) ** 0.75) for i in range(count + 1)]
        top = [(x, z + 0.34) for x, z in span]
        for y in (-0.62, 0.42):
            wall([(-2.35, 0)] + [(x * 0.82, z * 0.8) for x, z in span][:] + [(2.35, 0), (2.35, 0.3)] + top[::-1] + [(-2.35, 0.3)], 0.2, 0, y, 0, "white", soft=0.01)
        for (xa, za), (xb, zb) in zip(top, top[1:]):
            box(math.hypot(xb - xa, zb - za) * 1.04, 0.9, 0.06, (xa + xb) / 2, 0, (za + zb) / 2 - 0.1, "#e9e2d2", soft=0, tilt=(0, -math.degrees(math.atan2(zb - za, xb - xa))))
        for s in (-1, 1):
            for i in range(3):
                x = s * (0.42 + i * 0.42)
                z = 0.3 + 1.12 * math.sin(math.pi * (x + 1.95) / 3.9) ** 0.75
                wall(rect(0.38, 0.5), 0.6, x, -0.28, z, "white", [round_arch(0.24, 0.4)], soft=0)
                box(0.3, 0.1, 0.4, x, 0.0, z, lamp("wood", 2.0), soft=0)
                box(0.44, 0.76, 0.08, x, 0.02, z + 0.5, "#b8573d", soft=0.02)
        wall(rect(0.5, 0.85), 0.7, 0, -0.33, 1.38, "white", [round_arch(0.34, 0.68)], soft=0)
        with at(0, 0.02, 2.2):
            _gable(0.62, 0.84, 0.24, 0, "#b8573d")

    def gondola_boat(x, y, turn, size=1.0):
        with at(x, y, 0.05, turn, size):
            hull = [(-1.1, 0), (-0.6, -0.15), (0.0, -0.19), (0.6, -0.15), (1.15, 0), (0.6, 0.15), (0, 0.19), (-0.6, 0.15)]
            slab(hull, 0.16, 0.0, "#22292d", soft=0.03)
            slab([(px * 0.7, py * 0.6) for px, py in hull], 0.02, 0.16, "red")
            for s in (-1, 1):
                cable((s * 1.0, 0, 0.1), (s * 1.3, 0, 0.46), "#22292d", 0.045)
            box(0.04, 0.03, 0.24, 1.32, 0, 0.4, "steel", soft=0)
            box(0.34, 0.24, 0.2, -0.12, 0, 0.16, "gold", soft=0.05)

    gondola_boat(-1.6, -1.65, 8, 1.15)
    gondola_boat(1.55, -2.3, -14, 1.1)
    gondola_boat(0.05, 1.9, 92, 0.8)
    for i, (x, y) in enumerate(((-3.2, -0.9), (-2.95, -1.15), (2.75, -0.95), (3.0, -1.2), (3.25, -0.9), (-3.5, -1.2))):
        for k in range(6):
            cyl(0.05, 0.2, x, y, k * 0.2, "white" if k % 2 else ("red" if i % 2 else "cobalt"), n=10, soft=0)
        ball(0.07, x, y, 1.22, "gold", detail=1)


# ─── France ───


def eyfel():
    """Paris: the Eiffel Tower"""
    m, dark = "#a5744c", "#8d6240"
    plaza(5.6, 5.0, 0, -0.1)
    with at(0, 0.35, 0.1):
        wide = lambda z: 1.62 * math.exp(-z * 0.5) + 0.05  # how far the legs stand from the middle
        heights = [0, 0.4, 0.8, 1.2, 1.62, 2.05, 2.5, 2.95, 3.45, 4.0, 4.6, 5.25, 6.0, 6.8]
        for sx in (-1, 1):
            for sy in (-1, 1):
                for z0, z1 in zip(heights, heights[1:]):
                    a, b = wide(z0), wide(z1)
                    if z0 >= 3.45:  # from here the four legs are one
                        cable((sx * a, sy * a, z0), (sx * b, sy * b, z1), m, 0.055)
                        cable((sx * a, sy * a, z0), (-sx * b, sy * b, z1), dark, 0.018)
                        cable((sy * a, sx * a, z0), (sy * b, -sx * b, z1), dark, 0.018)
                        continue
                    t0, t1 = 0.4 * a, 0.4 * b  # how thick a leg is
                    corner = lambda q, t, z, i, j: (sx * (q - t * i), sy * (q - t * j), z)
                    for i, j in ((0, 0), (0, 1), (1, 0), (1, 1)):
                        cable(corner(a, t0, z0, i, j), corner(b, t1, z1, i, j), m, 0.05)
                    for (i, j), (k, l) in (((0, 0), (1, 0)), ((1, 0), (0, 0)), ((0, 0), (0, 1)), ((0, 1), (0, 0))):
                        cable(corner(a, t0, z0, i, j), corner(b, t1, z1, k, l), dark, 0.018)
                        cable(corner(b, t1, z1, i, j), corner(b, t1, z1, k, l), m, 0.022)
                box(0.86, 0.86, 0.16, sx * 1.36, sy * 1.36, 0, "stone", soft=0.03)
        for s in range(4):  # the arches between the legs
            with at(turn=s * 90):
                for r in (0.94, 0.84):
                    points = [(math.cos(math.pi * i / 16) * r, 0.3 + math.sin(math.pi * i / 16) * r * 1.22) for i in range(17)]
                    for (xa, za), (xb, zb) in zip(points, points[1:]):
                        cable((xa, 0.04 - wide(za), za), (xb, 0.04 - wide(zb), zb), m, 0.034)
        for z, w, h in ((1.58, 1.62, 0.2), (3.38, 0.76, 0.17), (6.75, 0.36, 0.22)):
            box(w, w, h, 0, 0, z, m, soft=0.02)
            box(w * 1.012, w * 1.012, 0.07, 0, 0, z + h * 0.4, lamp("#e3b56a", 4.0), soft=0)
        cyl(0.13, 0.32, z=6.95, m=m, top=0.1, n=16)
        cyl(0.03, 0.7, z=7.25, m=dark, top=0.012, n=8, soft=0)
        ball(0.06, 0, 0, 7.3, lamp("yellow", 30.0), detail=1)
    for k in (-1, 1):
        flowers(k * 2.05, -2.05, 1.2, 0.7, ("red", "white", "yellow"), 18, k + 3)
        for i in range(4):
            tree(k * 3.25, 2.2 - i * 1.45, 0.72, "round" if i % 2 else "dark", i + k + 1)
    box(1.35, 1.5, 0.03, 0, -2.3, 0.09, "#86b35c", soft=0)
    with at(-1.35, -2.95, 0.08, 6):  # a cafe
        for x, cloth in ((0, "stripes"), (0.75, "stripes_blue")):
            cyl(0.025, 0.72, x, 0, 0, "white", n=6, soft=0)
            turned([(0.42, 0), (0.22, 0.12), (0.02, 0.2)], x, 0, 0.62, mat(cloth, 0.7), 24)
            cyl(0.2, 0.03, x, 0, 0.3, "white", n=20, soft=0)
    street_lamp(1.05, -2.85, 0.05)


def zafar():
    """Paris: the Arc de Triomphe in the middle of its star of streets"""
    cyl(3.3, 0.06, m="#c9c2b4", n=72, soft=0)
    for i in range(8):  # the streets begin here
        a = math.radians(i * 45 + 22.5)
        ribbon([(math.cos(a) * 2.6, math.sin(a) * 2.6), (math.cos(a) * 3.75, math.sin(a) * 3.75)], 0.85, 0.0, "#b9b3a7", 0.05)
    ring(2.62, 1.0, 0.05, 0, 0, 0.03, "#aba69c", 72)
    for i in range(24):
        a = i * math.pi / 12
        box(0.26, 0.05, 0.012, math.cos(a) * 2.62, math.sin(a) * 2.62, 0.08, "white", i * 15 + 90, 0)
    cyl(1.98, 0.1, z=0.03, m=mat("paving", 1.8), n=64)
    stone, light_, dark = "#e6d9bd", "#f3ead4", "#cbbd9e"
    with at(0, 0.1, 0.12, 0, 0.98):
        hole, side = round_arch(1.12, 2.15), round_arch(0.62, 1.32)
        with at(0, -0.72):
            wall(rect(3.0, 2.75), 0.5, 0, 0, 0, stone, [hole], soft=0.02)
        with at(0, 0.22):
            wall(rect(3.0, 2.75), 0.5, 0, 0, 0, stone, [hole], soft=0.02)
        for s in (-1, 1):
            with at(s * 1.5, 0, 0, s * 90):
                wall(rect(1.44, 2.75), 0.9, 0, 0, 0, stone, [side], soft=0.02)
        box(1.1, 1.3, 0.55, 0, 0, 2.18, dark, soft=0)
        box(3.2, 1.65, 0.16, 0, 0, 2.7, light_, soft=0.03)
        box(3.02, 1.46, 0.62, 0, 0, 2.86, stone, soft=0.02)
        box(3.16, 1.6, 0.14, 0, 0, 3.46, light_, soft=0.03)
        for i in range(13):
            cyl(0.1, 0.05, -1.38 + i * 0.23, -0.74, 3.14, light_, n=14, tilt=(90, 0), soft=0)
        box(3.05, 0.05, 0.2, 0, -0.74, 2.42, light_, soft=0.01)
        for i in range(16):
            box(0.09, 0.04, 0.12, -1.42 + i * 0.19, -0.77, 2.46, dark, soft=0.01)
        for s in (-1, 1):  # people of stone, only hinted at
            box(0.66, 0.16, 0.12, s * 1.03, -0.78, 0.46, light_, soft=0.02)
            for x, h, y in ((0, 0.62, -0.77), (-0.2, 0.44, -0.8), (0.2, 0.46, -0.8), (-0.1, 0.36, -0.84), (0.1, 0.34, -0.84)):
                cyl(0.075, h, s * 1.03 + x, y, 0.57, light_, top=0.05, n=12, soft=0.02)
                ball(0.06, s * 1.03 + x, y, 0.61 + h, light_, detail=2)
            box(0.66, 0.05, 0.42, s * 1.03, -0.75, 1.78, light_, soft=0.01)
            for i in range(5):
                cyl(0.035, 0.2, s * 1.03 - 0.23 + i * 0.115, -0.79, 1.85, dark, top=0.025, n=8, soft=0)
                ball(0.035, s * 1.03 - 0.23 + i * 0.115, -0.79, 2.08, dark, detail=1)
        turned([(0.13, 0), (0.17, 0.1), (0.1, 0.22), (0.01, 0.34)], 0, -0.25, 0.02, lamp("apricot", 22.0, "#ff8a3c"), 12)
    for i, (a, m) in enumerate(((-150, "red"), (-105, "yellow"), (-62, "white"), (-20, "cobalt"), (30, "turquoise"), (120, "white"), (165, "red"))):
        t = math.radians(a)
        r = 2.38 if i % 2 else 2.86
        car(math.cos(t) * r, math.sin(t) * r, a + 90, m, 0.66)
    for i in range(8):
        a = math.radians(i * 45)
        tree(math.cos(a) * 3.62, math.sin(a) * 3.62, 0.62, "round" if i % 2 else "light", i)


def mon():
    """Normandy: Mont-Saint-Michel, an island at high tide"""
    slab(bay(7.8, 6.8, 0, 0.1, 13, 48), 0.02, 0, "#e3d3ab")
    slab(bay(7.1, 6.0, 0, 0.15, 13, 48), 0.035, 0, water_material())
    pick = random.Random(7)
    with at(0, 0.55, 0.0):
        turned([(2.45, 0), (2.32, 0.18), (2.0, 0.55), (1.6, 1.05), (1.2, 1.55), (1.0, 1.72), (0.05, 1.75)], m="#8f9a6a", n=48, ribs=9, depth=0.07)
        for i in range(15):
            a = i * 0.42 + 0.2
            rock(math.cos(a) * 2.3, math.sin(a) * 2.3, pick.uniform(0.22, 0.38), "#9a9184", i)
        stone, roof = "#d9c7a3", "#6d7b86"
        ring(2.42, 0.22, 0.62, 0, 0, 0, stone, 56)  # the wall around the town
        for x, y, a in circle(2.42, 9, 0.17):
            if y < 1.2:
                cyl(0.27, 0.86, x, y, 0, stone, n=20)
                turned([(0.32, 0), (0.02, 0.42)], x, y, 0.85, roof, 20)
        for k, (r, z, count, size) in enumerate(((2.02, 0.42, 15, 0.52), (1.6, 0.98, 11, 0.48), (1.26, 1.42, 7, 0.42))):
            for i in range(count):  # houses climb up to the church
                a = math.pi * (1.02 + 0.98 * i / (count - 1)) + 0.04 * (k % 2)
                with at(math.cos(a) * r, math.sin(a) * r, z - 0.16, math.degrees(a) + 90, size):
                    cottage(1.2, 0.95, 0.95 + 0.22 * ((i * 5 + k) % 3), ("#efe2c6", "#e0c9a0", "#f6eedd")[(i + k) % 3], roof, 0.75, "wood", 2, 1, (i + k) % 2 == 0)
        for i in range(9):
            a = 0.35 + i * 0.3
            tree(math.cos(a) * 1.75, math.sin(a) * 1.75, 0.5, "dark" if i % 2 else "round", i, 0.75)
        with at(0, 0.05, 1.6):  # the abbey
            box(2.0, 1.0, 0.75, 0, 0, 0, stone, soft=0.03)
            for i in range(6):
                box(0.12, 0.16, 0.8, -0.85 + i * 0.34, -0.52, 0, "#c9b48c", soft=0.01)
                if i < 5:
                    box(0.1, 0.04, 0.34, -0.68 + i * 0.34, -0.51, 0.26, lamp("glass", 2.8), soft=0)
            box(1.75, 0.55, 0.62, 0, 0.05, 0.7, stone, soft=0.02)
            with at(0, 0.05, 1.3):
                _gable(1.8, 0.62, 0.36, 0, roof)
            box(0.44, 0.44, 1.0, 0.05, 0.05, 0.95, stone, soft=0.02)
            for s in range(4):
                with at(0.05, 0.05, 1.5, s * 90):
                    wall(round_arch(0.16, 0.32), 0.03, 0, -0.235, 0, lamp("wood_dark", 3.0), soft=0)
            turned([(0.3, 0), (0.12, 0.5), (0.015, 1.35)], 0.05, 0.05, 1.93, roof, 8)
            ball(0.06, 0.05, 0.05, 3.3, "gold", detail=2)
    way = [(1.3, -1.8), (1.75, -2.4), (2.3, -2.95), (3.1, -3.45)]  # the way to the land
    ribbon(way, 0.42, 0.0, "#d9cba8", 0.1)
    for i, (x, y, turn) in enumerate(((-2.6, -2.2, 14), (3.0, 0.4, -20))):
        boat(x, y, turn, "white", ("cobalt", "red")[i])
    for i in range(5):
        sheep(-0.7 + i * 0.42, -3.15 - 0.16 * (i % 2), i * 70, 0.7)


# ─── England ───


def big_ben():
    """London: Big Ben and the Houses of Parliament, with a red bus"""
    stone, dark, roof = "#dcc08a", "#c6a568", "#5f7480"
    slab(rect(7.2, 3.9, 0, -0.9), 0.06, 0, mat("paving", 2.2))
    with at(-1.75, 0.35, 0.05):
        box(1.0, 1.0, 3.75, m=stone, soft=0.03)
        for x in (-0.47, 0.47):
            for y in (-0.47, 0.47):
                box(0.15, 0.15, 5.0, x, y, 0, dark, soft=0.02)
                cyl(0.1, 0.42, x, y, 5.0, roof, top=0.0, n=8, soft=0)
        for s in range(4):
            with at(turn=s * 90):
                for i in range(3):
                    for f in range(5):
                        box(0.13, 0.04, 0.42, -0.24 + i * 0.24, -0.505, 0.3 + f * 0.66, lamp("glass", 2.2) if f % 2 else dark, soft=0)
                box(1.12, 0.12, 0.1, 0, -0.5, 3.7, "gold", soft=0.02)
                box(1.08, 0.08, 1.12, 0, -0.5, 3.82, stone, soft=0.02)
                cyl(0.43, 0.05, 0, -0.545, 4.38, "gold", n=40, tilt=(90, 0), soft=0)
                cyl(0.385, 0.06, 0, -0.55, 4.38, lamp("white", 1.6, "#fff1cf"), n=40, tilt=(90, 0), soft=0)
                for i in range(12):
                    a = i * math.pi / 6
                    box(0.03, 0.02, 0.07 if i % 3 else 0.11, math.sin(a) * 0.32, -0.62, 4.38 + math.cos(a) * 0.32 - 0.04, "dark", soft=0)
                cable((0, -0.63, 4.38), (0.0, -0.63, 4.66), "dark", 0.02)
                cable((0, -0.63, 4.38), (0.17, -0.63, 4.48), "dark", 0.024)
        box(1.14, 1.14, 0.12, 0, 0, 4.93, "gold", soft=0.02)
        cyl(0.76, 0.5, z=5.03, m=roof, top=0.5, n=4, turn=45, soft=0)
        box(0.66, 0.66, 0.34, 0, 0, 5.52, lamp("gold", 2.0), soft=0.02)
        cyl(0.52, 1.15, z=5.84, m=roof, top=0.03, n=4, turn=45, soft=0)
        ball(0.07, 0, 0, 7.05, "gold", detail=2)
    with at(1.35, 0.9, 0.05):  # the parliament
        box(4.6, 1.5, 1.55, 0, 0, 0, stone, soft=0.03)
        with at(0, 0, 1.52):
            _gable(4.55, 1.35, 0.5, 0, roof)
        for i in range(12):
            x = -2.2 + i * 0.4
            box(0.1, 0.16, 1.75, x, -0.78, 0, dark, soft=0.01)
            cyl(0.075, 0.28, x, -0.78, 1.75, stone, top=0.0, n=6, soft=0)
            if i < 11:
                for f in range(2):
                    wall(arch(0.2, 0.5), 0.04, x + 0.2, -0.77, 0.18 + f * 0.7, lamp("glass", 2.2), soft=0)
        for x, h in ((0.1, 2.6), (2.1, 3.2)):
            box(0.62, 0.62, h, x, 0.35, 0, stone, soft=0.02)
            for sx in (-0.27, 0.27):
                for sy in (-0.27, 0.27):
                    cyl(0.07, 0.4, x + sx, 0.35 + sy, h, roof, top=0.0, n=6, soft=0)
        flag(2.1, 0.35, 0.9, "red", 3.2)
    slab([(-3.8, 1.95), (3.8, 1.95), (3.8, 3.5), (-3.8, 3.3)], 0.05, 0, water_material())  # the Thames
    boat(-1.2, 2.7, 6, "white", "cobalt")
    ribbon([(-3.6, -1.6), (3.6, -1.9)], 1.15, 0.03, "#7d8388", 0.05)
    for i in range(8):
        box(0.4, 0.05, 0.012, -3.2 + i * 0.9, -1.62 - i * 0.037, 0.08, "white", -2.4, 0)
    bus(-0.35, -1.45, -2.4, "red", 1.12)
    with at(1.95, -2.12, 0.05, 177.6):
        box(0.95, 0.44, 0.24, 0, 0, 0.12, "dark", soft=0.07)  # a black cab
        box(0.6, 0.4, 0.24, 0.05, 0, 0.32, "#2b3439", soft=0.08)
        box(0.5, 0.415, 0.12, 0.05, 0, 0.38, lamp("glass", 2.0), soft=0.01)
        for sx in (-0.29, 0.3):
            for sy in (-0.23, 0.16):
                cyl(0.1, 0.07, sx, sy + 0.07, 0.1, "dark", n=16, tilt=(90, 0), soft=0)
    with at(-2.75, -2.65, 0.04):  # a telephone box
        box(0.42, 0.42, 1.0, m="red", soft=0.03)
        for s in range(4):
            with at(turn=s * 90):
                box(0.28, 0.03, 0.62, 0, -0.21, 0.2, lamp("glass", 2.4), soft=0)
                for k in range(3):
                    box(0.28, 0.035, 0.025, 0, -0.213, 0.34 + k * 0.15, "red", soft=0)
        turned([(0.24, 0), (0.2, 0.08), (0.02, 0.13)], z=0.99, m="red", n=24)
    for i, (x, y, kind) in enumerate(((3.3, -2.9, "round"), (0.7, -2.95, "dark"), (-3.4, -0.6, "round"))):
        tree(x, y, 0.72, kind, i)
    street_lamp(-1.6, -2.55, 0.04)
    street_lamp(2.2, -2.75, 0.04)


def tauer():
    """London: Tower Bridge over the Thames"""
    slab([(-4.0, -2.6), (4.0, -2.9), (4.0, 2.9), (-4.0, 2.6)], 0.04, 0, water_material())
    stone, roof, blue = "#e3d3b0", "#5f7480", "#4f9fc0"
    with at(0, 0.1, 0.03, 8):
        for s in (-1, 1):
            with at(s * 1.35):
                box(1.15, 1.7, 0.42, m="stone_dark", soft=0.1)
                box(0.95, 1.05, 2.6, 0, 0, 0.3, stone, soft=0.03)
                for x in (-0.46, 0.46):
                    for y in (-0.5, 0.5):
                        cyl(0.14, 3.1, x, y, 0.3, stone, n=8, soft=0.01)
                        cyl(0.15, 0.62, x, y, 3.38, roof, top=0.01, n=8, soft=0)
                        ball(0.035, x, y, 4.02, "gold", detail=1)
                for y, t in ((-0.54, 0), (0.54, 180)):
                    with at(0, y, 0, t):
                        for f in range(3):
                            for i in range(2):
                                wall(arch(0.18, 0.4), 0.05, -0.15 + i * 0.3, -0.02, 1.25 + f * 0.55, lamp("glass", 2.6), soft=0)
                        box(0.8, 0.05, 0.08, 0, 0, 1.12, "white", soft=0)
                cyl(0.66, 0.95, z=2.88, m=roof, top=0.12, n=4, turn=45, soft=0)
                cyl(0.03, 0.4, z=3.8, m="gold", n=8, soft=0)
            box(1.5, 0.95, 0.1, s * 2.55, 0, 0.68, "#c9ccc8", soft=0.02)  # the road to the towers
            box(0.72, 1.15, 1.35, s * 3.45, 0, 0, stone, soft=0.03)
            box(0.8, 1.23, 0.12, s * 3.45, 0, 1.33, "white", soft=0.02)
            for y in (-0.46, 0.46):  # the chains
                points = [(s * (1.72 + 1.5 * t), y, 1.0 + 1.5 * (1 - t) ** 2.2) for t in (i / 8 for i in range(9))]
                for a, b in zip(points, points[1:]):
                    cable(a, b, blue, 0.05)
                for i in range(1, 8):
                    x, _, z = points[i]
                    cable((x, y, 0.75), (x, y, z), "white", 0.016)
                cable((s * 1.75, y, 0.8), (s * 3.2, y, 0.8), blue, 0.035)
            with at(s * 0.86, 0, 0.72, 0 if s < 0 else 180, 1.0, -26):  # the road opens for the ships
                box(0.95, 0.92, 0.09, 0.42, 0, 0, "#c9ccc8", soft=0.01)
                for y in (-0.45, 0.45):
                    box(0.95, 0.05, 0.16, 0.42, y, 0.02, blue, soft=0.01)
        for y in (-0.3, 0.3):  # the two ways high above
            box(1.8, 0.22, 0.3, 0, y, 2.45, "white", soft=0.02)
            box(1.8, 0.24, 0.1, 0, y, 2.55, lamp("glass", 2.4), soft=0)
            for i in range(6):
                cable((-0.88 + i * 0.3, y - 0.125, 2.44), (-0.6 + i * 0.3, y - 0.125, 2.76), blue, 0.016)
    with at(0.1, -1.75, 0.05, 4, 1.15):  # a ship on the river
        hull = [(-1.15, 0), (-0.9, -0.27), (0.75, -0.27), (1.25, 0), (0.75, 0.27), (-0.9, 0.27)]
        slab(hull, 0.3, 0, "cobalt", soft=0.04)
        slab([(x * 0.93, y * 0.85) for x, y in hull], 0.03, 0.3, "white")
        box(1.05, 0.36, 0.26, -0.1, 0, 0.31, "white", soft=0.03)
        box(1.0, 0.375, 0.12, -0.1, 0, 0.38, lamp("glass", 2.4), soft=0)
        cyl(0.09, 0.32, -0.35, 0, 0.56, "red", n=16)
    boat(2.6, 1.55, -10, "yellow", "red")
    boat(-2.3, 1.7, 12, "white", "turquoise")
    for i, (x, y) in enumerate(((-3.5, -3.25), (-2.3, -3.2), (2.4, -3.4), (3.5, -3.3), (3.4, 3.2), (-3.3, 3.1))):
        tree(x, y, 0.7, "round" if i % 2 else "dark", i)


def stounhenj():
    """England: Stonehenge, a circle of stones that is more than four thousand years old"""
    cyl(3.45, 0.05, m="#7ca352", n=64, soft=0)
    ring(3.2, 0.32, 0.09, 0, 0, 0.0, "#94b866", 64)
    pick = random.Random(8)
    colors = ("#a9a59b", "#b8b3a7", "#9b978e")

    def stone(w, d, h, x, y, z, turn, i, lying=False):
        with at(x, y, z, turn):
            box(w, d, h, 0, 0, 0, colors[i % 3], pick.uniform(-3, 3), 0.09, tilt=(pick.uniform(-2, 2), pick.uniform(-2, 2)) if not lying else (0, 0))

    count = 18
    points = circle(2.45, count, 0.1)
    standing = [i not in (3, 8, 9, 13) for i in range(count)]
    for i, (x, y, a) in enumerate(points):
        if standing[i]:
            stone(0.52, 0.34, 1.35, x, y + 0.2, 0.02, a + 90, i)
            j = (i + 1) % count
            if standing[j] and i not in (6, 15):  # stones lie over them
                nx, ny, _ = points[j]
                stone(0.94, 0.36, 0.27, (x + nx) / 2, (y + ny) / 2 + 0.2, 1.35, (a + points[j][2] + (360 if j == 0 else 0)) / 2 + 90, i + 1, True)
        else:
            with at(x * 0.95, y * 0.95 + 0.2, 0.0, a + pick.uniform(-30, 30)):
                box(1.05, 0.42, 0.3, 0, 0, 0, colors[i % 3], 0, 0.1)
    for a in (90, 25, 155, -35, 215):  # the five great gates inside
        t = math.radians(a)
        with at(math.cos(t) * 1.25, math.sin(t) * 1.2 + 0.25, 0, a + 90):
            h = 1.95 if a == 90 else 1.7
            for k in (-0.36, 0.36):
                stone(0.44, 0.36, h, k, 0, 0, 0, a % 3)
            stone(1.28, 0.4, 0.3, 0, 0, h, 0, 1, True)
    box(0.95, 0.42, 0.18, 0, 0.1, 0.03, colors[0], 8, 0.06)
    for i, (x, y, t) in enumerate(((-2.75, -2.95, 10), (-2.15, -3.2, 60), (2.35, -3.05, 190), (2.95, -2.75, 150), (3.35, -3.2, 30))):
        sheep(x, y, t, 1.0)
    for i in range(8):
        a = i * 0.785 + 0.3
        bush(math.cos(a) * 3.7, math.sin(a) * 3.4, 0.7, "leaf_light", i)


# ─── Scotland ───


def edinburg():
    """Edinburgh: the castle on its rock"""
    pick = random.Random(5)
    dark = ("#7f7a70", "#8f897d", "#757067")
    turned([(3.3, 0), (3.1, 0.4), (2.75, 1.0), (2.55, 1.45), (2.4, 1.6), (0.05, 1.65)], 0, 0.75, 0, "#857f74", 56, 13, 0.09)
    for i in range(24):  # steep cliffs
        a = math.pi * (0.95 + 1.1 * i / 23)
        r = pick.uniform(2.65, 3.05)
        ball(0.52, math.cos(a) * r, 0.75 + math.sin(a) * r * 0.98, 0.35, dark[i % 3], (0.85, 0.85, pick.uniform(1.5, 2.5)), 0.4, i % 6, 2)
    for i in range(16):
        a = math.pi * (1.0 + i / 15)
        bush(math.cos(a) * 3.35, 0.65 + math.sin(a) * 3.3, 1.1, "leaf_dark" if i % 2 else "leaf", i)
    stone, light_, roof = "#c3b8a4", "#d6ccb8", "#5d6a72"
    with at(0, 0.75, 1.6):
        ring(2.32, 0.26, 0.5, 0, 0, 0, stone, 56)
        for x, y, a in circle(2.32, 30):
            box(0.24, 0.28, 0.15, x, y, 0.5, stone, a + 90, 0.02)
        with at(-1.45, -1.25):  # the round battery
            cyl(0.82, 0.95, m=stone, n=40)
            for x, y, a in circle(0.76, 12):
                box(0.2, 0.2, 0.18, x, y, 0.94, light_, a + 90, 0.02)
        for x, y, w, d, h, floors in ((-0.75, 0.35, 1.7, 0.95, 0.72, 2), (1.05, 0.55, 1.75, 0.9, 0.8, 2), (0.15, -0.75, 1.3, 0.8, 0.62, 1), (1.45, -0.65, 1.0, 0.85, 0.62, 2)):
            with at(x, y, 0, pick.uniform(-7, 7)):
                cottage(w, d, h, light_ if floors == 2 else stone, roof, 0.55, "wood_dark", 4 if w > 1.5 else 3, floors, True, "#efe8d8")
        with at(0.2, 0.95):  # the clock tower
            box(0.72, 0.72, 2.35, m=stone, soft=0.03)
            for x in (-0.34, 0.34):
                for y in (-0.34, 0.34):
                    cyl(0.13, 2.75, x, y, 0, light_, n=12)
                    turned([(0.16, 0), (0.01, 0.4)], x, y, 2.74, roof, 12)
            cyl(0.22, 0.05, 0, -0.38, 1.95, lamp("white", 2.0), n=24, tilt=(90, 0), soft=0)
            flag(0, 0, 1.35, "cobalt", 2.3, 1.1)
        with at(-0.85, -1.95):  # the gate
            box(1.05, 0.55, 0.95, m=stone, soft=0.03)
            wall(round_arch(0.45, 0.68), 0.05, 0, -0.3, 0, lamp("wood_dark", 2.0), soft=0)
            for k in (-0.55, 0.55):
                cyl(0.23, 1.2, k, -0.05, 0, light_, n=20)
                turned([(0.27, 0), (0.02, 0.36)], k, -0.05, 1.2, roof, 20)
    for i in range(11):  # the way up
        t = i / 10
        box(0.62, 0.26, 0.16, -0.75 - 0.35 * math.sin(t * 3), -3.35 + 1.75 * t, 0.02 + 1.5 * t ** 0.8, "#cfc3ab", 8, 0.02)
    tree(2.9, -2.6, 0.75, "dark", 1)
    tree(-2.9, -2.7, 0.75, "pine", 2)


def lox_ness():
    """Scotland: Loch Ness with the ruin of Urquhart Castle, and with the one about whom so many stories are told"""
    for x, y, w, d, h, m, i in ((-2.9, 3.3, 5.0, 3.0, 2.0, "#7d9a56", 1), (0.6, 3.7, 5.2, 2.9, 1.65, "#8ea35f", 2), (3.4, 3.1, 4.2, 2.9, 2.2, "#738f50", 3)):
        hill(x, y, w, d, h, m, i)
    shore = [(-3.9, -1.0), (-2.6, -1.75), (-0.8, -1.9), (0.9, -1.65), (2.1, -1.9), (3.9, -1.45), (3.9, 1.7), (1.4, 1.95), (-1.4, 1.75), (-3.9, 2.1)]
    slab([(x, y * 1.1 - 0.05) for x, y in shore], 0.02, 0, "#b9b08c")
    slab(shore, 0.035, 0, "#2f6f92")
    slab([(x * 0.985, y * 0.965) for x, y in shore], 0.04, 0, "#3a86ab")
    with at(-0.35, 0.15, 0.02, 4, 1.45):  # Nessie
        m, belly = "#4f9a78", "#a9d6a8"
        for x, r, h in ((-1.62, 0.13, 0.05), (-1.2, 0.22, 0.12), (-0.62, 0.3, 0.2), (0.05, 0.34, 0.22)):
            ball(r, x, 0, h * 0.45, m, (1.15, 0.72, 1.2), detail=3)
            for k in (-1, 0, 1):  # its fins
                cyl(0.055, 0.12, x + k * r * 0.5, 0, h * 0.45 + r * (1.12 - 0.17 * k * k), belly, top=0.0, n=6, soft=0)
        neck = [(0.5, 0, -0.1), (0.68, 0, 0.25), (0.74, 0, 0.6), (0.78, 0, 0.92)]
        for (a, b), r in zip(zip(neck, neck[1:]), (0.17, 0.14, 0.12)):
            cable(a, b, m, r)
            ball(r, *b, m, detail=2)
        ball(0.17, 0.9, 0, 1.0, m, (1.5, 0.95, 0.85), detail=3)
        ball(0.1, 1.07, 0, 0.95, belly, (1.2, 1.1, 0.72), detail=2)
        for s in (-1, 1):
            ball(0.062, 0.88, s * 0.1, 1.11, "white", detail=2)
            ball(0.032, 0.915, s * 0.14, 1.12, "dark", detail=2)
            cyl(0.026, 0.13, 0.74, s * 0.06, 1.1, belly, top=0.018, n=6, soft=0)
        for x, r in ((-1.62, 0.24), (-1.2, 0.33), (-0.62, 0.42), (0.05, 0.47), (0.55, 0.3)):
            ring(r, 0.05, 0.015, x, 0, 0.0, "#cfe6ee", 28)
    with at(2.2, -2.45, 0, -8):  # the ruin
        stone = "#b0a48f"
        slab(bay(3.0, 1.5, 0, 0, 3), 0.16, 0, "#8fae62")
        box(0.95, 0.85, 1.75, 0.55, 0.05, 0.1, stone, soft=0.05)
        for k, (x, y, h) in enumerate(((0.2, -0.25, 0.35), (0.9, -0.25, 0.15), (0.9, 0.35, 0.42), (0.2, 0.35, 0.2))):
            box(0.26, 0.26, h, x, y + 0.02, 1.8, stone, 0, 0.05)
        for f in range(2):
            wall(arch(0.18, 0.34), 0.05, 0.55, -0.41, 0.5 + f * 0.62, "#4c463c", soft=0)
        for x, h in ((-1.2, 0.7), (-0.75, 0.45), (-0.3, 0.8)):
            box(0.46, 0.22, h, x, 0.1, 0.1, stone, soft=0.05)
        box(0.22, 0.9, 0.5, -1.35, -0.3, 0.1, stone, soft=0.05)
    boat(2.65, 0.7, -16, "white", "red")
    boat(-2.75, 1.25, 14, "yellow", "cobalt")
    for i, (x, y) in enumerate(((-3.4, -2.3), (-2.4, -2.9), (-1.2, -2.6), (3.7, -2.1), (0.2, -3.0), (0.9, 2.15), (-1.0, 2.15))):
        tree(x, y, 0.78, "pine", i)
    for i in range(4):
        sheep(-0.55 + i * 0.5, -2.25 - 0.22 * (i % 2), i * 80, 0.8)


def glenfinnan():
    """Scotland: the viaduct of Glenfinnan with its twenty-one arches, and a steam train"""
    for x, y, w, d, h, m, i in ((-2.7, 3.5, 4.8, 2.6, 1.7, "#7d9a56", 4), (1.0, 3.9, 5.4, 2.6, 2.1, "#8ea35f", 5), (3.6, 3.0, 3.4, 2.4, 1.4, "#738f50", 6)):
        hill(x, y, w, d, h, m, i)
    stone, light_ = "#c9bfa9", "#d9d0bc"
    count, high = 15, 1.75
    place = lambda t: (-3.75 + 7.5 * t, 0.75 - 1.75 * math.sin(math.pi * (0.12 + 0.8 * t)) + 0.75)
    points = [place(i / count) for i in range(count + 1)]
    for i, ((ax, ay), (bx, by)) in enumerate(zip(points, points[1:])):
        turn, w = math.degrees(math.atan2(by - ay, bx - ax)), math.hypot(bx - ax, by - ay)
        with at((ax + bx) / 2, (ay + by) / 2, 0, turn):
            wall(rect(round(w * 1.03, 3), high), 0.52, 0, -0.26, 0, stone, [round_arch(round(w * 0.74, 3), high * 0.86)], soft=0.01)
        box(0.17, 0.62, high * 0.7, ax, ay, 0, light_, turn, 0.02)
    ribbon(points, 0.66, high - 0.02, light_, 0.1)
    for s in (-0.3, 0.3):
        ribbon(points, 0.07, high + 0.06, stone, 0.12, s)
    ribbon(points, 0.4, high + 0.06, "#8b8076", 0.03)

    def on(t):
        (ax, ay), (bx, by) = place(t - 0.01), place(t + 0.01)
        return (*place(t), math.degrees(math.atan2(by - ay, bx - ax)))

    x, y, turn = on(0.66)
    with at(x, y, high + 0.09, turn, 0.92):  # the engine
        cyl(0.18, 0.82, -0.22, 0, 0.3, "#23333a", n=24, tilt=(0, 90), soft=0.02)
        box(0.42, 0.44, 0.52, -0.42, 0, 0.12, "#23333a", soft=0.03)
        box(0.5, 0.5, 0.05, -0.42, 0, 0.64, "red", soft=0.02)
        box(0.3, 0.45, 0.17, -0.42, 0, 0.4, lamp("glass", 2.4), soft=0)
        cyl(0.065, 0.26, 0.44, 0, 0.44, "#23333a", top=0.085, n=16, soft=0)
        cyl(0.055, 0.12, 0.12, 0, 0.46, "gold", n=16)
        box(0.08, 0.42, 0.12, 0.62, 0, 0.08, "red", soft=0.02)
        ball(0.06, 0.63, 0, 0.32, lamp("white", 40.0), detail=2)
        for sx in (-0.42, -0.12, 0.18, 0.45):
            for sy in (-0.21, 0.15):
                cyl(0.115, 0.06, sx, sy + 0.06, 0.12, "red", n=16, tilt=(90, 0), soft=0)
        for i, (dx, up, r) in enumerate(((-0.05, 0.42, 0.12), (-0.32, 0.72, 0.19), (-0.75, 0.98, 0.27), (-1.3, 1.2, 0.36))):
            ball(r, 0.44 + dx, 0.06 * i, 0.5 + up, "cotton", (1.25, 1, 0.85), 0.3, i, 2)
    for k in range(3):
        x, y, turn = on(0.505 - k * 0.148)
        with at(x, y, high + 0.09, turn, 0.92):
            box(1.02, 0.44, 0.44, 0, 0, 0.12, "#a83a30", soft=0.03)
            box(1.06, 0.48, 0.07, 0, 0, 0.55, "#e9dcc0", soft=0.02)
            for i in range(5):
                box(0.13, 0.455, 0.17, -0.4 + i * 0.2, 0, 0.3, lamp("glass", 3.0), soft=0)
            for sx in (-0.34, 0.34):
                box(0.26, 0.4, 0.13, sx, 0, 0, "dark", soft=0.03)
    stream = [(0.2 + 0.4 * math.sin(i * 0.7), 1.9 - i * 0.4) for i in range(14)]
    ribbon(stream, 0.85, 0, "#c9bd97", 0.012)
    ribbon(stream, 0.6, 0, water_material(), 0.024)
    for i, (x, y) in enumerate(((-3.3, -0.9), (-2.2, -2.0), (-3.5, -2.6), (3.5, -1.5), (2.6, -0.95), (3.4, -2.9), (-1.3, -3.0))):
        tree(x, y, 0.8, "pine" if i % 3 else "round", i)
    for i in range(5):
        sheep(1.35 + 0.46 * (i % 3), -2.1 - 0.45 * (i // 3), i * 75, 0.95)


# ─── The east of the USA ───


def ozodlik():
    """New York: the Statue of Liberty on its island"""
    slab(bay(7.8, 6.6, 0, 0, 17, 48), 0.03, 0, water_material())
    slab(bay(5.6, 4.4, 0, 0.35, 4), 0.09, 0, "#8fb863")
    star = []
    for i in range(22):  # the old fort has the form of a star
        a = i * math.pi / 11 + 0.14
        r = 1.95 if i % 2 else 1.5
        star.append((math.cos(a) * r, 0.65 + math.sin(a) * r * 0.92))
    slab(star, 0.42, 0.06, "#cdbf9f", soft=0.03)
    slab([(x * 0.88, 0.65 + (y - 0.65) * 0.88) for x, y in star], 0.05, 0.47, "#8fb863")
    copper, light_ = "#6fb5a0", "#84c7b1"
    with at(0, 0.65, 0.5):
        for w, h, z in ((1.7, 0.2, 0), (1.45, 0.35, 0.2), (1.12, 0.95, 0.55), (1.3, 0.14, 1.45), (1.02, 0.28, 1.58)):
            box(w, w, h, 0, 0, z, "#e6d8b8", soft=0.03)
        for s in range(4):
            with at(turn=s * 90):
                for i in range(4):
                    box(0.1, 0.05, 0.55, -0.3 + i * 0.2, -0.57, 0.72, "#cdbf9f", soft=0.01)
        with at(0, 0, 1.86):
            turned([(0.42, 0), (0.44, 0.12), (0.38, 0.8), (0.33, 1.3), (0.3, 1.52), (0.24, 1.72), (0.1, 1.82)], m=copper, n=60, ribs=14, depth=0.13)
            cable((0.24, -0.16, 1.62), (-0.26, -0.26, 0.92), light_, 0.055)
            ball(0.095, 0, 0, 1.88, light_, detail=2)
            ball(0.16, 0, -0.02, 2.06, light_, (0.9, 0.95, 1.15), detail=3)
            ball(0.17, 0, 0.05, 2.08, copper, (1.0, 0.95, 1.1), 0.05, 1, 3)
            cyl(0.185, 0.07, 0, 0.0, 2.17, light_, n=24)
            for i in range(7):  # the seven rays of the crown
                a = math.radians(-60 + i * 20)
                cable((math.sin(a) * 0.17, 0, 2.2 + math.cos(a) * 0.05), (math.sin(a) * 0.43, -0.01, 2.2 + math.cos(a) * 0.33), light_, 0.02)
            cable((-0.22, 0, 1.62), (-0.42, -0.04, 2.1), copper, 0.09)
            cable((-0.42, -0.04, 2.08), (-0.38, -0.05, 2.62), light_, 0.065)
            turned([(0.05, 0), (0.07, 0.14), (0.15, 0.2), (0.15, 0.24)], -0.38, -0.05, 2.6, copper, 20)
            turned([(0.09, 0), (0.12, 0.08), (0.07, 0.22), (0.01, 0.36)], -0.38, -0.05, 2.84, lamp("gold", 14.0, "#ffb347"), 16)
            cable((0.26, 0, 1.6), (0.4, -0.2, 1.28), copper, 0.08)
            box(0.28, 0.09, 0.44, 0.38, -0.27, 1.12, light_, -14, 0.02, tilt=(-14, 0))
    with at(1.55, -2.55, 0.04, 10, 1.05):  # the ferry
        hull = [(-1.05, 0), (-0.85, -0.3), (0.75, -0.3), (1.1, 0), (0.75, 0.3), (-0.85, 0.3)]
        slab(hull, 0.26, 0, "apricot", soft=0.04)
        box(1.45, 0.48, 0.24, -0.1, 0, 0.26, "white", soft=0.03)
        box(1.4, 0.495, 0.11, -0.1, 0, 0.32, lamp("glass", 2.4), soft=0)
        box(0.95, 0.42, 0.22, -0.15, 0, 0.5, "white", soft=0.03)
        cyl(0.09, 0.3, -0.35, 0, 0.7, "cobalt", n=16)
    boat(-2.6, -2.3, 14, "white", "red")
    boat(3.15, 1.8, -20, "white", "cobalt")
    with at(0, -1.45, 0.08):
        box(0.7, 1.15, 0.03, 0, 0, 0, mat("paving", 1.2), soft=0)
    for i, (x, y) in enumerate(((-2.0, -0.95), (2.0, -0.85), (-2.45, 0.6), (2.5, 0.75), (-1.5, 2.2), (1.6, 2.2))):
        tree(x, y, 0.62, "round" if i % 2 else "maple", i, 0.08)


def empayr():
    """New York: the Empire State Building between the other towers of Manhattan"""
    slab(rect(7.2, 6.2, 0, -3.3), 0.05, 0, "#c3c0b8")
    stone, light_ = "#e3d6bd", "#f0e7d4"

    def block(w, d, h, z):
        box(w, d, h, 0, 0, z, stone, soft=0.03)
        for s, (a, b) in enumerate(((w, d), (d, w), (w, d), (d, w))):
            with at(0, 0, z, s * 90):
                count = max(3, round(a / 0.17))
                for i in range(count):
                    box(a / count * 0.5, 0.03, h * 0.94, -a / 2 + a * (i + 0.5) / count, -b / 2, h * 0.02, lamp("#7f9fb0", 1.3), soft=0)
        box(w * 1.02, d * 1.02, 0.07, 0, 0, z + h - 0.05, light_, soft=0.01)

    with at(-0.35, 0.75, 0.05):
        for w, d, h, z in ((2.2, 1.7, 0.8, 0), (1.75, 1.35, 1.15, 0.8), (1.42, 1.08, 2.7, 1.95), (1.12, 0.86, 0.65, 4.65), (0.78, 0.66, 0.45, 5.3)):
            block(w, d, h, z)
        cyl(0.26, 0.5, z=5.75, m=light_, top=0.22, n=16)
        cyl(0.2, 0.36, z=6.2, m=lamp("glass", 4.0), top=0.17, n=16, soft=0)
        turned([(0.23, 0), (0.17, 0.12), (0.05, 0.24)], z=6.55, m="steel", n=20)
        cyl(0.045, 1.0, z=6.75, m="steel", top=0.012, n=8, soft=0)
        ball(0.05, 0, 0, 7.78, lamp("red", 20.0, "#ff4a3a"), detail=1)
    for x, y, w, d, h, m in ((-2.75, 1.9, 1.15, 1.1, 2.9, "windows"), (1.75, 2.1, 1.2, 1.1, 3.4, "windows_warm"), (3.0, 1.1, 1.0, 1.0, 2.2, "windows"), (-2.9, 0.2, 1.05, 1.0, 1.75, "windows_warm"), (2.35, -0.3, 1.15, 0.95, 1.6, "windows")):
        tower(w, d, h, x, y, m)
        cyl(0.2, 0.32, x + 0.18, y, h + 0.05, "wood", n=16)  # the water tanks on the roofs
        turned([(0.23, 0), (0.02, 0.16)], x + 0.18, y, h + 0.36, "wood_dark", 16)
    ribbon([(-3.6, -1.5), (3.6, -1.5)], 1.25, 0.04, "#6d747a", 0.03)
    ribbon([(1.05, -0.95), (1.05, 1.2)], 0.6, 0.04, "#6d747a", 0.028)
    for i in range(9):
        box(0.4, 0.05, 0.012, -3.3 + i * 0.83, -1.5, 0.07, "white", soft=0)
    for i in range(5):
        box(0.09, 0.42, 0.012, 1.55 + i * 0.16, -1.2 + (0.0), 0.07, "white", soft=0)
    for x, y, t, m in ((-2.5, -1.2, 0, "yellow"), (-0.75, -1.2, 0, "yellow"), (2.6, -1.8, 180, "yellow"), (0.4, -1.8, 180, "white"), (-1.75, -1.8, 180, "yellow")):
        car(x, y, t, m, 0.8)
        if m == "yellow":
            box(0.14, 0.2, 0.08, x, y, 0.45, lamp("white", 6.0), soft=0.01)
    with at(-1.5, -2.75, 0.05):  # a small park with a hot dog stand
        box(3.2, 0.95, 0.05, 0, 0, 0, "#86b35c", soft=0.02)
        for i, x in enumerate((-1.2, -0.2, 1.1)):
            tree(x, 0.1, 0.62, "maple" if i % 2 else "round", i + 1)
    stall(1.6, -2.75, 0, "stripes", "fruit", 3)
    street_lamp(2.75, -2.55, 0.05)
    street_lamp(0.45, -2.35, 0.05)


def kapitoliy():
    """Washington: the Capitol"""
    m, shade = "#fbf8f1", "#e6e2d6"
    slab(bay(7.6, 6.4, 0, 0, 6, 48), 0.03, 0, "#86b35c")
    slab(rect(6.8, 2.3, 0, -0.95), 0.05, 0, "#ddd6c4")
    with at(0, 1.35, 0.05):
        for x, w, d, h in ((0, 2.5, 1.7, 1.15), (-2.35, 1.75, 1.45, 1.0), (2.35, 1.75, 1.45, 1.0), (-1.4, 0.7, 1.0, 0.9), (1.4, 0.7, 1.0, 0.9)):
            box(w, d, h, x, 0, 0, m, soft=0.03)
            box(w * 1.03, d * 1.04, 0.09, x, 0, h - 0.02, shade, soft=0.02)
            front = -d / 2
            count = max(2, round(w / 0.27))
            for i in range(count):
                px = x - w / 2 + w * (i + 0.5) / count
                if w > 1:
                    cyl(0.05, h * 0.72, px, front - 0.2, h * 0.2, m, n=10, soft=0)
                box(0.1, 0.04, h * 0.42, px + (w / count / 2 if w > 1 and i < count - 1 else 0), front - 0.005, h * 0.3, lamp("glass", 2.4), soft=0)
            if w > 1:
                box(w * 0.98, 0.42, 0.11, x, front - 0.15, h * 0.9, shade, soft=0.01)
                box(w * 0.98, 0.42, h * 0.2, x, front - 0.15, 0, shade, soft=0.01)
        with at(0, -1.05, 1.1):
            wall([(-0.85, 0), (0.85, 0), (0, 0.36)], 0.4, 0, -0.02, 0, m, soft=0.01)
        for i in range(8):  # the great stairs
            box(1.9 + i * 0.09, 0.17, 0.27 - i * 0.03, 0, -1.3 - i * 0.16, 0, "white" if i % 2 else shade, soft=0.01)
        # The dome of cast iron
        cyl(0.98, 0.3, z=1.15, m=m, n=48)
        cyl(0.78, 0.72, z=1.45, m=m, n=48)
        for x, y, a in circle(0.9, 24):
            cyl(0.045, 0.62, x, y, 1.45, m, n=8, soft=0)
        for x, y, a in circle(0.785, 24, 0.13):
            with at(x, y, 1.55, a + 90):
                box(0.09, 0.03, 0.36, 0, 0, 0, lamp("glass", 3.0), soft=0)
        cyl(0.98, 0.1, z=2.07, m=shade, n=48)
        cyl(0.76, 0.36, z=2.17, m=m, n=48)
        for x, y, a in circle(0.765, 20):
            with at(x, y, 2.24, a + 90):
                box(0.08, 0.03, 0.2, 0, 0, 0, lamp("glass", 3.0), soft=0)
        turned([(0.8, 0), (0.79, 0.2), (0.7, 0.5), (0.52, 0.78), (0.3, 0.96), (0.2, 1.02)], z=2.52, m=m, n=72, ribs=18, depth=0.05)
        cyl(0.17, 0.32, z=3.5, m=m, n=20)
        turned([(0.2, 0), (0.1, 0.1), (0.03, 0.2)], z=3.8, m=m, n=20)
        cyl(0.035, 0.28, z=3.96, m="#6b7a6c", top=0.02, n=8, soft=0)
    with at(0, -2.35, 0.03):  # the pool, in which one sees everything twice
        box(3.6, 0.95, 0.07, m="stone", soft=0.02)
        box(3.4, 0.78, 0.03, 0, 0, 0.055, water_material(), soft=0)
    for i, (x, y, kind) in enumerate(((-3.1, -1.6, "blossom"), (3.1, -1.6, "blossom"), (-2.5, -2.9, "blossom"), (2.5, -2.95, "blossom"), (-3.5, 0.2, "round"), (3.5, 0.2, "round"), (-3.2, 2.9, "dark"), (3.2, 2.9, "dark"))):
        tree(x, y, 0.72, kind, i)
    for k in (-1, 1):
        flag(k * 1.65, -1.55, 1.35, "red" if k < 0 else "cobalt", 0.05, 0.8)


# ─── The west of the USA ───


def kanyon():
    """Arizona: the Grand Canyon with the river Colorado"""
    colors = ("#b9583c", "#d98a5a", "#c86a45", "#e8b27c", "#b5553a", "#dd9561", "#f0c792")
    pick = random.Random(10)

    def mesa(x, y, w, d, floors, seed, turn=0):
        with at(x, y, 0, turn):
            z = 0
            for i in range(floors):  # layer upon layer, each as old as millions of years
                t = i / 7
                h = (0.26, 0.42, 0.22, 0.38, 0.3, 0.24, 0.3)[i % 7]
                shape = bay(w * (1 - 0.4 * t), d * (1 - 0.4 * t), 0, 0, seed, 28)
                slab([(round(px + 0.04 * math.sin(k * 2.4 + i), 3), round(py + 0.04 * math.cos(k * 1.9 + i), 3)) for k, (px, py) in enumerate(shape)], h * 1.02, z, colors[i % 7], soft=0.03)
                z += h
        return z

    mesa(-2.35, 2.35, 3.0, 2.5, 7, 1)
    mesa(0.75, 3.0, 2.5, 2.0, 6, 2)
    mesa(2.95, 1.7, 2.3, 2.5, 7, 3)
    mesa(-3.1, -0.2, 1.75, 1.9, 5, 4)
    mesa(1.35, 0.55, 1.15, 1.0, 5, 5)
    mesa(3.15, -1.35, 1.6, 1.7, 4, 6)
    mesa(-1.0, 0.95, 0.95, 0.85, 4, 7)
    way = [(-1.0 + 0.0, 4.0), (-0.45, 2.6), (0.1, 1.6), (0.15, 0.4), (-0.85, -0.6), (-0.9, -1.6), (0.35, -2.3), (1.2, -3.4)]
    smooth = []
    for (ax, ay), (bx, by) in zip(way, way[1:]):
        smooth += [(ax + (bx - ax) * i / 5, ay + (by - ay) * i / 5) for i in range(5)]
    for _ in range(3):
        smooth = [smooth[0]] + [((a[0] + 2 * b[0] + c[0]) / 4, (a[1] + 2 * b[1] + c[1]) / 4) for a, b, c in zip(smooth, smooth[1:], smooth[2:])] + [smooth[-1]]
    ribbon(smooth, 1.1, 0, "#e3b98a", 0.014)
    ribbon(smooth, 0.72, 0, water_material(), 0.028)
    with at(-0.45, -1.05, 0.03, -100, 0.75):  # a raft
        box(1.0, 0.5, 0.1, m="yellow", soft=0.05)
        for s in (-0.25, 0.25):
            cyl(0.1, 1.15, -0.575, s, 0.12, "yellow", n=14, tilt=(0, 90), soft=0.04)
        for sx in (-0.25, 0.1):
            for s in (-0.12, 0.12):
                ball(0.09, sx, s, 0.24, "red" if s > 0 else "cobalt", (1, 1, 1.3), detail=2)
    with at(-2.35, -2.55, 0, 12):  # from here one looks down
        box(1.6, 1.0, 0.12, 0, 0, 0.34, "wood", soft=0.02)
        for sx in (-0.7, 0.7):
            for sy in (-0.4, 0.4):
                cyl(0.06, 0.36, sx, sy, 0, "wood_dark", n=8, soft=0)
        for i in range(5):
            cyl(0.03, 0.42, -0.75 + i * 0.375, 0.45, 0.44, "wood_dark", n=6, soft=0)
        cable((-0.78, 0.45, 0.86), (0.78, 0.45, 0.86), "wood_dark", 0.03)
        cyl(0.03, 0.5, 0.3, 0.2, 0.44, "steel", n=8, soft=0)
        cable((0.18, 0.1, 0.92), (0.42, 0.34, 1.02), "steel", 0.055)
    for i, (x, y) in enumerate(((2.3, -2.75), (3.1, -3.0), (-1.2, -2.95), (0.6, -1.15), (1.6, -1.6), (-3.4, -1.7))):
        tree(x, y, 0.72, "cactus", i)
    for i in range(8):
        rock(pick.uniform(-3.5, 3.5), pick.uniform(-3.2, -1.4), pick.uniform(0.14, 0.26), "#c86a45", i)


def sekvoya():
    """California: the giant trees of the Sequoia National Park. A car can drive through one of them"""
    slab(bay(7.8, 6.6, 0, 0, 12, 48), 0.03, 0, "#8a9a55")
    bark, dark = "#b5623c", "#99502f"

    def giant(x, y, r, h, seed, hole=False):
        with at(x, y, 0, seed * 40 if not hole else 0):
            if hole:
                for s in (-1, 1):
                    cyl(r * 0.62, 1.2, s * r * 0.86, 0, 0, bark, top=r * 0.6, n=20, soft=0)
                    cyl(r * 0.34, 1.2, s * r * 1.0, -r * 0.5, 0, dark, top=r * 0.3, n=14, soft=0)
                turned([(r * 1.32, 0), (r * 1.12, 0.35), (r * 0.98, 0.9), (r * 0.8, h * 0.55), (r * 0.42, h)], z=1.05, m=bark, n=66, ribs=11, depth=0.14)
            else:
                turned([(r * 1.6, 0), (r * 1.2, 0.3), (r * 1.0, 0.9), (r * 0.8, h * 0.55), (r * 0.42, h + 1)], m=bark if seed % 2 else dark, n=66, ribs=11, depth=0.16)
            top = h + (1.05 if hole else 1.0)
            for i in range(11):
                a, z = i * 2.4, top * (0.62 + 0.42 * i / 10)
                far = r * 0.55 + 0.42 * (1 - i / 13)
                ball(0.52 - i * 0.018, math.cos(a) * far, math.sin(a) * far, z, ("#4f8048", "#5f9150", "#44753f")[i % 3], (1.2, 1.2, 0.62), 0.3, i % 6, 2)
            ball(0.4, 0, 0, top + 0.12, "#5f9150", (1, 1, 1.05), 0.3, seed % 6, 2)

    giant(-2.35, 1.7, 0.5, 4.3, 1)
    giant(2.55, 2.0, 0.55, 4.8, 3)
    giant(0.25, 2.65, 0.42, 3.9, 5)
    giant(0.15, -0.35, 0.72, 3.9, 6, True)
    giant(-3.2, -0.6, 0.38, 3.0, 8)
    giant(3.3, -0.5, 0.4, 3.1, 11)
    way = [(0.15 + 0.5 * math.sin((i - 4) * 0.42) * (0 if 3 <= i <= 6 else 1), 2.0 - i * 0.55) for i in range(11)]
    ribbon(way, 0.78, 0.02, "#d9bd8a", 0.02)
    car(0.15, -0.65, -90, "red", 0.78)
    with at(-2.0, -2.25, 0, 12, 0.95):  # the cabin of the rangers
        cottage(1.9, 1.3, 0.85, "wood", "#5d7a4c", 0.7, "wood_dark", 3, 1, True, "#e8cfa5")
        box(1.2, 0.5, 0.08, 0, -0.9, 0, "wood_dark", soft=0.02)
    with at(2.2, -2.35, 0, 170, 1.05):  # a bear
        m = "#6b4630"
        ball(0.3, 0, 0, 0.42, m, (1.45, 0.9, 0.95), 0.08, 2)
        for sx in (-0.26, 0.26):
            for sy in (-0.14, 0.14):
                cyl(0.09, 0.3, sx, sy, 0, m, n=10)
        ball(0.18, 0.46, 0, 0.6, m, (1.05, 0.95, 0.95), detail=2)
        ball(0.09, 0.62, 0, 0.55, "#c9a27c", (1.1, 0.9, 0.8), detail=2)
        ball(0.03, 0.71, 0, 0.58, "dark", detail=1)
        for sy in (-0.12, 0.12):
            ball(0.06, 0.41, sy, 0.76, m, detail=1)
    for i in range(12):
        if abs(-3.3 + i * 0.62 - 0.1) > 0.9 and i not in (2, 3, 8, 9):
            bush(-3.3 + i * 0.62, -3.0 + 0.55 * ((i * 5) % 3) - 0.1, 0.85, ("#6f9a4c", "#8fae5a")[i % 2], i)
    cable((1.15, -1.75, 0.16), (2.9, -1.35, 0.16), dark, 0.17)


def oltin_darvoza():
    """San Francisco: the Golden Gate Bridge"""
    slab([(-4.1, -2.7), (4.1, -2.4), (4.1, 3.3), (-4.1, 3.0)], 0.035, 0, water_material())
    red = "#d5553a"
    hill(-3.6, 1.9, 2.7, 3.2, 1.1, "#a8ad63", 1)
    hill(3.7, 2.0, 2.6, 3.0, 1.35, "#98a45b", 2)
    with at(0, 0.3, 0.02, -8):
        deck = 1.05
        for s in (-1, 1):
            x = s * 1.75
            box(0.62, 1.35, 0.3, x, 0, 0, "#cfc8b8", soft=0.05)
            for y in (-0.4, 0.4):
                for w, h, z in ((0.32, 1.7, 0.2), (0.27, 1.25, 1.9), (0.22, 1.0, 3.15)):
                    box(w, w * 0.9, h, x, y, z, red, soft=0.02)
                ball(0.05, x, y, 4.22, lamp("red", 20.0, "#ff4a3a"), detail=1)
            for z, h in ((1.75, 0.16), (2.55, 0.18), (3.3, 0.18), (3.95, 0.2)):
                box(0.2, 0.86, h, x, 0, z, red, soft=0.02)
            for k in range(2):
                cable((x, -0.4, 0.4 + k * 0.3), (x, 0.4, 0.75 + k * 0.3), red, 0.03)
        box(8.2, 0.78, 0.13, 0, 0, deck, "#8f949a", soft=0.01)
        for y in (-0.41, 0.41):
            box(8.2, 0.07, 0.24, 0, y, deck - 0.06, red, soft=0.01)
            top = lambda x: 4.1 - 2.75 * (1 - (abs(x) / 1.75) ** 2) if abs(x) < 1.75 else max(deck + 0.18, 4.1 - 2.95 * ((abs(x) - 1.75) / 1.95) ** 0.72)
            xs = [-3.9 + i * 0.195 for i in range(41)]
            for a, b in zip(xs, xs[1:]):
                cable((a, y, top(a)), (b, y, top(b)), red, 0.04)
            for i, a in enumerate(xs):
                if i % 2 and abs(abs(a) - 1.75) > 0.15:
                    cable((a, y, deck + 0.1), (a, y, top(a)), red, 0.012)
        for i in range(16):
            box(0.22, 0.035, 0.012, -3.9 + i * 0.52, 0, deck + 0.13, "white", soft=0)
        for x, y, t, m in ((-2.6, -0.2, 0, "yellow"), (-0.6, -0.2, 0, "white"), (0.75, 0.2, 180, "red"), (2.7, 0.2, 180, "cobalt")):
            with at(x, y, deck + 0.13):
                car(0, 0, t, m, 0.4)
    for i, (x, y, r) in enumerate(((-2.7, 2.5, 0.5), (-2.0, 2.75, 0.62), (-1.2, 2.6, 0.5), (1.6, 2.9, 0.55), (2.3, 2.7, 0.62), (0.2, 3.0, 0.45))):  # fog
        ball(r, x, y, 0.42, "cotton", (1.6, 0.9, 0.62), 0.22, i, 3)
    with at(-0.85, -1.75, 0.03, 10, 1.05):  # a ship with a cargo of boxes
        hull = [(-1.35, 0), (-1.15, -0.3), (0.95, -0.3), (1.4, 0), (0.95, 0.3), (-1.15, 0.3)]
        slab(hull, 0.32, 0, "#2f6f92", soft=0.04)
        for i in range(4):
            for j in range(2 - (i == 3)):
                box(0.4, 0.42, 0.2, -0.45 + i * 0.43, 0, 0.32 + j * 0.2, ("red", "yellow", "turquoise", "apricot", "white", "cobalt")[(i * 2 + j) % 6], soft=0.015)
        box(0.36, 0.44, 0.62, -0.98, 0, 0.32, "white", soft=0.03)
        box(0.37, 0.4, 0.1, -0.98, 0, 0.74, lamp("glass", 2.4), soft=0)
    boat(2.35, -1.55, -14, "white", "red")
    for i, (x, y) in enumerate(((-3.4, -3.1), (-2.2, -3.05), (3.4, -2.95), (2.2, -3.1), (0.6, -3.15))):
        tree(x, y, 0.72, "pine" if i % 2 else "round", i)


# ─── Australia ───


def uluru_():
    """Australia: the red rock Uluru in the middle of the continent"""
    pick = random.Random(14)
    slab(bay(8.0, 6.4, 0, 0, 3), 0.02, 0, "#e3a673")
    with at(0, 1.25):
        _rock_wall()
    for i in range(18):
        x, y = pick.uniform(-3.7, 3.7), pick.choice((pick.uniform(-1.25, -0.9), pick.uniform(-3.4, -3.05)))
        bush(x, y, pick.uniform(0.5, 0.95), ("#a7a564", "#c2b26a", "#8f9a5c")[i % 3], i)
    for i, (x, y) in enumerate(((-3.35, -1.3), (3.45, -1.45))):
        tree(x, y, 0.95, "gum", i)
    kangaroo(-1.9, -1.95, 8, 1.6, "#7d5742")
    kangaroo(-0.25, -2.45, 174, 1.45, "#93674c")
    kangaroo(0.65, -2.2, 168, 0.85, "#7d5742")
    kangaroo(2.35, -2.35, 178, 1.55, "#7d5742")


def _rock_wall():
    from kit import _mesh, _put
    import bmesh
    from mathutils import Vector, noise

    def make(b):
        bmesh.ops.create_icosphere(b, subdivisions=6, radius=1)
        for v in b.verts:
            x, y, z = v.co
            a = math.atan2(y * 1.7, x)
            flat = max(0, z)
            up = flat ** 0.5 if z > 0 else z  # steep sides, a flat top
            side = 1 - flat ** 2.5
            # Rain has cut furrows into its sides, some deep and some only hinted at
            deep = 0.5 + 0.5 * noise.noise(Vector((math.cos(a) * 3, math.sin(a) * 3, 5)))
            groove = -0.1 * deep * abs(math.sin(a * 15 + 2.2 * noise.noise(Vector((math.cos(a) * 4, math.sin(a) * 4, z * 0.6))))) ** 0.6 * side
            wave = 0.12 * noise.noise(Vector((x * 1.5, y * 1.5, z))) + 0.035 * noise.noise(Vector((x * 6, y * 6, z * 2)))
            k = 1 + groove + wave
            v.co = Vector((x * k * 3.5, y * k * 1.65, up * (1.5 + 0.9 * wave + 0.16 * math.sin(x * 2.4 + 0.6) + 0.07 * math.sin(x * 9 + y * 4))))

    _put(_mesh(("uluru",), make, True), "#c2552f")
    for i in range(7):  # stones at its foot
        rock(-3.1 + i * 1.02, -1.62 - 0.12 * (i % 2), 0.22 + 0.05 * (i % 3), "#b04c2b", i)


def rif():
    """Australia: the Great Barrier Reef"""
    outline = bay(7.8, 6.8, 0, 0, 22, 56)
    slab([(x * 1.04, y * 1.05) for x, y in outline], 0.02, 0, "#efdcae")
    slab(outline, 0.035, 0, "#2f9fc0")
    slab(bay(6.6, 5.5, 0.1, 0.1, 22, 56), 0.045, 0, "#46bccb")
    slab(bay(5.0, 3.9, 0.1, 0.35, 9, 56), 0.055, 0, "#72d3d3")
    pick = random.Random(21)
    colors = ("#ef7f5a", "#f4a04a", "#ef7f9a", "#f7cf4d", "#e8576a", "#58c7a0")
    for i in range(34):  # corals stand in the clear water
        a, r = i * 2.4 + pick.uniform(-0.3, 0.3), pick.uniform(1.75, 2.75)
        x, y = 0.1 + math.cos(a) * r * 1.12, 0.2 + math.sin(a) * r * 0.88
        m, kind = colors[i % 6], i % 4
        with at(x, y, 0.03, pick.uniform(0, 360), pick.uniform(0.75, 1.2)):
            if kind == 0:  # like a brain
                ball(0.24, 0, 0, 0.06, m, (1.1, 1, 0.8), 0.2, i % 6, 3)
            elif kind == 1:  # like antlers
                for k in range(6):
                    t = k * 1.05
                    cable((0, 0, 0), (math.cos(t) * 0.18, math.sin(t) * 0.18, 0.34), m, 0.035)
                    ball(0.045, math.cos(t) * 0.18, math.sin(t) * 0.18, 0.35, "white", detail=1)
            elif kind == 2:  # like small tables
                for x, y, h, r_ in ((0, 0, 0.2, 0.17), (0.2, 0.06, 0.12, 0.13), (-0.15, 0.12, 0.13, 0.12)):
                    cyl(0.04, h, x, y, 0, m, n=8, soft=0)
                    cyl(r_ * 0.8, 0.04, x, y, h, m, top=r_, n=16, soft=0.01)
            else:  # like a fan
                wall([(-0.05, 0), (0.05, 0), (0.24, 0.24), (0.17, 0.4), (0, 0.45), (-0.17, 0.4), (-0.24, 0.24)], 0.04, 0, 0, 0, m, soft=0.01)
    with at(-0.35, 0.75, 0.03):  # an island
        slab(bay(2.9, 1.9, 0, 0, 6), 0.09, 0, "#f6e6bd", soft=0.02)
        slab(bay(2.0, 1.15, -0.05, 0.1, 7), 0.08, 0.08, "#86b35c", soft=0.02)
        for i, (x, y) in enumerate(((-0.7, 0.2), (0.1, 0.42), (0.65, 0.1), (-0.2, -0.1))):
            tree(x, y, 0.72, "palm", i, 0.14)
        with at(0.35, -0.55, 0.09, -10, 0.7):  # a hut on the beach
            box(0.9, 0.7, 0.55, m="wood", soft=0.03)
            _roof(1.25, 1.05, 0.5, 0.52, "#d9b46a")
            box(0.26, 0.04, 0.42, 0, -0.36, 0, lamp("wood_dark", 3.0), soft=0)
    with at(1.35, -1.55, 0.05, -12, 1.12):  # a boat with a bottom of glass
        for s in (-0.26, 0.26):
            ball(0.12, 0, s, 0.06, "white", (5.6, 1, 0.9))
        box(1.1, 0.62, 0.06, 0, 0, 0.14, "white", soft=0.02)
        for sx in (-0.42, 0.42):
            for sy in (-0.25, 0.25):
                cyl(0.02, 0.45, sx, sy, 0.2, "steel", n=6, soft=0)
        box(1.1, 0.68, 0.05, 0, 0, 0.64, mat("stripes_blue", 0.8), soft=0.015)
    for x, y, t, m in ((-2.35, -1.35, 20, "apricot"), (-1.95, -1.65, 24, "yellow"), (-2.6, -1.75, 14, "apricot"), (2.55, 1.5, 200, "yellow"), (2.9, 1.2, 190, "apricot")):  # fish
        with at(x, y, 0.1, t):
            ball(0.13, 0, 0, 0, m, (1.5, 0.55, 0.9), detail=2)
            box(0.05, 0.075, 0.2, 0.02, 0, -0.1, "white", soft=0.01)
            wall([(0, 0), (-0.14, 0.11), (-0.14, -0.11)], 0.03, -0.16, -0.015, 0, m, soft=0)
    with at(-0.55, -1.95, 0.08, 30, 1.2):  # a turtle
        ball(0.24, 0, 0, 0.05, "#5d9058", (1.15, 0.95, 0.55), detail=3)
        for i in range(7):
            a = i * 1.047
            cyl(0.07, 0.02, 0 if i == 6 else math.cos(a) * 0.14, 0 if i == 6 else math.sin(a) * 0.12, 0.17 if i == 6 else 0.135, "#8fbf72", n=6, soft=0)
        ball(0.08, 0.33, 0, 0.06, "#a9cf86", (1.25, 0.9, 0.9), detail=2)
        for sx, sy, t in ((0.17, 0.25, 35), (0.17, -0.25, -35), (-0.2, 0.2, 140), (-0.2, -0.2, -140)):
            box(0.24 if sx > 0 else 0.15, 0.1, 0.04, sx, sy, 0.02, "#a9cf86", t, 0.015)
    boat(-2.5, 1.9, 14, "white", "red")


def sidney():
    """Sydney: the Opera House with its white shells, and the Harbour Bridge"""
    slab([(-4.2, -3.1), (4.2, -3.1), (4.2, 3.6), (-4.2, 3.6)], 0.035, 0, water_material())
    # The bridge
    steel = "#6d7d86"
    with at(0.55, 2.75, 0, -5):
        for y in (-0.22, 0.22):
            low = [(-2.9 + 5.8 * i / 16, 0.42 + 1.45 * math.sin(math.pi * i / 16)) for i in range(17)]
            high = [(x, 0.95 + 1.5 * math.sin(math.pi * i / 16)) for i, (x, _) in enumerate(low)]
            for line in (low, high):
                for (xa, za), (xb, zb) in zip(line, line[1:]):
                    cable((xa, y, za), (xb, y, zb), steel, 0.045)
            for i in range(17):
                cable((low[i][0], y, low[i][1]), (high[i][0], y, high[i][1]), steel, 0.024)
                if low[i][1] > 0.95:
                    cable((low[i][0], y, 0.92), (low[i][0], y, low[i][1]), steel, 0.018)
                if i < 16:
                    cable((low[i][0], y, low[i][1]), (high[i + 1][0], y, high[i + 1][1]), steel, 0.018)
        box(7.8, 0.56, 0.1, 0, 0, 0.85, "#9aa3a6", soft=0.01)
        for x in (-3.05, 3.05):
            for y in (-0.4, 0.4):
                box(0.46, 0.34, 1.75, x, y, 0, "#e0cfa9", soft=0.03)
                box(0.52, 0.4, 0.1, x, y, 1.73, "#efe2c4", soft=0.02)
    # The platform with its wide stairs
    pink, cream = "#dcb9a0", "#fcf9f0"
    with at(-0.35, -0.35, 0.02, 0, 1.06):
        slab([(-2.9, -1.35), (2.55, -1.35), (3.0, -0.6), (3.0, 0.95), (2.4, 1.45), (-2.9, 1.45)], 0.42, 0, pink, soft=0.04)
        slab([(-2.6, -1.1), (2.4, -1.1), (2.7, -0.5), (2.7, 0.8), (2.2, 1.2), (-2.6, 1.2)], 0.2, 0.4, "#e6c9b2", soft=0.03)
        for i in range(7):
            box(0.17, 2.3, 0.42 - i * 0.055, -2.98 - i * 0.16, 0.05, 0, "#e6c9b2" if i % 2 else pink, soft=0.01)
        for y, shells in ((-0.5, ((-1.55, 0.78, 1.05, -1), (-0.75, 1.0, 1.55, 1), (0.2, 1.12, 1.95, 1), (1.15, 0.92, 1.4, 1))), (0.62, ((-1.35, 0.72, 0.95, -1), (-0.5, 0.98, 1.65, 1), (0.55, 1.15, 2.25, 1), (1.6, 0.95, 1.6, 1)))):
            for x, w, h, way in shells:
                with at(x, y, 0.58, 0 if way > 0 else 180):
                    _shell(w, h, cream)
        with at(-2.2, -0.95, 0.5, 0, 0.5):  # the small one is a restaurant
            _shell(0.9, 1.3, cream)
    with at(2.0, -2.35, 0.03, 8, 1.0):  # a ferry
        hull = [(-1.05, 0), (-0.85, -0.28), (0.8, -0.28), (1.1, 0), (0.8, 0.28), (-0.85, 0.28)]
        slab(hull, 0.26, 0, "#2f7a57", soft=0.04)
        box(1.45, 0.46, 0.24, 0, 0, 0.26, "#f7e9bf", soft=0.03)
        box(1.4, 0.475, 0.11, 0, 0, 0.32, lamp("glass", 2.4), soft=0)
        box(1.0, 0.38, 0.2, 0, 0, 0.5, "#f7e9bf", soft=0.03)
        cyl(0.08, 0.28, 0, 0, 0.7, "#2f7a57", n=16)
    boat(-2.2, -2.45, 12, "white", "red")
    boat(-0.3, -2.65, -8, "yellow", "cobalt")
    boat(3.4, 0.6, 20, "white", "turquoise")
    boat(-3.4, 1.6, -14, "white", "cobalt")
    pick = random.Random(3)
    for k, (x, y, z, m) in enumerate(((-2.6, 1.8, 3.4, "yellow"), (-0.6, 2.4, 4.1, "red"), (1.9, 2.0, 3.7, "turquoise"))):  # a firework, for this is the end of the journey
        glow = lamp(m, 9.0, {"yellow": "#ffd36b", "red": "#ff6a55", "turquoise": "#5fe0ea"}[m])
        for i in range(30):
            a, b = i * 2.4, math.asin(-0.95 + 1.9 * i / 29)
            far = lambda r: (x + math.cos(a) * math.cos(b) * r, y + math.sin(a) * math.cos(b) * r, z + math.sin(b) * r)
            cable(far(0.26), far(pick.uniform(0.6, 0.72)), glow, 0.018)
            ball(0.036, *far(0.76), glow, detail=1)


def _shell(w, h, m):
    """A sail of the Opera House. It opens to the right"""
    from kit import _mesh, _put

    def make(b):
        n, k = 14, 12
        rows = []
        for i in range(n + 1):
            t = i / n  # from the tip at the back to the mouth
            row_ = []
            for j in range(k + 1):
                s = -1 + 2 * j / k  # over from one side to the other
                high = h * math.sin(t * math.pi / 2) ** 0.75 * (1 - abs(s) ** 1.9)
                x = -w * 0.55 + w * 1.25 * t ** 1.25 + 0.36 * w * (1 - abs(s) ** 1.5) * t
                y = s * w * 0.5 * t ** 0.62
                row_.append(b.verts.new((x, y, high)))
            rows.append(row_)
        for one, two in zip(rows, rows[1:]):
            for j in range(k):
                b.faces.new((one[j], two[j], two[j + 1], one[j + 1]))

    _put(_mesh(("shell", w, h), make, True), m)
    # The glass under it
    points = [(s * w * 0.46, h * 0.93 * (1 - abs(s) ** 1.9)) for s in (-1 + 2 * j / 14 for j in range(15))]
    with at(w * 0.62, 0, 0, 90):
        wall(points, 0.03, 0, 0, 0, lamp("#a8824f", 1.5), soft=0)


# ─── What lies around them: the houses, gardens and animals of each country, in the place of the yards of Uzbekistan ───


def fence(w, d, h, m, gate=1.0):
    """A low wall around a yard, with a gap in front"""
    for x, y, a, b in ((0, d / 2, w, 0.14), (w / 2, 0, 0.14, d), (-w / 2, 0, 0.14, d)):
        box(a, b, h, x, y, 0, m, soft=0.03)
    part = (w - gate) / 2
    for s in (-1, 1):
        box(part, 0.14, h, s * (gate + part) / 2, -d / 2, 0, m, soft=0.03)


def _cube(w, d, h, x, y, m, windows=2, door=True):
    """A house like a cube, with a flat roof"""
    with at(x, y):
        box(w, d, h, m=m, soft=0.05)
        box(w * 0.86, d * 0.82, 0.05, 0, 0, h - 0.02, "#cfae7a", soft=0.01)
        if door:
            wall(arch(0.38, h * 0.62), 0.05, -w * 0.22, -d / 2 - 0.03, 0, ("wood", "turquoise", "cobalt")[int(w * 10) % 3], soft=0.01)
        for i in range(windows):
            wall(arch(0.24, 0.4), 0.04, w * (0.12 + 0.26 * i), -d / 2 - 0.02, h * 0.36, lamp(), soft=0)


def home_dubai(seed):
    m = ("#efdab2", "#e6cb9d", "#f5ecd8")[seed % 3]
    with at(size=0.8):
        fence(4.2, 4.0, 0.6, m)
        _cube(2.1, 1.6, 1.3, -0.85, 1.0, m)
        _cube(1.4, 1.3, 0.9, 1.15, 1.1, m, 1, False)
        with at(-1.35, 1.15, 1.28):  # a tower that catches the wind
            box(0.66, 0.66, 1.05, m=m, soft=0.03)
            for s in range(4):
                with at(turn=s * 90):
                    for k in (-0.15, 0.15):
                        box(0.2, 0.04, 0.52, k, -0.33, 0.36, "#6b4a30", soft=0)
            box(0.76, 0.76, 0.08, 0, 0, 1.03, "#d3b382", soft=0.02)
        tree(1.25, -0.9, 0.95, "palm", seed)
        box(1.0, 0.66, 0.05, -0.85, -0.85, 0, mat(("suzani", "ikat", "atlas")[seed % 3], 0.8), 8, 0.01)


def home_misr(seed):
    m = ("#f3e4c4", "#8fbccb", "#e8c295", "#f7efdf")[seed % 4]
    with at(size=0.8):
        fence(4.2, 4.0, 0.55, "#e6cfa0")
        _cube(1.9, 1.7, 1.25, -0.95, 0.95, m)
        _cube(1.5, 1.4, 1.0, 1.05, 1.1, "#f7efdf" if seed % 2 else "#e8c295", 1, False)
        turned(LOW_DOME, -0.95, 0.95, 1.22, m, 32, size=0.66)
        box(1.86, 0.04, 0.13, -0.95, 0.09, 1.0, mat("lattice", 0.5), soft=0)
        tree(1.3, -0.9, 0.95, "palm", seed)
        for i in range(3):
            jug(-1.3 + i * 0.42, -1.1 - 0.12 * (i % 2), 0.42, ("clay", "girih_brick", "clay")[i], 0)


def oasis(seed):
    with at(size=0.95):
        points = bay(2.7, 1.9, 0, 0, seed % 9)
        slab([(x * 1.2, y * 1.24) for x, y in points], 0.02, 0, "#8fae5a")
        slab([(x * 1.06, y * 1.07) for x, y in points], 0.03, 0, "#dcc08a")
        slab(points, 0.04, 0, water_material())
        for i, (x, y) in enumerate(((-1.35, 0.55), (1.2, 0.8), (1.45, -0.45))):
            tree(x, y, 0.85, "palm", seed + i)


def home_turkiya(seed):
    from kit import house

    with at(size=0.8):
        fence(4.2, 4.0, 0.5, "#efe6d2")
        with at(-0.7, 0.95):
            house(2.5, 1.7, 1.35, ("#f7f0e0", "#f1dcb2", "#e9c7a4")[seed % 3], ("turquoise", "wood", "cobalt")[seed % 3], seed % 2 == 0, "#bf5b3e", True)
        tree(1.45, 1.1, 0.9, "cypress", seed)
        tree(1.3, -0.9, 0.85, "olive", seed)
        cyl(0.34, 0.05, -1.1, -1.0, 0.42, "white", n=24)
        cyl(0.03, 0.42, -1.1, -1.0, 0, "wood_dark", n=8, soft=0)
        for k in (-0.5, 0.5):
            cyl(0.13, 0.26, -1.1 + k, -1.0, 0, "red", n=14)


def tulips(seed):
    with at(0, 0, 0, 0):
        for i, m in enumerate(("red", "yellow", "pink", "white")):
            box(2.9, 0.36, 0.1, 0, -0.85 + i * 0.56, 0, "leaf_dark", soft=0.03)
            for k in range(14):
                ball(0.075, -1.35 + k * 0.207, -0.85 + i * 0.56 + 0.07 * (-1) ** k, 0.24, m, (0.9, 0.9, 1.3), detail=1)


def home_italiya(seed):
    m = ("#f0c987", "#e8a872", "#f3dfba")[seed % 3]
    with at(size=0.8):
        with at(-0.45, 0.7, 0, 0):
            cottage(2.3, 1.6, 0.86, m, "#c2613f", 0.45, "wood", 3, 2, True, "#f7efdf")
        with at(1.25, 0.85):
            cottage(1.2, 1.3, 0.86, m, "#c2613f", 0.4, "wood", 2, 1, False, "#f7efdf")
        for i, (x, y) in enumerate(((-2.0, 0.2), (-1.8, 1.7), (2.0, -0.6))):
            tree(x, y, 0.85, "cypress", seed + i)
        for x in (0.5, 1.4):  # a pergola with a table
            for y in (-1.5, -0.75):
                cyl(0.04, 0.85, x, y, 0, "wood", n=8, soft=0)
        for i in range(5):
            box(1.15, 0.06, 0.05, 0.95, -1.5 + i * 0.19, 0.85, "wood", soft=0)
        for i in range(6):
            ball(0.2, 0.5 + i * 0.18, -1.1 + 0.2 * (i % 2), 0.93, "leaf", (1, 1, 0.5), 0.3, i % 5, 2)
        box(0.62, 0.36, 0.3, 0.95, -1.12, 0, "white", soft=0.02)


def vineyard(seed):
    for i in range(4):
        y = -0.95 + i * 0.62
        box(3.0, 0.3, 0.03, 0, y, 0, "#b98a5c", soft=0)
        for k in range(8):
            ball(0.22, -1.35 + k * 0.385, y, 0.34, ("leaf", "#7fa64a")[k % 2], (1.05, 0.7, 0.85), 0.28, (k + i) % 6, 2)
            if (k + i) % 2:
                ball(0.07, -1.35 + k * 0.385, y - 0.16, 0.24, "#7a2f4a", (1, 1, 1.4), detail=1)
        for k in (-1.52, 0, 1.52):
            cyl(0.03, 0.56, k, y, 0, "wood_dark", n=6, soft=0)


def home_fransiya(seed):
    m = ("#f4ead2", "#ecdcbc", "#f9f3e6")[seed % 3]
    with at(size=0.8):
        with at(-0.4, 0.75):
            cottage(2.4, 1.6, 0.86, m, "#6d7b86", 1.05, "cobalt", 3, 2, True)
            for x in (-0.6, 0.6):  # windows in the roof
                box(0.36, 0.5, 0.42, x, -0.42, 1.9, m, soft=0.02)
                box(0.22, 0.03, 0.26, x, -0.68, 1.97, lamp(), soft=0)
                with at(x, -0.42, 2.32, 90):
                    _gable(0.52, 0.42, 0.2, 0, "#6d7b86")
        tree(1.65, 0.9, 0.95, "round", seed)
        tree(-2.0, -0.5, 0.75, "light", seed + 1)
        flowers(0.95, -0.75, 1.3, 0.5, ("pink", "white", "red"), 14, seed)
        flowers(-0.95, -0.75, 0.9, 0.5, ("yellow", "white", "red"), 10, seed + 1)


def sunflowers(seed):
    pick = random.Random(seed)
    slab(rect(3.1, 2.4, 0, -1.2), 0.03, 0, "#8a9a4a")
    for i in range(5):
        for k in range(9):
            x, y, h = -1.35 + k * 0.335, -0.95 + i * 0.47, pick.uniform(0.34, 0.5)
            cyl(0.025, h, x, y, 0, "leaf_dark", n=5, soft=0)
            ball(0.12, x, y, h * 0.4, "leaf", (1.2, 1, 0.5), detail=1)
            cyl(0.13, 0.03, x, y, h, "yellow", n=12, tilt=(38, 0), soft=0)
            cyl(0.06, 0.045, x, y - 0.005, h, "#6b4630", n=10, tilt=(38, 0), soft=0)


def home_angliya(seed):
    with at(size=0.86):
        with at(0, 0.75):
            row(3, ("#b5583f", "#c46a4e", "#a5503a")[seed % 3:] + ("#b5583f", "#c46a4e", "#a5503a")[: seed % 3], "#5f6b73", 2, 1.12, 1.5, 0.7)
        for i in range(3):
            x = -1.12 + i * 1.12
            box(1.02, 0.95, 0.03, x, -0.65, 0, "#8fb863", soft=0)
            for k in (0, 2, 3):
                bush(x - 0.4 + k * 0.27, -1.12, 0.62, "leaf_dark" if k % 2 else "leaf", k + i)
            box(0.26, 0.95, 0.04, x - 0.13, -0.65, 0, "stone", soft=0)
        tree(1.5, -0.5, 0.6, "round", seed)


def pond(seed):
    points = bay(2.7, 1.8, 0, 0, seed % 9)
    slab([(x * 1.12, y * 1.15) for x, y in points], 0.03, 0, "#c9bd97")
    slab(points, 0.045, 0, water_material())
    for i, (x, y, t) in enumerate(((-0.5, 0.15, 10), (0.1, -0.2, 200), (0.55, 0.25, 160))):  # ducks
        with at(x, y, 0.06, t):
            ball(0.13, 0, 0, 0.04, "white" if i else "#8a6a4a", (1.5, 0.9, 0.8), detail=2)
            ball(0.07, 0.16, 0, 0.18, "white" if i else "#3f7f5f", detail=2)
            box(0.08, 0.05, 0.025, 0.24, 0, 0.165, "apricot", soft=0)
    for x, y, k in ((-1.5, 0.75, "round"), (1.5, 0.7, "dark")):
        tree(x, y, 0.72, k, seed)
    with at(0.2, -1.2, 0, 180):  # a bench
        box(0.8, 0.26, 0.05, 0, 0, 0.2, "wood", soft=0.01)
        box(0.8, 0.05, 0.2, 0, -0.13, 0.27, "wood", soft=0.01)
        for s in (-0.32, 0.32):
            box(0.06, 0.24, 0.2, s, 0, 0, "dark", soft=0)


def home_shotlandiya(seed):
    with at(size=0.85):
        with at(-0.3, 0.6):
            cottage(2.5, 1.35, 0.95, "#fbf8f0", "#56626b", 0.75, ("red", "cobalt", "leaf_dark")[seed % 3], 3, 1, True)
        for i in range(13):  # a wall of loose stones
            a = i / 12
            x, y = (-1.9 + 3.8 * a, -1.25 - 0.12 * math.sin(a * 6))
            if abs(x + 0.2) > 0.42:
                rock(x, y, 0.2, ("#9a9184", "#aaa294")[i % 2], i)
        tree(1.65, 0.8, 0.8, "pine", seed)
        for i in range(2):
            cyl(0.26, 0.34, 1.2 + 0.05 * i, -0.55 + i * 0.5, 0.26, "#d9b75a", n=20, tilt=(0, 90))


def home_nyu_york(seed):
    pick = random.Random(seed)
    with at(size=0.86):
        for i in range(3):  # brown houses with stairs in front
            x, h = -1.14 + i * 1.14, 1.95 + 0.28 * ((i * 2 + seed) % 3)
            m = ("#9a5a42", "#b5735a", "#c9a27c", "#8a4a3a")[(i + seed) % 4]
            box(1.1, 1.5, h, x, 0.75, 0, m, soft=0.02)
            box(1.16, 1.58, 0.13, x, 0.75, h - 0.06, "#6b4334", soft=0.02)
            for f in range(int(h / 0.62)):
                for k in range(3):
                    if f == 0 and k == 0:
                        box(0.24, 0.05, 0.5, x - 0.32, -0.01, 0.2, "wood_dark", soft=0)
                        for s in range(3):
                            box(0.34, 0.16, 0.2 - s * 0.06, x - 0.32, -0.1 - s * 0.14, 0, "#c9a27c", soft=0)
                        continue
                    box(0.2, 0.04, 0.34, x - 0.32 + k * 0.32, -0.005, 0.22 + f * 0.6, lamp(), soft=0)
        cyl(0.24, 0.36, pick.choice((-1.14, 0, 1.14)), 0.95, 2.3, "wood", n=16)
        tree(-0.6, -0.95, 0.72, "maple", seed)
        tree(1.0, -0.95, 0.72, "maple", seed + 1)


def court(seed):
    """A field for basketball"""
    box(3.0, 2.0, 0.05, 0, 0, 0, "#c96f4a", soft=0.01)
    for w, d, x, y in ((2.8, 0.04, 0, 0.88), (2.8, 0.04, 0, -0.88), (0.04, 1.8, -1.38, 0), (0.04, 1.8, 1.38, 0), (0.04, 1.8, 0, 0)):
        box(w, d, 0.012, x, y, 0.05, "white", soft=0)
    ring(0.32, 0.04, 0.012, 0, 0, 0.05, "white", 24)
    for s in (-1, 1):
        cyl(0.03, 1.0, s * 1.45, 0, 0, "dark", n=8, soft=0)
        box(0.04, 0.5, 0.36, s * 1.38, 0, 0.85, "white", soft=0.01)
        ring(0.12, 0.03, 0.03, s * 1.24, 0, 0.9, "apricot", 16)
    ball(0.09, 0.45, -0.3, 0.14, "apricot", detail=2)


def home_ranch(seed):
    with at(size=0.86):
        with at(-0.45, 0.8):
            cottage(2.4, 1.4, 0.95, "#c08a5a", "#8a4f3a", 0.6, "wood_dark", 3, 1, True, "#efe2c6")
            box(2.4, 0.7, 0.06, 0, -1.05, 0.78, "#8a4f3a", soft=0.01, tilt=(8, 0))
            for x in (-1.1, -0.35, 0.4, 1.1):
                cyl(0.04, 0.78, x, -1.32, 0, "wood", n=8, soft=0)
            box(2.4, 0.7, 0.1, 0, -1.05, 0, "wood", soft=0.01)
        with at(1.55, 0.7):  # a wheel that pumps water with the wind
            for a in range(4):
                x, y = math.cos(a * 1.571 + 0.785) * 0.3, math.sin(a * 1.571 + 0.785) * 0.3
                cable((x, y, 0), (x * 0.25, y * 0.25, 1.95), "steel", 0.025)
            for i in range(10):
                a = i * math.pi / 5
                with at(0, -0.1, 1.98):
                    wall([(0.06 * math.cos(a - 0.3), 0.06 * math.sin(a - 0.3)), (0.42 * math.cos(a - 0.2), 0.42 * math.sin(a - 0.2)), (0.42 * math.cos(a + 0.2), 0.42 * math.sin(a + 0.2)), (0.06 * math.cos(a + 0.3), 0.06 * math.sin(a + 0.3))], 0.02, 0, 0, 0, "red" if i % 2 else "white", soft=0)
        for i in range(7):
            cyl(0.04, 0.45, -1.9 + i * 0.63, -1.6, 0, "wood_dark", n=6, soft=0)
        for z in (0.2, 0.38):
            cable((-1.9, -1.6, z), (1.88, -1.6, z), "wood", 0.025)


def horses(seed):
    from kit import horse

    horse(-0.7, 0.1, 12, 0.95, "#a5673a", "#4a2c1c")
    horse(0.75, -0.35, 176, 0.9, "#e9dcc4", "#8a6a4a")


def home_avstraliya(seed):
    with at(size=0.86):
        with at(-0.3, 0.55):  # a house with a wide roof against the sun
            box(2.3, 1.3, 0.85, m=("#fbf5e6", "#dfeae6", "#f3e2c0")[seed % 3], soft=0.03)
            _roof(3.2, 2.3, 0.72, 0.82, ("#b35a3c", "#7f9a94", "#c97a4a")[seed % 3])
            for x in (-1.45, -0.72, 0, 0.72, 1.45):
                cyl(0.035, 0.84, x, -1.02, 0, "white", n=8, soft=0)
            box(3.0, 0.5, 0.08, 0, -0.85, 0, "wood", soft=0.01)
            box(0.36, 0.05, 0.62, 0, -0.67, 0.06, ("turquoise", "red", "cobalt")[seed % 3], soft=0.01)
            for x in (-0.72, 0.72):
                box(0.42, 0.05, 0.34, x, -0.66, 0.34, lamp(), soft=0.01)
        cyl(0.36, 0.72, 1.62, 0.9, 0, "#8fa3a0", n=24)
        tree(1.6, -0.7, 0.85, "gum", seed)


def kangaroos(seed):
    kangaroo(-0.8, 0.2, 14, 1.1)
    kangaroo(0.35, -0.3, 172, 1.2, "#c48a58")
    kangaroo(0.95, 0.35, 160, 0.75)
