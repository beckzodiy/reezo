"""The landmarks of the fourth units, which came into the regions of Uzbekistan last. Each stands around its own middle and
looks towards -y, like the ones in regions.py."""

import math
import random

from kit import (DOME, LOW_DOME, _band, _roof, arcade, arch, at, ball, battlements, bay, boat, box, bush, cable, camel, car,
                 cottage, cyl, dome, flag, flowers, fountain, gondola, hill, horse, jug, lake, lamp, mat, minaret, mountain, plane,
                 plaza, portal, pylon, rails, rect, ribbon, rock, slab, stall, street_lamp, tapchan, track, tree, turned, wall,
                 water_material)


def navoiy_teatri():
    """Tashkent: the Navoi theatre with its three arches, and the fountain before it"""
    plaza(7.4, 6.6, 0, -0.2)
    m = mat("bricks_pale", 1.4)
    with at(0, 1.35, 0.1):
        box(5.4, 2.6, 1.7, 0, 0.3, 0, "#e9cd9c", soft=0.04)
        box(5.5, 2.7, 0.12, 0, 0.3, 1.68, "white", soft=0.03)
        box(3.0, 1.9, 1.25, 0, 0.75, 1.78, "#e9cd9c", soft=0.04)
        box(3.1, 2.0, 0.12, 0, 0.75, 3.0, "white", soft=0.03)
        box(2.94, 0.04, 0.34, 0, -0.21, 2.45, mat("vines", 0.7), soft=0)
        for s in (-1, 1):  # the halls beside the entrance
            for i in range(3):
                x = s * (1.75 + i * 0.4)
                wall(arch(0.26, 0.8), 0.05, x, -1.04, 0.45, lamp("glass", 3.0), soft=0)
            box(1.24, 0.05, 0.16, s * 2.06, -1.03, 1.42, mat("lattice_brick", 0.6), soft=0)
    with at(0, -0.15, 0.1):  # the three arches
        holes = [arch(0.78, 1.55, x, 0.12) for x in (-1.0, 0, 1.0)]
        wall(rect(3.3, 2.35), 0.34, 0, 0, 0, m, holes, soft=0.02)
        box(3.3, 0.9, 0.2, 0, 0.75, 2.12, "#e9cd9c", soft=0.02)
        box(3.42, 1.32, 0.12, 0, 0.55, 2.33, "white", soft=0.03)
        box(3.1, 0.04, 0.26, 0, -0.03, 1.86, mat("girih", 0.8), soft=0)
        box(3.2, 0.06, 1.75, 0, 0.84, 0.0, lamp("wood_dark", 2.0), soft=0)
        for k in (-1, 1):
            cyl(0.27, 2.75, k * 1.82, 0.22, 0, m, top=0.21, n=28)
            cyl(0.26, 0.22, k * 1.82, 0.22, 2.2, mat("vines", 0.6), n=28, soft=0)
            dome(0.2, k * 1.82, 0.22, 2.75, "turquoise")
        for i in range(3):
            box(3.7 - i * 0.12, 0.3, 0.11, 0, -0.5 + i * 0.22 - 0.1, i * 0.05, "white", soft=0.02)
    with at(0, -2.05, 0.1):
        fountain(0, 0, 1.12)
        for i in range(10):  # its bowl is a boll of cotton
            a = i * math.pi / 5
            ball(0.17, math.cos(a) * 0.34, math.sin(a) * 0.34, 0.98, "cotton", (1, 1, 1.1), 0.12, i % 3, 2)
    for k in (-1, 1):
        flowers(k * 2.35, -2.15, 1.5, 0.9, ("red", "white", "yellow"), 24, k + 5)
        flowers(k * 2.6, -0.75, 1.0, 0.5, ("pink", "white"), 12, k + 3)
        street_lamp(k * 1.35, -3.1, 0.1)
        tree(k * 3.3, 0.2, 0.75, "poplar", k + 4)


def amirsoy():
    """Tashkent region: the slopes and the ropeway of Amirsoy"""
    mountain(-1.9, 3.3, 3.0, 4.0, "#d3e0ea", 0.9, 3)
    mountain(1.9, 3.7, 2.7, 3.2, "#d3e0ea", 0.9, 8)
    slab(bay(8.2, 6.4, 0, -0.4, 3), 0.05, 0, "snow")
    # Two slopes come down from the mountain
    for points, m in (([(-1.2, 2.2), (-0.1, 1.1), (-1.1, 0.0), (0.0, -1.3), (-0.6, -2.7)], "#e4eff8"), ([(2.2, 2.4), (1.7, 1.2), (2.7, 0.1), (1.6, -1.2), (1.9, -2.6)], "#e9f2f9")):
        way = []
        for (ax, ay), (bx, by) in zip(points, points[1:]):
            way += [(ax + (bx - ax) * (0.5 - math.cos(i / 6 * math.pi) / 2), ay + (by - ay) * i / 6) for i in range(6)]
        ribbon(way + [points[-1]], 0.85, 0.05, m, 0.03)
        for i, (x, y) in enumerate(way[2::4]):
            flag(x + (0.42 if i % 2 else -0.42), y, 0.42, "red" if i % 2 else "cobalt", 0.05, 0.42)
    # The ropeway
    low, high = (-3.1, -2.6, 1.55), (-0.9, 3.1, 4.2)
    for t in (0.02, 0.32, 0.62):
        x, y, z = (a + (b - a) * t for a, b in zip(low, high))
        cyl(0.07, z, x, y, 0, "steel", top=0.05, n=10, soft=0)
        box(0.72, 0.09, 0.08, x, y, z, "steel", soft=0.02)
    for s in (-0.3, 0.3):
        cable((low[0] + s, low[1], low[2] + 0.05), (high[0] + s, high[1], high[2]), "dark", 0.016)
        for t, m in ((0.14, "red"), (0.46, "yellow"), (0.76, "red")) if s > 0 else ((0.28, "cobalt"), (0.55, "red")):
            x, y, z = (a + (b - a) * t for a, b in zip(low, high))
            with at(x + s, y, 0):
                gondola(0, 0, z + 0.05, m)
    for x, y, turn, size in ((0.75, -2.45, -8, 0.95), (3.0, -1.55, -14, 0.82), (-2.35, -0.95, 12, 0.72)):
        with at(x, y, 0.04, turn, size):
            cottage(1.9, 1.5, 0.8, "wood", "snow", 0.95, "red", 3, 1, True, "#e8cfa5")
            box(2.1, 0.55, 0.1, 0, -0.98, 0, "wood_dark", soft=0.02)
    for i, m in enumerate(("red", "yellow", "turquoise", "cobalt", "apricot")):  # skis in the snow
        box(0.055, 0.02, 0.62, -0.95 + i * 0.13, -3.05, 0.04, m, 0, 0.005, tilt=(-7, 0))
    for i, (x, y) in enumerate(((-3.5, 0.5), (3.6, 0.3), (0.75, 0.6), (3.7, -2.9), (-1.7, -2.9), (0.55, 1.6), (-2.9, 1.3))):
        tree(x, y, 0.7, "pine", i)


def qamchiq():
    """The railway tunnel under the pass Qamchiq, the way from Tashkent region to Namangan region"""
    mountain(-1.6, 2.9, 3.5, 3.6, seed=4, snow=0.5)
    mountain(2.0, 3.3, 3.0, 2.8, seed=9, snow=0.42)
    hill(-1.1, 1.5, 4.8, 2.6, 1.9, "#9aa765", 3)
    out = -0.75  # so far before the mountain is the mouth of the tunnel. Otherwise the slope fills it
    turn_ = [i / 16 * math.pi / 2 for i in range(17)]
    way = [(-1.05, out + 0.6), (-1.05, out)] + [(-1.05 + 3.7 * (1 - math.cos(a)), out - 0.3 - 1.85 * math.sin(a)) for a in turn_]
    way += [(3.4, -2.93), (4.4, -2.97), (5.4, -2.98)]
    rails(way, 0.36)
    with at(-1.05, out):
        hole = arch(1.3, 1.5, rise=0.5)
        wall([(-1.75, 0), (1.75, 0), (1.55, 1.6), (0.95, 2.15), (-0.95, 2.15), (-1.55, 1.6)], 0.8, 0, 0, 0, "stone", [hole], soft=0.04)
        wall(arch(1.62, 1.72, rise=0.5), 0.08, 0, -0.06, 0, "white", [arch(1.3, 1.5, rise=0.5)], soft=0.01)
        box(1.4, 0.05, 1.5, 0, 0.42, 0, "#1b2226", soft=0)  # from here on it is dark
        box(1.35, 0.06, 0.2, 0, -0.05, 1.8, "cobalt", soft=0.02)
        for s in (-1, 1):
            ball(0.07, s * 0.78, -0.12, 1.32, lamp("white", 40.0), detail=2)

    track("fast", way, 0.09, seen=(0.35, None), count=3, stop=4.7)  # it waits at the small station
    for x, y in ((0.35, -0.9), (-1.75, -1.9), (1.9, -1.85), (2.9, -3.65)):
        cyl(0.045, 1.5, x, y, 0, "steel", n=8, soft=0)
        box(0.5, 0.04, 0.04, x + (0.22 if x < 0 or y < -3 else -0.22), y, 1.38, "steel", soft=0)
    with at(-0.35, -3.62, 0, -6):  # a small station, to which the path from the road leads
        box(2.5, 0.72, 0.14, 0, 0, 0, "stone", soft=0.03)
        box(2.5, 0.1, 0.03, 0, 0.3, 0.14, "white", soft=0)
        box(0.62, 0.2, 0.05, -0.55, 0.02, 0.32, "wood", soft=0.01)
        for s in (-0.24, 0.24):
            box(0.05, 0.18, 0.2, -0.55 + s, 0.02, 0.14, "dark", soft=0)
        for s in (-0.34, 0.34):
            cyl(0.025, 0.72, 0.5 + s, 0.05, 0.14, "steel", n=8, soft=0)
        box(0.82, 0.05, 0.24, 0.5, 0.05, 0.66, "cobalt", soft=0.02)
    for i, (x, y) in enumerate(((-3.3, 0.3), (-3.3, -1.25), (1.6, -0.6), (3.4, -1.1), (-3.2, -2.6), (2.5, -0.35))):
        tree(x, y, 0.72, "juniper" if i % 2 else "round", i)
    for i, (x, y) in enumerate(((-2.4, -2.2), (0.9, -1.35), (-2.35, -3.3))):
        rock(x, y, 0.3, "stone_dark", i)


def mingtepa():
    """Andijan region: Mingtepa, the old town of Davan, which was famous for its horses"""
    mud = mat("mud", 2.0)
    slab(rect(7.4, 4.6, 0, -1.4), 0.06, 0, "#d9c088")
    hill(0, 2.2, 7.6, 2.8, 0.7, "#c2b172", 4)
    with at(0, 1.5, 0.05):  # the walls of the inner town, stamped out of clay
        for x, w, h in ((-2.72, 1.2, 1.45), (-1.95, 1.0, 1.05), (-1.15, 1.3, 1.6), (1.25, 1.2, 1.7), (2.1, 1.1, 1.2), (2.8, 1.0, 0.8)):
            box(w, 0.62, h, x, 0.35, 0, mud, soft=0.12)
            for k in range(3):  # it was stamped layer by layer
                box(w * 0.985, 0.645, 0.035, x, 0.35, 0.28 + k * h * 0.28, "#bd935f", soft=0)
        for x, h in ((-3.45, 1.95), (-0.45, 2.5), (0.55, 2.4), (3.4, 1.5)):
            cyl(0.52, h, x, 0.25, 0, mud, top=0.42, n=24, soft=0.08)
            for i in range(7):
                a = i * 0.9
                if (i * 3 + int(h * 10)) % 5:
                    box(0.2, 0.24, 0.22, x + math.cos(a) * 0.32, 0.25 + math.sin(a) * 0.32, h - 0.05, mud, a * 57, 0.05)
        box(1.0, 0.4, 0.5, 0.05, 0.4, 1.75, mud, soft=0.08)
        box(0.62, 0.05, 1.7, 0.05, 0.6, 0, "#4a3a2b", soft=0)
    for x, y, w, d in ((2.35, 0.1, 1.9, 1.2), (2.75, -1.1, 1.3, 0.9)):  # the foundations that were dug out
        ribbon([(x - w / 2, y - d / 2), (x + w / 2, y - d / 2), (x + w / 2, y + d / 2), (x - w / 2, y + d / 2), (x - w / 2, y - d / 2)], 0.2, 0.05, mud, 0.26)
    jug(2.1, 0.05, 0.6, "girih_brick", 0.06)
    jug(2.55, 0.2, 0.44, "vines", 0.06)
    # The horses for which an emperor sent his army over the mountains
    for x, y, turn, size, m, mane, cloth in ((-2.3, -0.75, 8, 1.35, "#d99a45", "#f3dfb4", None), (-0.25, -0.75, 172, 1.3, "#a9622f", "#4b2c1c", None), (-1.3, -2.1, 6, 1.45, "#e0a94f", "#7a4627", "ikat"),
                                              (0.95, -2.15, 186, 1.38, "#f1e6d2", "#c9b18a", "atlas_red"), (2.9, -2.5, 164, 1.2, "#7b4526", "#2f1d14", None), (-3.2, -2.5, 20, 0.85, "#d99a45", "#f3dfb4", None)):
        horse(x, y, turn, size, m, mane, cloth)
    for i in range(6):
        bush(-3.4 + i * 1.35, -3.1 + 0.3 * (i % 2), 0.8, "#a7a564", i)
    cyl(0.03, 0.8, 3.45, -0.3, 0, "wood_dark", n=6, soft=0)
    box(0.7, 0.05, 0.4, 3.45, -0.32, 0.6, "cobalt", soft=0.02)


def shohimardon():
    """Fergana region: the blue lake Ko'lqubbon above Shohimardon, and the ropeway that leads to it"""
    mountain(-2.7, 3.3, 2.9, 3.7, seed=1, snow=0.5)
    mountain(0.6, 4.1, 2.7, 3.1, seed=6, snow=0.55)
    mountain(3.2, 3.0, 2.5, 3.2, seed=11, snow=0.45)
    water = bay(6.4, 4.3, -0.2, 0.0, 12)
    slab([(x * 1.1 + 0.02, y * 1.14) for x, y in water], 0.02, 0, "#cbbf9b")
    slab(water, 0.045, 0, "#2f8fc4")
    slab([(x * 0.985, y * 0.98) for x, y in water], 0.05, 0, water_material())
    boat(-1.4, 0.5, 14, "white", "red")
    boat(1.1, -0.55, -20, "yellow", "cobalt")
    low, high = (3.1, -2.7, 1.6), (-3.1, 1.9, 3.3)
    for t in (0.02, 0.98):
        x, y, z = (a + (b - a) * t for a, b in zip(low, high))
        pylon(x, y, z)
    for s in (-0.3, 0.3):
        cable((low[0], low[1] + s, low[2] + 0.06), (high[0], high[1] + s, high[2] + 0.06), "dark", 0.016)
        for i in range(4):  # chairs for two
            t = 0.16 + i * 0.22 + (0.1 if s > 0 else 0)
            x, y, z = (a + (b - a) * t for a, b in zip(low, high))
            cyl(0.014, 0.42, x, y + s, z - 0.36, "dark", n=6, soft=0)
            box(0.4, 0.26, 0.05, x, y + s, z - 0.42, ("red", "yellow", "turquoise")[i % 3], 0, 0.02)
            box(0.4, 0.04, 0.26, x, y + s + 0.12, z - 0.4, ("red", "yellow", "turquoise")[i % 3], 0, 0.01)
    with at(-2.5, -2.55, 0, 10):  # a place to drink tea over the water
        box(1.7, 1.2, 0.1, 0, 0, 0.12, "wood", soft=0.02)
        for x in (-0.75, 0.75):
            for y in (-0.5, 0.5):
                cyl(0.045, 1.05, x, y, 0, "wood_dark", n=8, soft=0)
        _roof(2.05, 1.55, 0.55, 1.05, "#4f9aa0")
        tapchan(0, 0, 0.18)
    for i, (x, y) in enumerate(((-3.6, -0.7), (3.5, -0.4), (2.2, 1.9), (-1.6, 2.3), (0.7, 2.25), (3.6, 1.2), (-0.7, -2.9), (1.2, -2.6), (3.7, -1.6))):
        tree(x, y, 0.75, "juniper", i)
    for i, (x, y) in enumerate(((1.95, -2.0), (-0.5, -2.35), (-3.3, -1.6))):
        rock(x, y, 0.3, "stone_dark", i)


def shirin():
    """Sirdaryo region: the power station of Shirin, whose highest chimney has 350 metres"""
    plaza(7.4, 5.2, 0, 0.5)
    with at(0.1, 1.0, 0.1):
        box(5.6, 1.5, 1.7, 0, 0, 0, "white", soft=0.04)
        box(5.62, 1.52, 0.2, 0, 0, 1.38, "turquoise", soft=0.01)
        for i in range(9):
            box(0.36, 0.05, 0.85, -2.4 + i * 0.6, -0.76, 0.32, lamp("glass", 2.6), soft=0.01)
        for i in range(5):
            box(0.75, 1.0, 0.5, -2.2 + i * 1.1, 0.0, 1.7, "steel", soft=0.05)
        box(6.0, 1.1, 0.8, 0.0, -1.2, 0, "#e9dcc0", soft=0.04)
        for i in range(8):
            box(0.4, 0.05, 0.3, -2.55 + i * 0.73, -1.76, 0.28, lamp("glass", 2.2), soft=0.01)
    for x, y, h, r in ((-2.3, 2.45, 6.2, 0.36), (-0.1, 2.7, 7.6, 0.42), (2.2, 2.45, 6.2, 0.36)):
        thin = r * 0.6
        parts = 11
        for i in range(parts):
            a, b = r + (thin - r) * i / parts, r + (thin - r) * (i + 1) / parts
            cyl(a, h / parts, x, y, h * i / parts, ("red" if i % 2 else "white") if i > 3 else "#d8d2c6", top=b, n=32, soft=0)
        cyl(thin * 1.08, 0.08, x, y, h, "dark", n=32)
        for k in range(3):
            a = k * 2.1 + 1.0
            ball(0.045, x + math.cos(a) * thin * 1.15, y + math.sin(a) * thin * 1.15, h - 0.2, lamp("red", 20.0, "#ff4a3a"), detail=1)
        for k, (dx, up, s) in enumerate(((0.25, 0.35, 0.3), (0.62, 0.62, 0.4), (1.1, 0.85, 0.48))):
            ball(s, x + dx, y, h + up, "cotton", (1.3, 1, 0.8), 0.3, k, 2)
    for i in range(4):  # where the lines begin
        x = -2.75 + i * 1.0
        box(0.5, 0.42, 0.5, x, -1.5, 0.1, "steel", soft=0.05)
        for k in (-0.14, 0.14):
            cyl(0.04, 0.3, x + k, -1.5, 0.6, "clay", n=10, soft=0)
    poles = ((2.6, -1.35), (3.4, -2.9))
    for x, y in poles:
        for sx in (-0.2, 0.2):
            for sy in (-0.16, 0.16):
                cable((x + sx, y + sy, 0), (x + sx * 0.25, y + sy * 0.25, 2.1), "steel", 0.03)
        cable((x, y, 2.05), (x, y, 2.6), "steel", 0.045)
        for z in (1.95, 2.35):
            box(1.15, 0.05, 0.06, x, y, z, "steel", soft=0)
    for s in (-0.52, 0.52):
        for z in (1.95, 2.35):
            cable((poles[0][0] + s, poles[0][1], z), (poles[1][0] + s, poles[1][1], z), "dark", 0.014)
            cable((0.25, -1.5, 0.95), (poles[0][0] + s, poles[0][1], z), "dark", 0.012)
    slab([(x, y) for x, y in bay(6.2, 1.15, -0.55, -2.9, 5)], 0.03, 0, "sand")
    slab([(x, y) for x, y in bay(5.8, 0.85, -0.55, -2.9, 5)], 0.045, 0, water_material())
    for i, x in enumerate((-3.4, 3.5)):
        tree(x, -0.5, 0.8, "poplar", i)


def temur_darvozasi():
    """Jizzakh region: the narrow gorge at Jizzakh through which the caravans had to go, and now the railway"""
    pick = random.Random(4)
    for side in (-1, 1):  # two cliffs
        for i in range(12):
            y = 3.0 - (i % 6) * 0.92
            x = side * (2.4 + (0.95 if i > 5 else 0) + pick.uniform(-0.1, 0.1))
            high = (3.6 if i > 5 else 2.7) * pick.uniform(0.85, 1.12) * (1.0 if y > -0.4 else 0.6)
            ball(0.86, x, y, 0.2, ("#a98a66", "#b8986f", "#9a7f63")[i % 3], (1.15, 1.05, high), 0.42, (i * 5 + side) % 6, 3)
    for side, x, m in ((1, 1.78, "white"), (-1, -1.85, "#e8d7b2")):  # what rulers let write into the rock, as lines without words
        with at(x, -0.55, 0.62, -side * 16):
            box(1.25, 0.16, 1.0, 0, 0, 0, m, soft=0.03, tilt=(-8, 0))
            for i in range(5):
                box(0.98 - 0.16 * (i % 2), 0.03, 0.065, 0, -0.09 + 0.0225 * (i + 1), 0.16 + i * 0.16, "#8a6a45", soft=0)

    def way(x, wave, step, deep, high):
        """From behind the cliff on the right, straight through the gorge, and then to the right and out of the picture"""
        points = [(x + wave * math.sin(i * step), 3.7 - i * 0.44) for i in range(14)]
        (ex, ey), turns = points[-1], [i / 12 * math.pi / 2 for i in range(13)]
        before = [(x + high * (1 - math.cos(a)), 3.7 + high * math.sin(a)) for a in turns[:0:-1]]
        after = [(ex + deep * (1 - math.cos(a)), ey - deep * math.sin(a)) for a in turns[1:]]
        return [(4.9, 3.7 + high)] + before + points + after + [(4.9, ey - deep)]

    stream = way(-0.98, 0.18, 0.7, 2.75, 2.5)
    ribbon(stream, 0.95, 0, "#d9c391", 0.012)
    ribbon(stream, 0.66, 0, water_material(), 0.026)
    line = way(0.12, 0.1, 0.5, 1.75, 1.6)
    rails(line, 0.36)
    track("fast", line, 0.1)
    ribbon(way(1.0, 0.1, 0.5, 0.9, 0.8), 0.72, 0, "slate", 0.04)["clear"] = True
    for i in range(7):
        box(0.05, 0.26, 0.012, 1.0 + 0.1 * math.sin(i), 3.2 - i * 0.78, 0.04, "white", soft=0)
    car(1.02, 0.4, 90, "yellow", 0.52)
    car(2.35, -2.95, -20, "red", 0.52)
    for i, (x, y, kind) in enumerate(((-2.2, -3.0, "round"), (-3.2, -2.3, "light"), (-1.75, -2.5, "bush"), (1.75, -2.15, "bush"))):
        bush(x, y, 1.0, "leaf_dark", i) if kind == "bush" else tree(x, y, 0.75, kind, i)


def shohi_zinda():
    """Samarkand: Shohi Zinda, the lane of blue mausoleums on the hill"""
    m = "brick"
    slab(rect(7.0, 2.4, 0, -3.3), 0.1, 0, mat("paving", 2.4))
    box(7.0, 4.5, 1.1, 0, 1.45, 0, "#c9b57f", soft=0.25)
    # Stairs lead up through the middle
    for i in range(10):
        box(1.35, 0.26, 0.12 + i * 0.112, 0, -1.7 + i * 0.22, 0, "white" if i % 2 else "stone", soft=0.02)
    slab(rect(1.35, 3.2, 0, 0.45), 0.03, 1.1, mat("paving", 1.6))
    houses = ((-1.0, -0.55, "girih", "vines", 0.62, "turquoise", 1.55), (1.0, -0.3, "vines", "girih_light", 0.58, "turquoise_light", 1.7),
              (-1.0, 1.25, "girih_light", "lattice", 0.66, "turquoise", 1.9), (1.0, 1.45, "girih", "vines", 0.64, "turquoise", 1.8))
    for x, y, face, edge, r, cap, h in houses:
        s = 1 if x > 0 else -1
        with at(x + s * 0.95, y, 1.05):
            box(1.7, 1.5, h * 0.82, 0, 0, 0, m, soft=0.04)
            dome(r, 0.1 * s, 0, h * 0.82, cap, 24 if s > 0 else 0, 0.5, face, spike=True)
        with at(x + s * 0.12, y, 1.05, -90 if s > 0 else 90):  # they look into the lane
            portal(1.45, h, 0.4, m, face, edge, "girih_light", 0.55, 0.72, 0.8)
    with at(0, 2.75, 1.05):
        portal(1.9, 2.4, 0.8, m, "girih", "vines", "girih_light", 0.52, 0.7, 0.9)
        for k in (-1, 1):
            box(1.6, 1.0, 1.35, k * 1.75, 0.5, 0, m, soft=0.04)
            dome(0.5, k * 1.75, 0.5, 1.35, "turquoise", 0, 0.35, "lattice")
    with at(0, -2.55, 0.1):  # the gate at the foot of the hill
        portal(2.3, 2.75, 0.85, m, "girih", "vines", "girih_light", 0.52, 0.7, 1.0, False)
        for k in (-1, 1):
            arcade_x = k * 2.05
            with at(arcade_x, 0.15):
                arcade(1.75, 1.15, 2, 0.9, m, "plaster", "lattice")
            dome(0.46, k * 2.05, 0.62, 1.2, "turquoise", low=True, ribs=16)
    for i, (x, y, kind) in enumerate(((-3.3, -2.9, "juniper"), (3.3, -2.9, "juniper"), (-3.25, 3.1, "round"), (3.25, 3.2, "dark"))):
        tree(x, y, 0.72, kind, i)


def maydanak():
    """Kashkadarya region: the observatory on the mountain Maydanak, 2600 metres above the sea"""
    mountain(-3.0, 4.2, 2.2, 1.9, seed=5, snow=0.5)
    mountain(2.6, 4.4, 2.4, 2.2, seed=2, snow=0.5)
    turned([(3.75, 0), (3.5, 0.35), (3.05, 0.85), (2.85, 1.05), (0.1, 1.12)], 0, 0.2, 0, "#a9a366", 64, 9, 0.06)
    pick = random.Random(9)
    for i in range(13):
        a = i * 0.483 + 3.3
        r = pick.uniform(3.0, 3.5)
        rock(math.cos(a) * r, 0.2 + math.sin(a) * r, pick.uniform(0.22, 0.4), "stone_dark", i)

    def eye(x, y, r, h, turn, open_=True):
        """A round house whose roof opens to the sky"""
        with at(x, y, 1.08, turn):
            cyl(r, h, m="white", n=48)
            cyl(r * 1.05, 0.1, z=h - 0.05, m="cobalt", n=48)
            for a in range(6):
                t = math.radians(a * 60 + 30)
                with at(math.cos(t) * r, math.sin(t) * r, h * 0.42, a * 60 + 120):
                    box(0.2, 0.05, 0.26, 0, 0, 0, lamp("glass", 3.0), soft=0.01)
            turned([(1.03, 0), (1.02, 0.16), (0.94, 0.42), (0.78, 0.68), (0.54, 0.88), (0.27, 0.99), (0.02, 1.03)], z=h, m="steel", n=64, ribs=0, size=r)
            if open_:
                for i in range(7):  # the opening goes from the edge to the top
                    a = math.radians(12 + i * 13)
                    box(r * 0.42, r * 0.28, 0.05, 0, -math.cos(a) * r * 1.0, h + math.sin(a) * r * 1.0, "#26333b", 0, 0, tilt=(90 - math.degrees(a), 0))
                cable((0, -r * 0.35, h + r * 0.45), (0, -r * 0.98, h + r * 1.12), "#eef3f5", r * 0.15)
                cable((0, -r * 0.93, h + r * 1.065), (0, -r * 1.0, h + r * 1.14), "turquoise", r * 0.165)

    eye(-1.45, 0.75, 1.02, 1.25, 12)
    eye(1.0, 1.35, 0.78, 1.05, -10)
    eye(1.95, -0.55, 0.6, 0.8, -16)
    with at(-0.35, -1.05, 1.08, 4):  # where the astronomers live
        box(1.9, 0.8, 0.62, m="plaster", soft=0.04)
        box(2.0, 0.9, 0.09, 0, 0, 0.6, "clay", soft=0.02)
        for i in range(4):
            box(0.24, 0.05, 0.28, -0.68 + i * 0.45, -0.41, 0.2, lamp(), soft=0.01)
    for i in range(14):  # the steps follow the side of the mountain
        t = i / 13
        y = -3.72 + 1.2 * t
        away = 0.2 - y
        z = 0 if away > 3.75 else 0.35 * (3.75 - away) / 0.25 if away > 3.5 else 0.35 + 0.5 * (3.5 - away) / 0.45 if away > 3.05 else min(1.08, 0.85 + (3.05 - away))
        box(0.66, 0.17, 0.16, 0.75 - 0.5 * t, y, z, "sand", 0, 0.02)
    for i, (x, y) in enumerate(((-3.1, -2.4), (3.0, -2.6), (-1.9, -3.1), (2.0, -3.3))):
        tree(x, y, 0.72, "juniper", i)


def sangardak():
    """Surkhandarya region: the waterfall Sangardak"""
    pick = random.Random(12)
    green = ("#8c9a5c", "#a08d6c", "#7f9253", "#95806a")
    for i in range(18):  # the wall of rock
        row = i // 9
        x = -3.5 + (i % 9) * 0.88 + pick.uniform(-0.12, 0.12)
        gap = abs(x) < 0.9
        ball(0.92, x, 2.75 - row * 0.62 + (0.35 if gap else 0), 0.4, green[(i * 5 + row) % 4], (1.05, 0.9, (3.1 if row == 0 else 1.75) * pick.uniform(0.85, 1.1) * (0.92 if gap else 1)), 0.26, i % 6, 3)
    foam, water = mat("#eef9fc"), mat("#bfe6f1")
    for z, y, w, h in ((1.62, 1.38, 1.15, 1.5), (0.72, 0.92, 1.55, 1.05), (0.0, 0.5, 1.95, 0.82)):  # it falls in three steps
        for i in range(9):
            x = -w / 2 + w * (i + 0.5) / 9
            box(w / 9 * 1.12, 0.14 + 0.05 * (i % 3), h, x, y - 0.03 * (i % 2), z, foam if (i * 7) % 3 else water, soft=0.045)
        for i in range(8):
            ball(0.17, -w / 2 + w * i / 7, y - 0.2, z + 0.03, foam, (1.2, 0.9, 0.7), 0.2, i % 4, 2)
        if z:
            box(w * 1.35, 0.5, 0.16, 0, y - 0.05, z - 0.13, "#8f8066", soft=0.05)
    lake(bay(4.6, 1.9, 0, -0.75, 8), "#c9b88c", 0.3)
    stream = [(0.2 + 0.5 * math.sin(i * 0.6), -1.3 - i * 0.3) for i in range(8)]
    ribbon(stream, 1.25, 0, "#c9b88c", 0.013)
    ribbon(stream, 0.9, 0, water_material(), 0.026)
    with at(0.55, -2.35, 0, 4):  # a small bridge of wood
        for i in range(9):
            t = i / 8
            box(0.2, 0.72, 0.06, -0.9 + 1.8 * t, 0, 0.12 + 0.26 * math.sin(math.pi * t), "wood", soft=0.01)
        for s in (-0.36, 0.36):
            for i in range(4):
                a, b = i / 4, (i + 1) / 4
                cable((-0.95 + 1.9 * a, s, 0.5 + 0.26 * math.sin(math.pi * a)), (-0.95 + 1.9 * b, s, 0.5 + 0.26 * math.sin(math.pi * b)), "wood_dark", 0.028)
            for i in range(5):
                a = i / 4
                cyl(0.025, 0.5, -0.95 + 1.9 * a, s, 0.03 + 0.26 * math.sin(math.pi * a), "wood_dark", n=6, soft=0)
    tapchan(-2.35, -2.2, 0, 8)
    for i, (x, y, kind) in enumerate(((-3.3, -0.6, "round"), (3.1, -0.5, "plane"), (-3.4, -2.9, "juniper"), (3.4, -2.5, "round"), (-1.4, -3.1, "light"))):
        tree(x, y, 0.75, kind, i)
    for i in range(9):
        rock(-2.7 + i * 0.7, -1.75 - 0.16 * (i % 3), 0.2 + 0.05 * (i % 3), "stone_dark", i)
    for i in range(6):
        if abs(-2.9 + i * 1.15) > 1.2:
            bush(-2.9 + i * 1.15, 0.75 - 0.3 * (i % 2), 1.0, "leaf_light", i)


def muruntov():
    """Navoiy region: the gold mine of Muruntov, one of the largest pits in the world"""
    layers = [(3.7, 0), (3.5, 0.75), (3.42, 1.25), (3.12, 1.25), (3.02, 0.95), (2.62, 0.95), (2.52, 0.65), (2.12, 0.65), (2.02, 0.36), (1.62, 0.36), (1.52, 0.1), (1.3, 0.1)]
    colors = ("#d2a970", "#dfbb81", "#d9b47a", "#c79a60", "#e3c48e", "#b98a53", "#dcb87f", "#ab7c49", "#d3ad74", "#9f7143", "#caa066")
    with at(-0.25, 1.05):
        for (r0, z0), (r1, z1), m in zip(layers, layers[1:], colors):
            _band(((r0, z0), (r1, z1)), m, 72)
        cyl(1.34, 0.11, m="#c79f69", n=48, soft=0)
        for x, y, z, turn, load in ((-0.35, 0.25, 0.11, 24, True), (1.45, 1.2, 0.36, 130, True), (-1.95, 1.0, 0.65, 62, False), (0.15, 2.85, 0.95, 178, True), (2.65, -0.35, 0.95, 84, False)):
            _truck(x, y, z, turn, 0.62, load)
        with at(0.65, -0.3, 0.11, 150, 0.8):  # an excavator
            box(0.62, 0.42, 0.16, 0, 0, 0, "dark", soft=0.04)
            box(0.5, 0.4, 0.34, 0, 0, 0.17, "red", soft=0.05)
            cable((0.2, 0, 0.4), (0.62, 0, 0.86), "red", 0.05)
            cable((0.62, 0, 0.86), (0.95, 0, 0.42), "red", 0.042)
            box(0.24, 0.3, 0.18, 0.98, 0, 0.24, "dark", soft=0.03)
    plaza(3.0, 1.15, 0.9, -3.0)
    with at(1.35, -2.95, 0.1):  # bars of gold
        for level, count in enumerate((4, 3, 2, 1)):
            for i in range(count):
                box(0.44, 0.3, 0.17, (i - (count - 1) / 2) * 0.48, 0, level * 0.175, "gold", soft=0.035)
    with at(-0.05, -3.0, 0.1, 0, 0.95):
        _truck(0, 0, 0, 8, 1.0, True)
    with at(-2.7, -2.75, 0, 8):  # where the ore is ground
        box(1.6, 0.95, 0.95, m="white", soft=0.04)
        box(1.62, 0.97, 0.13, 0, 0, 0.72, "cobalt", soft=0.01)
        for i in range(4):
            box(0.22, 0.05, 0.3, -0.55 + i * 0.37, -0.485, 0.25, lamp("glass", 2.4), soft=0.01)
        cyl(0.24, 1.3, 1.05, 0.05, 0, "steel", n=24)
        turned([(0.25, 0), (0.02, 0.2)], 1.05, 0.05, 1.3, "cobalt", 24)
    for i, (x, y) in enumerate(((3.4, -2.6), (3.0, -3.4), (-3.7, -1.9))):
        bush(x, y, 0.8, "#a7a564", i)


def _truck(x, y, z, turn, size, load=True):
    """One of the lorries as high as a house. It drives to the right"""
    with at(x, y, z, turn, size):
        box(1.1, 0.5, 0.14, 0, 0, 0.22, "dark", soft=0.02)
        box(0.34, 0.5, 0.4, 0.42, 0, 0.3, "yellow", soft=0.04)
        box(0.06, 0.4, 0.17, 0.585, 0, 0.5, lamp("glass", 2.0), soft=0.01)
        wall([(-0.72, 0.42), (0.2, 0.36), (0.62, 0.78), (0.26, 0.78), (0.2, 0.84), (-0.78, 0.84)], 0.62, 0, -0.31, 0, "yellow", soft=0.02)
        if load:
            ball(0.3, -0.26, 0, 0.8, "#c08a4c", (1.35, 0.9, 0.62), 0.3, 2, 2)
        for sx, r in ((-0.36, 0.2), (0.4, 0.2)):
            for sy in (-0.32, 0.2):
                cyl(r, 0.12, sx, sy + 0.12, r, "dark", n=18, tilt=(90, 0), soft=0.02)
                cyl(r * 0.45, 0.13, sx, sy + 0.125, r, "yellow", n=12, tilt=(90, 0), soft=0)


def ark():
    """Bukhara: the Ark, the fortress of the emirs"""
    m = mat("bricks_pale", 1.5)
    slab([(-3.7, -3.2), (3.7, -3.2), (3.6, -0.4), (-3.6, -0.4)], 0.06, 0, mat("paving", 2.4))

    def bank(points, y0, h, back):
        """A wall that leans back"""
        with at(0, y0):
            for ax, bx in points:
                wide = bx - ax
                box(wide, 0.7, h, (ax + bx) / 2, 0.55, 0, "#d9ad74", soft=0.03, tilt=(-back, 0))
                count = max(2, round(wide / 0.62))
                for i in range(count):  # it swells like a row of bundles
                    x = ax + wide * (i + 0.5) / count
                    cable((x, 0.2, -0.05), (x, 0.2 + h * math.tan(math.radians(back)), h), "#dfb67f" if i % 2 else "#d6a970", wide / count * 0.44)
                for z in (0.5, 1.0, 1.5, 2.0):
                    if z < h - 0.1:
                        for i in range(int(wide / 0.31)):
                            box(0.05, 0.16, 0.05, ax + 0.15 + i * 0.31, z * math.tan(math.radians(back)) - 0.12, z, "wood_dark", soft=0)
        for ax, bx in points:
            battlements(bx - ax, (ax + bx) / 2, y0 + 0.2 + h * math.tan(math.radians(back)) + 0.05, h - 0.02, "#dfb67f", 0.34, 0.3, 0.26)

    bank(((-3.6, -1.55), (1.0, 3.6)), 0.4, 2.35, 9)
    box(7.2, 2.6, 2.2, 0, 2.35, 0, "#cfa066", soft=0.05)
    with at(-0.28, 0.25):  # the gate between its two towers
        for k in (-1, 1):
            cyl(0.62, 2.75, k * 1.0, 0.45, 0, m, top=0.5, n=40)
            cyl(0.54, 0.16, k * 1.0, 0.45, 2.7, "brick_dark", n=40)
            cyl(0.42, 0.42, k * 1.0, 0.45, 2.86, lamp("wood_dark", 2.0), n=24, soft=0)
            for i in range(8):
                a = i * math.pi / 4
                cyl(0.04, 0.42, k * 1.0 + math.cos(a) * 0.45, 0.45 + math.sin(a) * 0.45, 2.86, "wood", n=8, soft=0)
            turned([(0.56, 0), (0.54, 0.08), (0.3, 0.22), (0.02, 0.32)], k * 1.0, 0.45, 3.28, "brick", 32)
        wall(rect(1.3, 2.45), 0.4, 0, 0.25, 0, "brick", [arch(0.86, 1.75)], soft=0.02)
        box(0.9, 0.05, 1.75, 0, 0.62, 0, lamp("wood_dark", 1.6), soft=0)
        box(1.24, 0.04, 0.3, 0, 0.22, 1.98, mat("girih", 0.7), soft=0)
        # A gallery over it
        box(1.75, 0.55, 0.09, 0, 0.45, 2.45, "wood", soft=0.02)
        for i in range(5):
            cyl(0.04, 0.55, -0.68 + i * 0.34, 0.24, 2.52, "wood_dark", n=8, soft=0)
        box(1.62, 0.05, 0.5, 0, 0.72, 2.53, lamp("plaster", 1.0), soft=0)
        box(1.8, 0.75, 0.1, 0, 0.5, 3.05, "wood", soft=0.02)
        flag(0, 0.5, 1.3, "turquoise", 3.12)
        for i in range(8):  # the way up to it
            box(1.35 - i * 0.02, 0.3, 0.03 + i * 0.035, 0, -2.05 + i * 0.29, 0.05, "brick" if i % 2 else "sand", soft=0.01)
    for x, y, r in ((-2.3, 2.0, 0.55), (2.2, 2.2, 0.62)):  # the roofs behind the wall
        box(r * 2.4, r * 2.2, 0.6, x, y, 2.2, "brick", soft=0.03)
        dome(r, x, y, 2.8, "turquoise", low=True, drum=0.2, drum_m="bricks")
    minaret(1.6, 0.17, 3.0, 2.9, 2.2, "brick", ("lattice",), "lantern")
    camel(-2.7, -1.9, 10, 1.15, "suzani")
    camel(-1.35, -2.6, 14, 1.1, "ikat_blue")
    stall(2.2, -1.75, -10, "stripes_gold", "pots", 2)
    jug(1.15, -2.65, 0.6, "girih", 0.06)
    jug(1.6, -2.85, 0.44, "vines", 0.06)


def pahlavon():
    """Khorezm: the mausoleum of Pahlavon Mahmud in Khiva, a poet and wrestler, under a great dome"""
    mud = mat("mud", 2.0)
    plaza(7.2, 6.2, 0, -0.2)
    with at(0.35, 1.3, 0.1):
        box(3.5, 2.6, 1.7, 0, 0.1, 0, "brick", soft=0.05)
        cyl(1.12, 1.15, 0, 0.25, 1.7, mat("bricks_pale", 1.2), n=64, soft=0.02)
        cyl(1.15, 0.34, 0, 0.25, 2.4, mat("vines", 0.9), n=64, soft=0)
        turned(DOME, 0, 0.25, 2.85, "turquoise", 64, size=1.14)
        turned([(0.1, 0), (0.22, 0.1), (0.11, 0.26), (0.15, 0.36), (0.02, 0.62)], 0, 0.25, 4.5, "gold", 24)
        with at(0, -1.75):
            portal(1.9, 2.25, 0.9, "brick", "girih", "vines", "girih_light", 0.56, 0.72, 1.0)
        for k in (-1, 1):
            for z in (0.25, 1.05):
                wall(arch(0.44, 0.62), 0.05, k * 1.32, -1.24, z, mat("vines", 0.6), soft=0)
    for x, y, r, h in ((-2.45, 1.7, 0.62, 1.1), (2.95, 2.0, 0.5, 1.0), (-2.6, 0.1, 0.46, 0.85)):
        box(r * 2.5, r * 2.3, h, x, y, 0.1, mud, soft=0.05)
        turned(LOW_DOME, x, y, h + 0.1, "brick", 40, size=r)
        wall(arch(0.34, 0.6), 0.05, x, y - r * 1.15 - 0.03, 0.1, lamp("wood_dark", 2.0), soft=0)
    for s in (-1, 1):  # the walls of the court
        box(1.9, 0.24, 1.0, s * 2.45, -1.55, 0.1, mud, soft=0.05)
        battlements(1.85, s * 2.45, -1.55, 1.08, mud, 0.3, 0.18, 0.18)
        cyl(0.24, 1.5, s * 1.45, -1.55, 0.1, "brick", top=0.18, n=24)
        dome(0.17, s * 1.45, -1.55, 1.6, "turquoise_light")
    with at(1.6, -0.6, 0.1):  # the well, whose water is said to be holy
        cyl(0.34, 0.36, m=mat("bricks_pale", 0.8), n=24)
        cyl(0.25, 0.02, z=0.35, m=water_material(), n=24, soft=0)
        for k in (-1, 1):
            cyl(0.03, 0.85, k * 0.34, 0, 0, "wood_dark", n=8, soft=0)
        cable((-0.37, 0, 0.85), (0.37, 0, 0.85), "wood", 0.03)
    tree(-1.05, -0.65, 0.72, "apricot", 2)
    for i, (x, m) in enumerate(((-2.5, "suzani"), (-1.45, "ikat"), (2.5, "atlas"))):
        box(0.85, 0.55, 0.05, x, -2.6, 0.1, mat(m, 0.9), 6 - i * 6, 0.01)
    jug(1.4, -2.6, 0.62, "girih", 0.1)
    jug(1.85, -2.8, 0.44, "lattice", 0.1)


def savitskiy():
    """Karakalpakstan: the museum of arts in Nukus, which bears the name of Savitsky"""
    plaza(7.4, 6.4, 0, -0.1)
    stone, light_ = "#e9d8b4", "#f6ecd6"
    for x, y, w, d, h in ((0, 1.5, 2.7, 2.3, 2.45), (-2.45, 1.0, 1.9, 1.9, 1.75), (2.45, 1.0, 1.9, 1.9, 1.75)):
        with at(x, y, 0.1):
            box(w, d, h, m=stone, soft=0.03)
            box(w * 1.04, d * 1.04, 0.14, 0, 0, h, light_, soft=0.02)
            box(w * 0.96, 0.05, 0.3, 0, -d / 2 - 0.01, h * 0.78, mat("suzani", 0.62), soft=0)
            count = 5 if w > 2 else 3
            for i in range(count):  # narrow windows in deep niches
                px = -w / 2 + w * (i + 0.5) / count
                if w > 2 and i == 2:
                    continue
                box(w / count * 0.52, 0.07, h * 0.6, px, -d / 2, h * 0.08, light_, soft=0.01)
                box(w / count * 0.3, 0.09, h * 0.5, px, -d / 2, h * 0.12, lamp("glass", 2.6), soft=0.01)
    with at(0, 0.3, 0.1):
        box(0.95, 0.35, 1.5, 0, -0.02, 0, light_, soft=0.02)
        box(0.66, 0.38, 1.25, 0, -0.03, 0, lamp("glass", 2.4), soft=0.01)
        for i in range(3):
            box(1.9 - i * 0.2, 0.25, 0.08 + i * 0.07, 0, -0.75 + i * 0.24, 0, "white", soft=0.02)

    def picture(x, y, turn, shapes, ground):
        """A painting without a model: only colours and forms"""
        with at(x, y, 0.1, turn):
            for k in (-0.42, 0.42):
                cable((k, 0.05, 0), (k * 0.4, -0.02, 1.35), "wood_dark", 0.03)
            cable((0, 0.5, 0), (0, 0.0, 1.3), "wood_dark", 0.03)
            box(1.16, 0.07, 0.9, 0, -0.08, 0.36, "gold", soft=0.02)
            box(1.02, 0.08, 0.76, 0, -0.09, 0.43, ground, soft=0)
            for kind, px, pz, a, b, m, t in shapes:
                if kind == "o":
                    cyl(a, 0.02, px, -0.12, 0.43 + pz, m, n=28, tilt=(90, 0), soft=0)
                else:
                    wall([(px - a, 0.43 + pz - b), (px + a, 0.43 + pz - b + t), (px + a * 0.8, 0.43 + pz + b), (px - a * 0.8, 0.43 + pz + b - t)], 0.02, 0, -0.145, 0, m, soft=0)

    picture(-2.35, -1.55, 8, (("o", -0.2, 0.42, 0.2, 0, "yellow", 0), ("b", 0.15, 0.24, 0.3, 0.12, "red", 0.06), ("b", -0.05, 0.12, 0.42, 0.07, "cobalt", 0), ("o", 0.3, 0.5, 0.1, 0, "white", 0)), "turquoise")
    picture(-0.6, -2.35, 3, (("b", 0, 0.16, 0.46, 0.13, "#c9764c", 0), ("b", -0.18, 0.4, 0.16, 0.2, "white", 0.05), ("o", 0.2, 0.52, 0.13, 0, "red", 0), ("b", 0.24, 0.32, 0.12, 0.13, "turquoise", 0)), "melon")
    picture(1.75, -1.75, -9, (("o", 0, 0.38, 0.29, 0, "apricot", 0), ("o", 0.0, 0.38, 0.19, 0, "cobalt", 0), ("o", 0, 0.38, 0.09, 0, "yellow", 0), ("b", -0.36, 0.2, 0.08, 0.16, "red", 0)), "white")
    for k in (-1, 1):
        flowers(k * 3.0, -2.7, 1.1, 0.6, ("red", "yellow", "white"), 16, k + 4)
        tree(k * 3.45, -0.5, 0.72, "round" if k < 0 else "light", k + 2)
        street_lamp(k * 1.15, -0.95, 0.1)
    flag(-3.3, 2.6, 2.6, "turquoise")


def aeroport():
    """Tashkent: the airport, where the journey into the world begins"""
    slab(rect(7.6, 6.8, 0, -3.4), 0.05, 0, "#c3c3bd")
    with at(0, 2.35, 0.05):  # the hall of glass under a wave
        box(5.6, 1.35, 1.0, -0.6, 0, 0, lamp("glass", 0.9), soft=0.03)
        for i in range(12):
            box(0.07, 1.4, 1.04, -3.3 + i * 0.49, 0, 0, "white", soft=0.01)
        count = 18
        for i in range(count):
            a, b = i / count, (i + 1) / count
            f = lambda t: 1.08 + 0.42 * math.sin(math.pi * t) + 0.1 * math.sin(t * 12)
            x0, x1, z0, z1 = -3.65 + 6.1 * a, -3.65 + 6.1 * b, f(a), f(b)
            box(math.hypot(x1 - x0, z1 - z0) * 1.05, 1.85, 0.1, (x0 + x1) / 2, -0.08, (z0 + z1) / 2 - 0.05, "white" if i % 3 else "turquoise", soft=0.01, tilt=(0, -math.degrees(math.atan2(z1 - z0, x1 - x0))))
    with at(3.0, 2.3, 0.05):  # the tower
        cyl(0.36, 2.9, m="white", top=0.27, n=32)
        cyl(0.29, 0.34, z=1.6, m=mat("girih", 0.6), n=32, soft=0)
        turned([(0.3, 0), (0.72, 0.36), (0.72, 0.42)], z=2.8, m="white", n=32)
        cyl(0.66, 0.36, z=3.22, m=lamp("glass", 3.0), top=0.74, n=32, soft=0)
        cyl(0.8, 0.1, z=3.58, m="white", n=32)
        cyl(0.03, 0.75, 0, 0, 3.66, "red", n=8, soft=0)
        ball(0.06, 0, 0, 4.42, lamp("red", 20.0, "#ff4a3a"), detail=2)
    # The runway
    with at(0.1, -2.0, 0.05, 7):
        box(8.2, 1.35, 0.02, m="#6d747a", soft=0)
        for i in range(8):
            box(0.55, 0.09, 0.012, -3.4 + i * 0.97, 0, 0.02, "white", soft=0)
        for s in (-0.6, 0.6):
            box(8.1, 0.05, 0.012, 0, s, 0.02, "white", soft=0)
            for i in range(9):
                ball(0.05, -3.8 + i * 0.95, s * 1.22, 0.06, lamp("yellow", 25.0), detail=1)
    plane(-1.55, 0.3, 0.1, 14, 0.82)
    plane(0.3, -1.7, 1.55, 7, 1.0, -13)
    with at(1.05, 0.55, 0.05, 0, 0.8):  # stairs on wheels, and what the travellers take with them
        for i in range(5):
            box(0.2, 0.42, 0.14 + i * 0.13, i * 0.2, 0, 0, "steel", soft=0.01)
        for i, m in enumerate(("red", "yellow", "cobalt", "apricot")):
            box(0.28, 0.2, 0.34, 1.35 + (i % 2) * 0.34, -0.1 + (i // 2) * 0.3, 0.0, m, soft=0.05)
    bus_ = (2.6, 0.55)
    box(1.0, 0.44, 0.42, *bus_, 0.12, "turquoise", 0, 0.06)
    box(0.9, 0.455, 0.17, *bus_, 0.32, lamp("glass", 2.0), soft=0.01)
    for i, m in enumerate(("turquoise", "white", "yellow", "red")):
        flag(-3.4 + i * 0.42, 1.05, 1.5, m, 0.05, 0.7)
    for i, x in enumerate((-3.5, 3.5)):
        tree(x, -3.2, 0.62, "round", i)
