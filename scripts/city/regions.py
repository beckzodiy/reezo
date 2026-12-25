"""The fifteen stops of the journey through Uzbekistan, two units of the course each. In the first one the road bends to
the right and the landmark stands on the left, in the second one it is the other way round.

Every landmark was looked up before it got its region, see docs/design/map.md."""

import math
import random

import kit
from kit import (BOWL, arcade, arch, at, ball, battlements, boat, box, bridge, bush, cable, cyl, dome, flag_line, flowers,
                 fountain, gondola, hill, house, jug, lamp, mat, minaret, mountain, niche, parasol, plate, plaza, pool, portal,
                 pylon, rect, ribbon, river, rock, sheep, slab, stall, street_lamp, tapchan, tower, tree, turned, wall,
                 water_material, yard, yurt)
from plan import BEND, LENGTH, STOPS, road

LEFT, RIGHT = -1, 1


def spot(v, x=0.0):
    """The place on the ground: v from 0 to 1 along the unit"""
    return x, -v * LENGTH


def is_free(x, y, side, taken, room):
    """Whether a tree may stand there"""
    v = -y / LENGTH
    if abs(x - road(v, side)) < 1.25 + room:
        return False
    if any(abs(x - road(s, side)) < 1.7 + room and abs(v - s) * LENGTH < 1.7 + room for s in STOPS):
        return False
    return all(abs(x - tx) > w / 2 + room or abs(y - ty) > d / 2 + room for tx, ty, w, d in taken)


def scatter(side, taken, kinds, count, seed, size=(0.8, 1.15), far=6.4):
    """Plants between everything else"""
    pick = random.Random(seed)
    placed = []
    for i in range(count * 12):
        if len(placed) >= count:
            break
        x, y = pick.uniform(-far, far), -pick.uniform(0.01, 0.99) * LENGTH
        kind = pick.choice(kinds)
        room = 0.25 if kind in ("bush", "scrub", "rock") else 0.55
        if not is_free(x, y, side, taken, room) or any(math.hypot(x - a, y - b) < 1.0 for a, b in placed):
            continue
        placed.append((x, y))
        if kind == "bush":
            bush(x, y, pick.uniform(0.7, 1.3), pick.choice(["leaf", "leaf_light", "leaf_dark"]), i)
        elif kind == "scrub":
            bush(x, y, pick.uniform(0.5, 1.0), pick.choice(["#a7a564", "#93995a", "#b8b073"]), i)
        elif kind == "rock":
            rock(x, y, pick.uniform(0.18, 0.4), seed=i)
        else:
            tree(x, y, pick.uniform(*size), kind, i)


# ─── Landmarks. Each stands around its own middle and looks towards -y ───


def hazrati_imom():
    """Tashkent: the mosque with two blue domes and two tall minarets"""
    plaza(7.0, 5.6, 0, -0.4)
    with at(0, 0.6, 0.1):
        arcade(5.4, 1.75, 7, 1.7, "brick", "wood_dark", "vines")
        with at(0, -0.4):
            portal(2.1, 2.8, 1.4, "brick", "girih", "vines", "girih_light")
        for k in (-1, 1):
            dome(0.82, k * 1.75, 0.95, 1.8, "turquoise", drum=0.5, drum_m="bricks")
    for k in (-1, 1):
        minaret(5.5, 0.27, k * 3.05, -0.5, 0.1, "brick", ("bricks", "lattice_brick", "bricks"), "lantern")
        flowers(k * 1.75, -1.9, 1.9, 0.8, seed=k + 2)
        tree(k * 3.0, -2.3, 0.7, "juniper", k + 3)


def chorsu():
    """Tashkent: the round hall of the bazaar"""
    plaza(7.4, 6.2, 0, -0.5)
    with at(0, 0.9, 0.1):
        cyl(2.45, 0.95, m="plaster", n=64)
        for i in range(18):
            a = -90 + i * 20
            with at(math.cos(math.radians(a)) * 2.44, math.sin(math.radians(a)) * 2.44, 0, a + 90):
                wall(arch(0.56, 0.74), 0.04, 0, -0.03, 0, lamp("wood_dark", 1.6), soft=0)
        cyl(2.5, 0.16, z=0.92, m=mat("lattice", 0.9), n=64)
        turned([(2.42, 0), (2.3, 0.45), (2.0, 0.92), (1.5, 1.34), (0.85, 1.62), (0.5, 1.7)], z=1.05, m="turquoise", n=96, ribs=32, depth=0.05)
        cyl(1.86, 0.1, z=2.02, m=mat("lattice", 0.7), top=1.8, n=64, soft=0)
        cyl(0.5, 0.3, z=2.7, m=lamp("white", 2.0), n=32)
        dome(0.52, z=2.98, m="cobalt", low=True)
        for k in (-1, 1):
            with at(k * 2.9, -0.9):
                cyl(0.72, 0.62, m="plaster", n=32)
                dome(0.74, z=0.6, m="turquoise_light", low=True, ribs=16)
    for i, (x, y, cloth, goods) in enumerate(((-2.7, -2.0, "stripes", "melon"), (-0.95, -2.4, "stripes_gold", "fruit"),
                                              (0.85, -2.4, "stripes_blue", "melon"), (2.6, -2.0, "stripes", "fruit"))):
        with at(0, 0, 0.1):
            stall(x, y, 0, cloth, goods, i)


def chorvoq():
    """Tashkent region: the lake between the mountains"""
    mountain(-2.4, 3.6, 2.7, 2.7, seed=2, snow=0.45)
    mountain(1.3, 4.0, 2.5, 2.2, seed=5, snow=0.4)
    shore = [(math.cos(a) * (3.6 + 0.35 * math.sin(3 * a)), math.sin(a) * (2.5 + 0.3 * math.sin(2 * a + 1)))
             for a in (i * math.tau / 40 for i in range(40))]
    slab([(x * 1.12, y * 1.14) for x, y in shore], 0.05, 0, "sand")
    slab(shore, 0.03, 0.03, water_material())
    boat(-1.6, 0.6, 20, "white", "red")
    boat(1.1, -0.6, -30, "yellow", "cobalt")
    boat(0.3, 1.3, 10, "white", "turquoise")
    for i, x in enumerate((-2.3, -0.9, 0.6, 2.1)):
        parasol(x, -2.55 - 0.25 * math.cos(x), ("stripes", "stripes_blue", "stripes_gold")[i % 3])


def chimyon():
    """Tashkent region: the mountain with its cable car"""
    mountain(-0.7, 2.6, 3.7, 5.0, seed=1, snow=0.62)
    mountain(2.5, 2.2, 2.3, 2.9, seed=4, snow=0.5)
    tops = [(2.9, -2.5, 1.5), (1.2, -0.7, 2.1), (-0.5, 1.0, 3.4)]
    for x, y, h in tops:
        pylon(x, y, h)
    for (ax, ay, ah), (bx, by, bh) in zip(tops, tops[1:]):
        for side in (-0.33, 0.33):
            cable((ax + side, ay, ah + 0.08), (bx + side, by, bh + 0.08))
        for side, t, m in ((-0.33, 0.35, "red"), (0.33, 0.7, "yellow")):
            gondola(ax + (bx - ax) * t + side, ay + (by - ay) * t, ah + (bh - ah) * t + 0.08, m)
    with at(-2.2, -2.2, 0, -8):
        box(1.7, 1.3, 0.9, m="wood", soft=0.04)
        for k in (-1, 1):
            box(1.95, 1.02, 0.08, 0, k * 0.42, 1.05, "red", tilt=(-k * 38, 0), soft=0.02)
        wall([(-0.62, 0), (0.62, 0), (0, 0.5)], 1.6, 0.8, 0.0, 0.88, "wood", turn=90, soft=0)
        for x in (-0.5, 0.5):
            box(0.36, 0.05, 0.36, x, -0.66, 0.36, lamp(), soft=0.01)
        box(0.34, 0.05, 0.62, 0, -0.66, 0, "wood_dark", soft=0.01)
    for i, (x, y) in enumerate(((-3.3, -0.7), (-2.5, -0.3), (-1.4, -1.0), (0.1, -2.2), (-0.7, -2.9), (1.4, -2.9), (3.4, -0.9))):
        tree(x, y, 0.8, "juniper", i)


def mulla_qirgiz():
    """Namangan: the madrasa of 1910 with its two small towers"""
    plaza(7.0, 4.6, 0, -0.5)
    with at(0, 0.7, 0.1):
        arcade(6.2, 1.55, 8, 1.5, "brick", "wood_dark", "vines_green")
        with at(0, -0.4):
            portal(2.4, 2.9, 1.3, "brick", "girih_light", "vines", "girih")
            for k in (-1, 1):
                minaret(3.2, 0.2, k * 1.32, 0.1, 0, "brick", ("bricks", "lattice_brick"), "lantern")
        for k in (-1, 1):
            minaret(2.1, 0.2, k * 3.15, 0.15, 0, "brick", ("bricks",), "lantern")
            dome(0.5, k * 1.9, 0.85, 1.6, "turquoise", drum=0.3, drum_m="bricks", low=True)
    for k in (-1, 1):
        flowers(k * 2.0, -1.8, 2.2, 0.8, ("pink", "red", "white"), seed=k + 5)
        bush(k * 0.6, -2.3, 0.9, "leaf_dark", 1)


def gullar():
    """Namangan: the festival of flowers"""
    cyl(3.25, 0.08, m=mat("paving", 2.4), n=64)
    for r, colors, count in ((2.85, ("red", "red", "yellow"), 74), (2.2, ("pink", "white"), 56), (1.55, ("yellow", "apricot"), 40)):
        turned([(r - 0.26, 0), (r - 0.26, 0.1), (r + 0.26, 0.1), (r + 0.26, 0)], z=0.05, m="leaf_dark", n=64)
        for i in range(count):
            a = i * math.tau / count
            for k in (-0.12, 0.12):
                ball(0.1, math.cos(a + k * 0.3) * (r + k), math.sin(a + k * 0.3) * (r + k), 0.24, colors[i % len(colors)], detail=1)
    fountain(0, 0, 0.95)
    for i in range(27):  # an arch of flowers over the way in
        a = math.pi * i / 26
        for k in range(2):
            ball(0.19, math.cos(a) * 1.15, -2.9 - 0.12 * k, 0.1 + math.sin(a) * 1.95, ("pink", "red", "white", "leaf", "yellow")[(i + k * 2) % 5], detail=2, rough=0.2)
    for k in (-1, 1):  # two giant bowls full of flowers
        with at(k * 2.7, -2.5):
            turned(BOWL, m=mat("girih", 0.9), n=40, size=1.35)
            for i in range(16):
                a, r = i * 2.4, 0.13 * math.sqrt(i)
                ball(0.15, math.cos(a) * r, math.sin(a) * r, 0.62 - r * 0.2, ("yellow", "red", "pink")[i % 3], detail=1)


def jome():
    """Andijan: the long mosque with its free-standing minaret and the pool in the court"""
    plaza(7.6, 5.6, 0, -0.6)
    with at(0, 1.0, 0.1):
        arcade(7.0, 1.6, 9, 1.4, "brick", "wood_dark", "vines")
        with at(0, -0.4):
            portal(2.2, 2.9, 1.3, "brick", "girih_brick", "vines", "girih_light")
        for k in (-1, 1):
            minaret(2.3, 0.21, k * 3.55, 0.2, 0, "brick", ("bricks",), "dome")
            dome(0.62, k * 1.9, 0.8, 1.65, "turquoise", drum=0.35, drum_m="bricks")
    minaret(5.0, 0.36, 2.6, -1.5, 0.1, "brick", ("bricks", "lattice_brick", "bricks", "lattice_brick"), "lantern")
    with at(0, 0, 0.06):
        pool(2.3, 1.2, -1.1, -1.9)
    tree(-3.1, -2.0, 0.75, "plane", 1)


def bobur():
    """Andijan: the garden of Babur on the hill Bog'ishamol, with the cable car"""
    hill(0, 0.6, 7.6, 6.4, 1.5, "#93b765", 2)
    with at(-0.3, 0.9, 1.42):
        cyl(1.5, 0.22, m="white", n=48)
        cyl(1.3, 0.12, z=0.22, m=mat("paving", 1.6), n=48)
        for i in range(8):
            a = math.radians(22.5 + i * 45)
            cyl(0.095, 1.35, math.cos(a) * 1.02, math.sin(a) * 1.02, 0.34, "white", top=0.08, n=16)
        cyl(1.2, 0.24, z=1.68, m=mat("girih", 0.8), n=48)
        dome(1.08, z=1.9, m="turquoise", ribs=24)
        box(0.8, 0.45, 0.24, 0, 0, 0.34, "white", soft=0.04)
    for i in range(11):  # the stairs
        box(1.35, 0.32, 0.14, -0.3, -2.9 + i * 0.21, 0.02 + i * 0.128, "white" if i % 2 else "stone", soft=0.02)
    a, b = (3.4, -2.2, 1.6), (2.0, 1.9, 2.9)
    for x, y, z in (a, b):
        pylon(x, y, z)
    for side in (-0.33, 0.33):
        cable((a[0] + side, a[1], a[2] + 0.08), (b[0] + side, b[1], b[2] + 0.08))
    gondola(a[0] + (b[0] - a[0]) * 0.3 - 0.33, a[1] + (b[1] - a[1]) * 0.3, a[2] + (b[2] - a[2]) * 0.3 + 0.08, "yellow")
    gondola(a[0] + (b[0] - a[0]) * 0.72 + 0.33, a[1] + (b[1] - a[1]) * 0.72, a[2] + (b[2] - a[2]) * 0.72 + 0.08, "red")
    for i, (x, y, kind) in enumerate(((-2.9, -1.2, "round"), (-3.2, 0.6, "poplar"), (-2.5, 2.0, "dark"), (-1.7, -2.4, "blossom"), (1.1, -2.6, "round"), (3.4, 0.5, "poplar"))):
        tree(x, y, 0.85, kind, i)


def qoqon():
    """Fergana region: the palace of Khudayar Khan in Kokand, all in coloured tiles"""
    box(7.4, 3.2, 0.62, 0, 1.0, 0, "brick", soft=0.05)
    box(7.5, 3.3, 0.08, 0, 1.0, 0.6, "stone", soft=0.02)
    slab([(-0.75, -0.55), (0.75, -0.55), (1.0, -2.7), (-1.0, -2.7)], 0.04, 0, mat("paving", 2.0))
    for i in range(6):
        box(1.5, 0.32, 0.12, 0, -1.9 + i * 0.26, i * 0.1, "stone" if i % 2 else "white", soft=0.02)
    with at(0, 0.1, 0.68):
        arcade(6.6, 1.65, 8, 1.6, "white", "cobalt", None, 0.62, 0.2, False)
        for k, pattern in enumerate(("lattice", "vines_green", "girih_light", "vines", "vines", "girih_light", "vines_green", "lattice")):
            box(0.79, 0.04, 0.44, -2.89 + k * 0.8255, -0.02, 1.2, mat(pattern, 0.8), soft=0)
            wall(arch(0.5, 1.12), 0.05, -2.89 + k * 0.8255, 0.12, 0, mat(pattern, 0.8), soft=0)
        with at(0, -0.3):
            portal(2.0, 2.4, 1.2, "white", "vines_green", "girih_light", "girih")
        for x in (-3.3, -1.12, 1.12, 3.3):
            tall = 2.9 if abs(x) < 2 else 2.3
            minaret(tall, 0.2, x, -0.1, 0, "white", ("lattice", "vines_green", "girih_light"), "dome")
    for k in (-1, 1):
        flowers(k * 2.4, -1.6, 2.4, 0.9, ("red", "yellow", "white"), seed=k + 8)


def rishton():
    """Fergana region: the potters of Rishton"""
    plaza(6.6, 5.2, 0, -0.4)
    with at(-1.5, 1.4, 0.1):
        house(3.0, 1.8, 1.4, "plaster", "cobalt")
    with at(2.0, 1.3, 0.1):  # the kilns
        for x, r in ((-0.35, 0.85), (1.0, 0.55)):
            turned([(1, 0), (1.02, 0.3), (0.9, 0.75), (0.62, 1.1), (0.3, 1.28), (0.26, 1.42)], x, 0, 0, "mudbrick", 32, size=r)
            wall(arch(r * 0.62, r * 0.7), 0.1, x, -r * 1.06, 0, lamp("wood_dark", 5.0, "#ff8a3c"), soft=0)
            cyl(r * 0.2, r * 0.12, x, 0, r * 1.38, "dark", n=16, soft=0)
    with at(0, 0, 0.1):
        jug(-2.6, -1.0, 1.45, "girih")
        jug(-1.6, -1.4, 1.05, "vines")
        jug(2.7, -0.7, 1.25, "vines")
        plate(-0.45, -1.1, 0, 0.72, "girih_light", -8)
        plate(1.05, -1.3, 0, 0.62, "suzani", 6)
        plate(2.15, -1.9, 0, 0.42, "girih", 10)
        for x, y, m in ((-0.9, -2.2, "girih"), (0.2, -2.35, "vines"), (1.2, -2.4, "girih_light")):
            turned(BOWL, x, y, 0, mat(m, 0.8), 32, size=0.75)


def paxtazor():
    """Sirdaryo region: the cotton fields of Mirzacho'l"""
    pick = random.Random(4)
    slab(rect(7.0, 5.0, 0, -2.9), 0.05, 0, "#b98f62")
    for j in range(8):
        y = -2.6 + j * 0.63
        for i in range(15):
            x = -3.2 + i * 0.457
            if x > 0.9 and 2 < j < 6:
                continue  # room for the tractor
            ball(0.23, x, y, 0.17, "leaf_dark" if (i + j) % 3 else "leaf", (1.05, 0.95, 0.9), 0.25, (i + j) % 5, 2)
            for _ in range(3):
                ball(0.085, x + pick.uniform(-0.17, 0.17), y + pick.uniform(-0.2, 0.04), 0.33 + pick.uniform(-0.05, 0.06), "cotton", rough=0.2, detail=1)
    with at(2.1, 0.1, 0.05, 12):  # the tractor
        box(1.0, 0.5, 0.34, 0.15, 0, 0.34, "cobalt", soft=0.06)
        box(0.56, 0.58, 0.55, -0.35, 0, 0.5, "cobalt", soft=0.06)
        box(0.58, 0.46, 0.26, -0.35, -0.08, 0.7, lamp("glass", 1.5), soft=0.02)
        box(0.66, 0.68, 0.07, -0.35, 0, 1.05, "white", soft=0.02)
        cyl(0.035, 0.42, 0.45, 0.1, 0.66, "dark", n=8, soft=0)
        for x, r in ((-0.38, 0.36), (0.45, 0.22)):
            for y in (-0.42, 0.3):
                cyl(r, 0.15, x, y + 0.14, r, "dark", n=24, tilt=(90, 0))
                cyl(r * 0.5, 0.17, x, y + 0.15, r, "yellow", n=16, tilt=(90, 0), soft=0)
    with at(-2.2, 3.4):
        house(2.2, 1.6, 1.2, "white", "turquoise")
    ball(0.75, 0.3, 3.2, 0.42, "cotton", (1.3, 1, 0.9), 0.12, 1)  # what has been picked


def sirdaryo():
    """Sirdaryo region: the melons beside the river. The river itself crosses the whole picture"""
    slab(rect(5.4, 3.4, 0, -1.7), 0.05, 0, "#b98f62")
    pick = random.Random(2)
    for j in range(5):
        for i in range(8):
            x, y = -2.35 + i * 0.67, -1.35 + j * 0.68
            ball(0.24, x, y, 0.08, "leaf", (1.35, 1.1, 0.45), 0.35, (i + j) % 5, 2)
            if (i + j) % 2:
                ball(0.17, x + pick.uniform(-0.1, 0.15), y - 0.16, 0.18, pick.choice(("melon", "#dcc84f")), (1.4, 1, 0.95), detail=2)
    stall(-1.4, -2.6, 4, "stripes_gold", "melon", 1)
    stall(0.4, -2.7, -3, "stripes", "melon", 2)


def zomin():
    """Jizzakh region: the national park"""
    mountain(-1.5, 2.9, 3.2, 4.1, seed=3, snow=0.42)
    mountain(1.9, 3.1, 2.7, 3.0, seed=6, snow=0.3)
    for i, (x, y) in enumerate(((-3.6, -0.3), (-2.7, 0.2), (-1.8, -0.2), (-0.6, 0.3), (0.5, 0.0), (1.6, 0.4), (2.7, 0.0), (-3.2, -1.7), (3.3, -1.4), (0.2, 1.4), (2.8, 1.3))):
        tree(x, y, 0.95, "juniper", i)
    for i, (x, y) in enumerate(((-1.7, -1.7), (-0.9, -2.2), (0.1, -1.6), (0.9, -2.4), (1.7, -1.8))):
        sheep(x, y, i * 67, 1.15)
    for i, (x, y) in enumerate(((-2.4, -2.6), (2.5, -2.6))):
        rock(x, y, 0.42, "stone_dark", i)


def osma_koprik():
    """Jizzakh region: the hanging bridge of Zomin over a gorge"""
    river([(-0.6 + 0.35 * math.sin(i / 3), 5.0 - i * 0.55) for i in range(16)], 1.0, "stone")
    for x, y, r in ((-0.6, 5.1, 1.0), (-0.95, -3.9, 1.6)):
        slab([(x + math.cos(a) * (r + 0.3) * 1.2, y + math.sin(a) * (r + 0.3)) for a in (i * math.tau / 40 for i in range(40))], 0.02, 0, "stone")
        slab([(x + math.cos(a) * r * 1.2, y + math.sin(a) * r) for a in (i * math.tau / 40 for i in range(40))], 0.032, 0, water_material())
    for side, seed in ((-1, 1), (1, 3)):
        for k in range(5):
            ball(1.25, side * 2.75 - 0.5, 2.7 - k * 1.25, 0.6, "rock", (1.15, 0.85, 1.5 if k < 3 else 1.1), 0.34, seed + k)
        hill(side * 3.0 - 0.5, 0.6, 2.8, 5.4, 2.25, "#93b765", seed)
    a, b = (-2.35, 0.2, 2.3), (1.35, 0.2, 2.3)
    count = 15
    for i in range(count):
        t = i / (count - 1)
        x, sag = a[0] + (b[0] - a[0]) * t, 0.42 * math.sin(math.pi * t)
        box(0.24, 0.62, 0.05, x, 0.2, 2.3 - sag, "wood", soft=0.01)
        for s in (-0.3, 0.3):
            cable((x, 0.2 + s, 2.33 - sag), (x, 0.2 + s, 2.95 - 0.62 * math.sin(math.pi * t)), "steel", 0.014)
    for s in (-0.3, 0.3):
        points = [(a[0] + (b[0] - a[0]) * i / 14, 0.2 + s, 2.95 - 0.62 * math.sin(math.pi * i / 14)) for i in range(15)]
        for p, q in zip(points, points[1:]):
            cable(p, q, "steel", 0.028)
        for x in (a[0] - 0.1, b[0] + 0.1):
            cyl(0.07, 1.1, x, 0.2 + s, 2.05, "red", n=10, soft=0)
    for i, (x, y, z) in enumerate(((-3.6, 1.6, 1.9), (-3.4, -0.7, 1.9), (2.4, 1.7, 1.95), (2.8, -0.6, 1.95), (-2.7, -2.5, 0.4), (2.2, -2.7, 0.3))):
        tree(x, y, 0.8, "juniper", i, z)


def registan():
    """Samarkand: three madrasas around one square"""
    plaza(8.0, 5.4, 0, -1.2)
    with at(0, 2.0, 0.1):  # Tilla-Kori, with its dome on the left
        arcade(5.6, 1.7, 8, 1.0, "brick", "wood_dark", "vines")
        with at(0, -0.35):
            portal(2.2, 3.0, 1.2, "brick", "girih", "vines", "girih_light")
        dome(0.85, -1.85, 0.7, 1.6, "turquoise", drum=0.6, drum_m="bricks")
        for k in (-1, 1):
            minaret(2.2, 0.2, k * 2.85, 0.1, 0, "brick", ("bricks",), "dome")
    for s in (-1, 1):  # Ulugh Beg and Sher-Dor face each other
        with at(s * 3.75, -1.2, 0.1, -90 * s):
            arcade(4.2, 1.5, 4, 1.0, "brick", "wood_dark", "vines")
            with at(0, -0.35):
                portal(2.1, 3.0, 1.35, "brick", "girih" if s < 0 else "girih_brick", "vines", "girih_light")
            # The back is seen of one of them, so it gets a pattern as well
            box(4.0, 0.04, 0.9, 0, 1.03, 0.3, mat("bricks", 1.1), turn=180, soft=0)
            for k in (-1, 1):
                minaret(3.3, 0.26, k * 2.3, 0.1, 0, "brick", ("lattice_brick", "bricks", "lattice_brick"), "lantern")
                dome(0.5, k * 1.42, 0.62, 1.5, "turquoise", 24, 0.4, "bricks")


def gur_emir():
    """Samarkand: the tomb of Amir Temur, with the ribbed dome"""
    plaza(5.8, 5.6, 0, -0.6)
    with at(0, 0.9, 0.1):
        cyl(1.35, 1.9, m=mat("bricks", 1.2), n=8, turn=22.5)
        dome(1.28, z=1.85, m="turquoise", ribs=40, drum=1.0, drum_m="bricks")
        for k in (-1, 1):
            minaret(3.9, 0.24, k * 2.1, -0.4, 0, "brick", ("bricks", "bricks", "bricks"), "lantern")
        box(4.4, 0.3, 0.9, 0, -0.5, 0, "brick")
    with at(0, -2.2, 0.1):
        portal(2.0, 2.4, 0.7, "brick", "girih", "vines", "girih_light", 0.56, 0.72)
    for k in (-1, 1):
        flowers(k * 1.95, -2.4, 1.3, 1.1, ("red", "white", "pink"), 20, k + 3)


def oqsaroy():
    """Kashkadarya region: what is left of the palace of Amir Temur in Shahrisabz"""
    plaza(6.6, 5.4, 0, -0.6)
    for s in (-1, 1):
        with at(s * 1.95, 0.7, 0.1):
            tall = 4.6 if s < 0 else 4.2
            box(1.5, 1.7, tall - 0.5, 0, 0.2, 0, "brick", soft=0.04)
            box(1.3, 0.05, tall - 1.0, 0, -0.66, 0.2, mat("girih", 1.1), soft=0)
            box(0.05, 1.4, tall - 1.0, -s * 0.76, 0.2, 0.2, mat("bricks", 1.1), soft=0)
            cyl(0.55, tall, s * 0.62, -0.55, 0, mat("bricks", 1.0), top=0.47, n=40)
            for i, (x, y, r) in enumerate(((-0.4, 0.4, 0.5), (0.35, 0.1, 0.42), (s * 0.62, -0.55, 0.4), (0.1, 0.7, 0.45))):
                ball(r, x, y, tall - 0.42 if i != 2 else tall - 0.02, "brick", (1, 1, 0.8), 0.6, i + s + 1, 2)
            # Where the arch began
            for k in range(4):
                box(0.32, 1.2, 0.55, -s * (0.78 + k * 0.17), 0.2, tall - 2.0 + k * 0.38, "brick", soft=0.05)
    for k in (-1, 1):
        flowers(k * 1.9, -2.3, 2.0, 1.0, ("red", "yellow", "white"), seed=k + 4)
    with at(0, 0, 0.05):
        fountain(0, -2.1, 0.55)


def kok_gumbaz():
    """Kashkadarya region: the blue dome of Shahrisabz with the two tombs behind it"""
    plaza(6.6, 5.6, 0, -0.5)
    with at(-0.5, 0.6, 0.1):
        box(3.3, 2.6, 1.7, 0, 1.1, 0, "brick")
        dome(1.32, 0, 1.2, 1.65, "turquoise", drum=0.75, drum_m="bricks")
        arcade(5.2, 1.4, 6, 1.0, "brick", "wood_dark", "vines")
        with at(0, -0.4):
            portal(2.4, 3.0, 1.2, "brick", "girih", "vines", "girih_light")
    with at(2.4, 2.0, 0.1):
        for x, y in ((0, 0), (0.9, -1.1)):
            box(1.1, 1.1, 1.0, x, y, 0, "brick")
            dome(0.52, x, y, 1.0, "turquoise_light", 20, 0.35, "bricks")
    tree(-2.9, -2.0, 0.72, "plane", 2)
    with at(0, 0, 0.05):
        pool(1.8, 1.1, 1.8, -2.1)


def hakim_termiziy():
    """Surkhandarya region: the tomb of Hakim at-Termizi, in pale carved brick"""
    hill(0, 0.4, 7.4, 6.0, 0.55, "#dcc68d", 1)
    with at(0, 0.6, 0.42):
        box(6.0, 3.6, 0.12, 0, 0, 0, "stone")
        arcade(4.6, 1.35, 5, 1.6, "sand", "bricks_pale", "bricks_pale", 0.72, 0.34, False)
        with at(-0.0, -0.4):
            portal(1.9, 2.5, 1.2, "sand", "bricks_pale", "lattice_brick", "bricks_pale")
        for x, r in ((-1.55, 0.6), (0.1, 0.72), (1.65, 0.6)):
            dome(r, x, 1.05, 1.4, "sand", drum=0.3, drum_m="brick", low=True)
    for i in range(6):
        box(1.3, 0.3, 0.12, 0, -2.7 + i * 0.24, i * 0.07, "stone" if i % 2 else "white", soft=0.02)
    for k in (-1, 1):
        for j in range(3):
            tree(k * (1.2 + j * 0.95), -2.2 + 0.1 * j, 0.62, "juniper", j + k)
        flowers(k * 2.2, -2.95, 2.0, 0.5, ("red", "pink"), 18, k + 3)


def fayoztepa():
    """Surkhandarya region: the monastery of Fayoztepa with its stupa"""
    slab(rect(7.2, 5.2, 0, -2.7), 0.06, 0, "#dcc08a")
    m, high = "mudbrick", 0.42

    def low(x1, y1, x2, y2, h=high):
        box(abs(x2 - x1) + 0.26, abs(y2 - y1) + 0.26, h, (x1 + x2) / 2, (y1 + y2) / 2, 0.05, m, soft=0.07)

    low(-3.3, 2.1, 0.6, 2.1, 0.6)
    low(-3.3, -2.2, -3.3, 2.1, high + 0.02)
    low(-3.3, -2.2, -0.4, -2.2)
    low(0.6, -2.2, 0.6, 2.1, high + 0.02)
    low(0.6, -2.2, 3.2, -2.2, high - 0.02)
    low(3.2, -2.2, 3.2, 1.0, high + 0.02)
    # Where two walls meet, one is a little lower: two surfaces at the same height turn black
    for y in (-0.9, 0.5):
        low(-3.3, y, -2.0, y, high - 0.02)
    low(-2.0, -2.2, -2.0, -1.6, high - 0.04)
    low(-2.0, 0.5, -2.0, 1.3, high - 0.04)
    for x in (-1.35, -0.5):
        for y in (-1.3, -0.3, 0.7):
            cyl(0.15, 0.28, x, y, 0.05, "stone", n=16)
    with at(2.0, 0.1, 0.05):
        turned([(1.45, 0), (1.47, 0.5), (1.4, 1.0), (1.2, 1.45), (0.85, 1.85), (0.45, 2.1), (0.05, 2.2)], m=mat("mud", 2.0), n=56)
        wall(arch(0.86, 1.25), 0.3, 0, -1.6, 0, lamp("dark", 1.0), soft=0)
        ball(0.36, 0, -1.55, 0.36, "white", (1, 0.5, 1))
    for i, (x, y) in enumerate(((-2.7, -2.9), (3.4, 2.0), (1.3, -3.0))):
        rock(x, y, 0.28, "sand", i)


def raboti_malik():
    """Navoiy region: the gate of the caravanserai Rabati Malik, and its covered well"""
    slab(rect(7.0, 5.6, 0, -2.8), 0.05, 0, "#e2c48c")
    with at(-1.2, -0.2, 0.05):
        portal(2.7, 3.1, 1.1, "sand", "bricks_pale", "lattice_brick", "bricks_pale", 0.58, 0.72, door=False)
        for k, h in ((-1, 0.75), (1, 0.6)):
            box(1.3, 0.34, h, k * 1.95, 0.7, 0, "mudbrick", soft=0.07)
        for x1, y1, w, d, h in ((-2.4, 2.0, 0.34, 2.9, 0.55), (2.4, 1.6, 0.34, 2.2, 0.4), (0, 3.3, 4.6, 0.34, 0.5), (-0.7, 1.9, 0.3, 1.5, 0.32), (0.9, 2.3, 1.4, 0.3, 0.3)):
            box(w, d, h, x1, y1, 0, "mudbrick", soft=0.08)
    with at(2.2, -1.2, 0.05):  # Sardoba
        cyl(1.3, 0.32, m="brick", n=48)
        dome(1.24, z=0.3, m=mat("bricks_pale", 1.4), low=True, spike=False)
        with at(0, -1.5):
            portal(1.0, 1.15, 0.8, "sand", None, None, "bricks_pale")
    for i, (x, y) in enumerate(((-3.2, -2.3), (0.4, -2.6), (3.2, 1.6))):
        bush(x, y, 0.7, "#a9a45c", i)


def nurota():
    """Navoiy region: the holy spring Chashma with its fish, and the old fortress on the hill"""
    with at(-0.8, 3.1):
        hill(0, 0, 6.4, 3.4, 2.1, "#cfae78", 3)
        for x, y, w, h in ((-1.3, -0.1, 1.0, 0.7), (0.1, 0.1, 1.2, 0.9), (1.4, 0, 0.8, 0.6)):
            box(w, 0.4, h, x, y, 1.6, "mudbrick", soft=0.12)
    plaza(6.8, 5.0, 0, -0.7)
    with at(-1.0, 0.5, 0.1):
        box(3.2, 2.2, 1.15, 0, 0.9, 0, "brick")
        dome(1.22, 0, 0.95, 1.1, "brick", drum=0.4, drum_m="bricks_pale", low=True)
        arcade(4.0, 1.2, 5, 0.8, "brick", "wood_dark", "vines")
        for x in (-1.7, 1.7):
            minaret(2.2, 0.17, x, -0.1, 0, "brick", ("bricks",), "dome")
    with at(0, 0, 0.06):
        pool(3.6, 1.6, 0.5, -1.9)
        pick = random.Random(3)
        for i in range(12):
            ball(0.1, 0.5 + pick.uniform(-1.5, 1.5), -1.9 + pick.uniform(-0.6, 0.6), 0.225, "#44606c", (1.7, 0.6, 0.25), detail=1)
    tree(2.6, 0.6, 0.85, "plane", 3)


def kalon():
    """Bukhara: the great minaret between the mosque and the madrasa Mir-i-Arab"""
    plaza(7.6, 6.0, 0, -0.7)
    minaret(6.0, 0.5, 0.1, 0.5, 0.1, "brick", ("bricks_pale", "bricks_pale", "bricks_pale", "bricks_pale", "bricks_pale"), "lantern")
    with at(-2.2, 1.0, 0.1):
        arcade(3.4, 1.5, 4, 1.4, "brick", "wood_dark", "vines")
        with at(0, -0.4):
            portal(1.9, 2.6, 1.2, "brick", "girih", "vines", "girih_light")
        dome(0.72, 0.1, 1.4, 1.5, "turquoise", drum=0.55, drum_m="bricks")
    with at(2.5, 0.6, 0.1):
        arcade(3.2, 1.5, 4, 1.5, "brick", "wood_dark", "vines")
        with at(0, -0.4):
            portal(1.7, 2.3, 1.1, "brick", "girih_light", "vines", "girih")
        for k in (-1, 1):
            dome(0.55, k * 1.0, 0.85, 1.5, "turquoise", drum=0.55, drum_m="bricks")
    tree(-3.2, -2.6, 0.7, "dark", 1)


def chor_minor():
    """Bukhara: the little madrasa with four towers, and the storks of the city"""
    plaza(5.6, 5.4, 0, -0.5)
    with at(-0.2, 0.5, 0.1):
        box(2.1, 1.9, 2.1, 0, 0.3, 0, "brick")
        with at(0, -0.85):
            wall(arch(0.98, 1.6), 0.08, 0, 0.08, 0, mat("bricks_pale", 1.0), soft=0)
            wall(arch(0.5, 0.95), 0.05, 0, 0.03, 0, lamp("wood_dark", 2.0), soft=0)
            wall(rect(1.42, 1.95), 0.12, 0, 0.1, 0, "sand", [arch(0.98, 1.6)])
        dome(0.72, 0, 0.3, 2.05, "brick", low=True, spike=False)
        for i, (sx, sy) in enumerate(((-1, -1), (1, -1), (-1, 1), (1, 1))):
            x, y = sx * 1.12, 0.3 + sy * 1.02
            cyl(0.47, 2.5, x, y, 0, "brick", top=0.43, n=40)
            for z, p in ((1.55, "bricks"), (2.2, "lattice_brick")):
                cyl(0.455, 0.26, x, y, z, mat(p, 0.7), n=40, soft=0)
            cyl(0.5, 0.1, x, y, 2.46, "cobalt", n=40)
            dome(0.47, x, y, 2.54, "turquoise", spike=i != 0)
        # The nest
        turned([(0.16, 0), (0.34, 0.08), (0.36, 0.14), (0.2, 0.1)], -1.12, -0.72, 3.2, "wood", 16)
        with at(-1.12, -0.72, 3.28):
            for x in (-0.05, 0.05):
                cyl(0.012, 0.22, x, 0, 0, "red", n=5, soft=0)
            ball(0.13, 0, 0, 0.3, "white", (1.5, 0.9, 0.9), detail=2)
            ball(0.09, -0.15, 0.02, 0.3, "dark", (1.5, 0.8, 0.7), detail=2)
            cyl(0.03, 0.24, 0.16, 0, 0.34, "white", n=6, soft=0, tilt=(0, 18))
            ball(0.065, 0.24, 0, 0.6, "white", detail=2)
            cyl(0.022, 0.2, 0.28, 0, 0.59, "red", top=0.004, n=5, soft=0, tilt=(0, 98))
    with at(0, 0, 0.06):
        pool(1.7, 1.2, 1.6, -2.1)
    tree(-2.2, -2.2, 0.62, "plane", 4)


def kalta_minor():
    """Khorezm region: the short, wide minaret of Khiva that was never finished"""
    plaza(7.2, 5.8, 0, -0.6)
    with at(-0.9, 1.4, 0.1):
        for z in (0, 1.25):
            with at(0, 0, z):
                arcade(5.2, 1.25, 7, 1.3, "brick", "wood_dark", "lattice" if z else None)
        with at(0, -0.4):
            portal(2.2, 3.4, 1.3, "brick", "girih_light", "vines", "girih")
        for k in (-1, 1):
            minaret(2.9, 0.3, k * 2.75, 0.2, 0, "brick", ("lattice", "vines"), "dome", "turquoise_light")
    with at(1.9, -1.0, 0.1):
        wide, thin, tall = 1.22, 0.98, 3.2
        cyl(wide * 1.04, 0.14, m="brick", n=64)
        bands = [("vines", 0.3), ("girih_light", 0.75), ("white", 0.1), ("lattice", 0.5), ("vines_green", 0.38), ("white", 0.1), ("girih", 0.62), ("lattice", 0.35)]
        z = 0.1
        for name, h in bands:
            r1, r2 = (wide + (thin - wide) * a / tall for a in (z, z + h))
            cyl(r1, h, z=z, m=name if name == "white" else mat(name, 0.9), top=r2, n=64, soft=0)
            z += h
        cyl(thin * 1.02, 0.08, z=z, m="white", n=64)
        cyl(thin * 0.8, 0.02, z=z + 0.075, m="wood_dark", n=48, soft=0)


def ichan_qala():
    """Khorezm region: a gate in the clay walls of Khiva, with the minaret of Islam Khoja behind them"""
    minaret(6.2, 0.4, -1.3, 2.3, 0, "brick", ("lattice", "stripes_blue", "vines", "stripes_blue", "lattice"), "lantern")
    with at(1.7, 2.4):
        box(1.8, 1.5, 1.5, m="brick")
        dome(0.72, z=1.5, m="turquoise", drum=0.45, drum_m="bricks")
    for s in (-1, 1):
        for k in range(3):
            x = s * (1.9 + k * 1.05)
            wall([(-0.55, 0), (0.55, 0), (0.55, 1.6), (-0.55, 1.6)], 0.5, x, 0.2, 0, mat("mud", 2.0), soft=0.02)
            # The round towers get thinner towards the top
            cyl(0.42, 1.75, x + s * 0.5, 0.15, 0, mat("mud", 2.0), top=0.27, n=24)
        battlements(3.1, s * 3.0, 0.35, 1.58, "mudbrick", 0.31, 0.16, 0.26)
    with at(0, -0.1):
        for s in (-1, 1):
            cyl(0.5, 2.3, s * 1.02, 0.35, 0, "brick", top=0.42, n=40)
            cyl(0.45, 0.24, s * 1.02, 0.35, 1.7, mat("lattice", 0.7), n=40, soft=0)
            cyl(0.5, 0.1, s * 1.02, 0.35, 2.28, "brick", n=40)
            dome(0.42, s * 1.02, 0.35, 2.36, "turquoise")
        wall(rect(1.4, 2.0), 0.7, 0, 0.1, 0, "brick", [arch(0.98, 1.45)])
        box(0.98, 0.1, 1.45, 0, 0.75, 0, lamp("wood_dark", 1.4), soft=0)
        box(1.4, 0.04, 0.3, 0, 0.08, 1.6, mat("vines", 0.6), soft=0)
        battlements(1.3, 0, 0.45, 1.98, "brick", 0.3, 0.16, 0.24)
    slab([(-0.6, 0.0), (0.6, 0.0), (0.9, -2.8), (-0.9, -2.8)], 0.05, 0, mat("paving", 2.0))
    stall(-2.3, -1.6, 8, "stripes_blue", "pots", 3)
    stall(2.3, -1.6, -8, "stripes", "fruit", 4)


def ship(size=1.0, m="rust", stripe="#8a4a30"):
    deck = [(-1.5, -0.42), (0.9, -0.5), (1.55, -0.28), (2.05, 0), (1.55, 0.28), (0.9, 0.5), (-1.5, 0.42), (-1.7, 0)]
    with at(size=size):
        slab([(x * 0.86, y * 0.7) for x, y in deck], 0.35, 0, stripe, soft=0.04)
        slab([(x * 0.94, y * 0.88) for x, y in deck], 0.3, 0.3, m, soft=0.05)
        slab(deck, 0.28, 0.55, m, soft=0.05)
        slab([(x * 0.9, y * 0.8) for x, y in deck], 0.04, 0.82, "wood", soft=0)
        box(0.9, 0.62, 0.5, -0.75, 0, 0.84, "white", soft=0.05)
        box(0.6, 0.56, 0.42, -0.78, 0, 1.32, "turquoise", soft=0.05)
        for x in (-1.0, -0.75, -0.5):
            box(0.15, 0.03, 0.16, x, -0.32, 1.04, "dark", soft=0)
        cyl(0.13, 0.5, -0.95, 0, 1.7, m, n=16)
        cyl(0.035, 1.5, 0.45, 0, 0.8, "wood_dark", n=8, soft=0)
        cable((0.45, 0, 2.25), (1.95, 0, 0.85), "dark", 0.012)
        cable((0.45, 0, 2.25), (-0.7, 0, 1.75), "dark", 0.012)


def moynoq():
    """Karakalpakstan: the ships of Moynaq, where the Aral Sea used to be"""
    pick = random.Random(6)
    for i in range(7):
        ball(1, pick.uniform(-3, 3), -2.6 + i * 0.85, -0.25, "#ecd9ab", (pick.uniform(1.4, 2.2), 0.7, 0.42), 0.1, i)
    with at(-0.8, 1.5, -0.03, 14):
        ship(1.35)
    with at(1.3, -0.9, -0.05, -22):
        ship(1.1, "#a86a48", "#6f6a62")
    with at(-2.4, -1.7, -0.05, 30):
        ship(0.72, "#7f8f93", "#8a4a30")
    for i in range(9):
        bush(pick.uniform(-3.4, 3.4), pick.uniform(-3.0, -2.0) if i % 2 else pick.uniform(2.8, 3.4), 0.75, "#a7a564", i)


def ayozqala():
    """Karakalpakstan: the old fortress Ayaz-Kala, and yurts below it"""
    with at(0, 1.7):
        turned([(3.5, 0), (3.1, 0.5), (2.6, 1.05), (2.4, 1.35), (0.1, 1.42)], m="#d9b27a", n=48)
        for i in range(9):
            a = i * 0.7
            rock(math.cos(a) * 3.1, math.sin(a) * 3.1, 0.42, "#c9a06a", i)
        with at(0, 0, 1.36, 8):
            m = mat("mud", 2.0)
            for s in (-1, 1):
                box(3.3, 0.3, 0.75, 0, s * 1.05, 0, m, soft=0.08)
                box(0.3, 2.1, 0.7, s * 1.55, 0, 0, m, soft=0.08)
                for k in range(4):
                    cyl(0.27, 0.88 - 0.12 * ((k + s) % 3), -1.55 + k * 1.03, s * 1.12, 0, m, top=0.21, n=16)
            wall(arch(0.5, 0.55), 0.05, 0, -1.23, 0, "dark", soft=0)
    yurt(-2.0, -2.0, 0.95, 10)
    yurt(0.4, -2.3, 1.08, 0)
    yurt(2.6, -1.8, 0.85, -14)
    tapchan(-0.75, -3.1, 0, 5)


def teleminora():
    """Tashkent: the television tower on three legs"""
    cyl(2.7, 0.08, m=mat("paving", 2.4), n=64)
    cyl(1.15, 0.5, z=0.05, m="white", n=48)
    cyl(1.17, 0.2, z=0.2, m=lamp("glass", 2.0), n=48, soft=0)
    cyl(0.4, 5.4, z=0.4, m="white", top=0.2, n=32)
    for i in range(3):
        a = math.radians(-90 + i * 120)
        foot, top = (math.cos(a) * 2.1, math.sin(a) * 2.1, 0.05), (math.cos(a) * 0.22, math.sin(a) * 0.22, 3.6)
        cable(foot, top, "steel", 0.17)
        cyl(0.36, 0.2, foot[0], foot[1], 0.05, "stone", n=24)
    for z, r, h in ((3.05, 0.86, 0.26), (3.6, 0.7, 0.22)):
        turned([(r * 0.5, 0), (r, 0.14), (r, 0.14 + h), (r * 0.6, 0.32 + h)], z=z, m="white", n=48)
        cyl(r * 1.01, h * 0.75, z=z + 0.17, m=lamp("glass", 4.0), n=48, soft=0)
    cyl(0.2, 1.5, z=5.8, m="red", top=0.13, n=20, soft=0)
    cyl(0.13, 1.3, z=7.3, m="white", top=0.07, n=16, soft=0)
    cyl(0.06, 1.1, z=8.6, m="red", top=0.02, n=10, soft=0)
    ball(0.07, 0, 0, 9.7, lamp("red", 20.0, "#ff4a3a"), detail=2)
    for a in range(12):
        t = math.radians(a * 30 + 15)
        if a % 3:
            bush(math.cos(t) * 2.45, math.sin(t) * 2.45, 0.9, "leaf_dark", a)


def tashkent_city():
    """Tashkent: the new towers beside the park"""
    plaza(7.0, 6.2, 0, -0.4)
    with at(0, 0, 0.1):
        tower(1.5, 1.4, 5.6, -2.2, 1.6, "windows")
        tower(1.3, 1.3, 4.2, -0.4, 2.0, "windows_warm")
        tower(1.7, 1.2, 3.1, 1.5, 1.8, "windows")
        tower(1.1, 1.1, 2.2, 2.8, 0.9, "windows_warm")
        box(0.9, 0.9, 0.5, -2.2, 1.6, 5.6, "white", soft=0.05)
        cyl(0.03, 1.0, -2.2, 1.6, 6.1, "steel", n=8, soft=0)
        fountain(-0.2, -1.7, 1.15)
        for k in (-1, 1):
            flowers(k * 2.4 - 0.2, -2.3, 1.5, 1.4, ("yellow", "red", "white"), 30, k + 3)
        # A roof like a wave
        for i in range(9):
            t = i / 8
            box(0.3, 1.0, 0.07, 1.2 + t * 2.1, -0.75, 0.75 + 0.22 * math.sin(t * math.pi * 2), "turquoise", soft=0.02)
        for x in (1.3, 2.25, 3.15):
            cyl(0.05, 0.75, x, -0.75, 0, "white", n=10, soft=0)


# ─── The journey ───

GRASS, STEPPE, SAND, MEADOW, DRY = "#93b765", "#c6c078", "#e3c995", "#84ae5f", "#b9ba72"
CITY = ("poplar", "round", "dark", "light", "round", "bush", "bush")
GARDEN = ("round", "apricot", "blossom", "light", "poplar", "bush", "bush")
DESERT = ("scrub", "scrub", "rock", "scrub")


class Place:
    """`first` and `second` are the two units. Each has a landmark: its name, what is built, where it stands (v along the
    unit and x beside the middle), how far it is turned and its size"""

    def __init__(self, key, name, ground, first, second, plants=CITY, town=True, canal=True):
        self.key, self.name, self.ground, self.first, self.second = key, name, ground, first, second
        self.plants, self.town, self.canal = plants, town, canal


def sight(name, build, v=0.5, x=2.3, turn=20, size=0.86, room=(7, 6.6), extra=()):
    return dict(name=name, build=build, v=v, x=x, turn=turn, size=size, room=room, extra=extra)


JOURNEY = [
    Place("toshkent", "Toshkent", GRASS, sight("Hazrati Imom majmuasi", hazrati_imom), sight("Chorsu bozori", chorsu, size=0.84)),
    Place("toshkent-viloyati", "Toshkent viloyati", MEADOW,
          sight("Chorvoq suv ombori", chorvoq, 0.5, 2.0, 8, 0.9, (8, 9)), sight("Chimyon tog'lari", chimyon, 0.52, 2.2, 10, 0.95, (8, 9)),
          ("juniper", "round", "light", "bush", "rock"), town=False),
    Place("namangan", "Namangan", GRASS, sight("Mulla Qirg'iz madrasasi", mulla_qirgiz), sight("Gullar festivali", gullar, turn=12), GARDEN),
    Place("andijon", "Andijon", GRASS, sight("Jome majmuasi", jome, size=0.82), sight("Bog'ishamol: Bobur bog'i", bobur, turn=10, size=0.9), GARDEN),
    Place("fargona", "Farg'ona", GRASS, sight("Qo'qon: Xudoyorxon saroyi", qoqon, size=0.84), sight("Rishton kulolchiligi", rishton, size=0.94), GARDEN),
    Place("sirdaryo", "Sirdaryo", DRY, sight("Mirzacho'l paxtazorlari", paxtazor, turn=10, size=0.9), sight("Sirdaryo daryosi", sirdaryo, 0.4, 2.2, 6, 0.95, (6, 5.6)),
          ("poplar", "round", "bush", "light"), canal=False),
    Place("jizzax", "Jizzax", MEADOW, sight("Zomin milliy bog'i", zomin, 0.5, 2.0, 6, 0.95, (8, 8)),
          sight("Zomin: osma ko'prik", osma_koprik, 0.5, 2.2, 0, 0.95, (7.6, 12.4)), ("juniper", "juniper", "round", "rock", "bush"), town=False),
    Place("samarqand", "Samarqand", GRASS, sight("Registon maydoni", registan, 0.52, 1.55, 12, 0.8, (7.4, 7)), sight("Go'ri Amir maqbarasi", gur_emir, size=1.0)),
    Place("qashqadaryo", "Qashqadaryo", GRASS, sight("Shahrisabz: Oqsaroy", oqsaroy, size=0.92), sight("Shahrisabz: Ko'k gumbaz", kok_gumbaz, size=0.88), GARDEN),
    Place("surxondaryo", "Surxondaryo", DRY, sight("Termiz: Hakim at-Termiziy", hakim_termiziy, turn=14, size=0.9), sight("Termiz: Fayoztepa", fayoztepa, turn=12, size=0.9),
          ("round", "juniper", "bush", "rock", "light")),
    Place("navoiy", "Navoiy", STEPPE, sight("Raboti Malik karvonsaroyi", raboti_malik, turn=14, size=0.92), sight("Nurota: Chashma", nurota, turn=12, size=0.9),
          ("bush", "scrub", "round", "rock", "poplar")),
    Place("buxoro", "Buxoro", STEPPE, sight("Minorai Kalon", kalon, 0.53, size=0.82), sight("Chor Minor", chor_minor, size=1.05, room=(6.4, 6.4)), ("dark", "round", "bush", "poplar", "scrub")),
    Place("xorazm", "Xorazm", SAND, sight("Xiva: Kalta Minor", kalta_minor, x=1.95, size=0.86), sight("Xiva: Ichan qal'a", ichan_qala, 0.52, turn=12, size=0.86, room=(8, 7)),
          ("round", "bush", "scrub", "poplar")),
    Place("qoraqalpogiston", "Qoraqalpog'iston", SAND, sight("Mo'ynoq: kemalar", moynoq, turn=6, size=0.96), sight("Ayozqal'a", ayozqala, turn=8, size=0.92, room=(7.4, 8)),
          DESERT, town=False, canal=False),
    Place("yangi-toshkent", "Bugungi Toshkent", GRASS, sight("Toshkent teleminorasi", teleminora, 0.56, 2.2, 0, 1.0, (6, 6)), sight("Toshkent City", tashkent_city, turn=16, size=0.9)),
]


def line_of(side, first=0.0, last=1.0, count=60):
    return [(road(first + (last - first) * i / count, side), -LENGTH * (first + (last - first) * i / count)) for i in range(count + 1)]


def crossing(side, v, width, bank="sand", long=1.4):
    """Water across the whole picture, and the bridge of the road over it"""
    y = -LENGTH * v
    river([(-14 + i * 1.4, y + 0.3 * math.sin(i * 0.9 + v * 9)) for i in range(21)], width, bank)
    half_ = (width / 2 + long) / LENGTH
    bridge(line_of(side, v - half_, v + half_, 16))


def garden(x, y, turn=0.0, seed=0):
    """An orchard in rows"""
    with at(x, y, 0, turn):
        slab(rect(3.2, 2.5, 0, -1.25), 0.04, 0, "#86a659")
        for i in range(3):
            for j in range(2):
                tree(-1.05 + i * 1.05, -0.6 + j * 1.2, 0.68, "blossom" if seed % 2 else "apricot", seed + i + j)


def hovuz(x, y, turn=0.0, seed=0):
    with at(x, y, 0, turn):
        pool(1.9, 1.3)
        tree(-1.45, 0.7, 0.62, "plane", seed)
        tapchan(1.75, 0.2, 0, 90)


def half(place, sight_, side, unit):
    """One unit: the road, the places for its five lessons, the landmark, and what lies around it"""
    pick = random.Random(unit)
    edge = {SAND: "#d3b27a", STEPPE: "#d9bd86"}.get(place.ground, "#dcc593")
    line = line_of(side, 0, STOPS[-1] if unit == 2 * len(JOURNEY) else 1)  # the journey ends in the last place
    ribbon(line, 2.1, 0.0, edge, 0.03)
    ribbon(line, 1.72, 0.02, mat("paving", 2.0), 0.03)
    for v in STOPS:
        x, y = road(v, side), -LENGTH * v
        cyl(1.14, 0.1, x, y, 0, edge, n=48)
        cyl(1.0, 0.05, x, y, 0.1, mat("paving", 1.6), n=48)

    taken = []
    x, y = spot(sight_["v"], -side * sight_["x"])
    taken.append((x, y, *sight_["room"]))
    # A path from the road to the landmark
    ry = y - sight_["room"][1] * 0.3
    rv = -ry / LENGTH
    if place.town:
        ribbon([(road(rv, side), ry), (x + side * 0.8, ry + 0.3)], 0.9, 0.0, mat("paving", 1.6), 0.035)
    with at(x, y, 0, side * sight_["turn"], sight_["size"]):
        sight_["build"]()

    if place.town:  # a street of the mahalla, which crosses the road
        cross = [(-7 + i * 0.5, -LENGTH * 0.262 + 0.35 * math.sin(i * 0.24 + unit)) for i in range(29)]
        ribbon(cross, 1.25, 0.0, edge, 0.022)
        ribbon(cross, 0.98, 0.006, mat("paving", 1.6), 0.022)
        taken.append((0, -LENGTH * 0.262, 40, 0.9))

    if place.canal and unit % 2 and unit > 1:
        crossing(-side, 0.0, 1.1)  # the road comes in from the other side
    if sight_["build"] is sirdaryo:
        crossing(side, 0.6, 2.6)
        with at(0, 0):
            boat(-2.6, -LENGTH * 0.6 + 0.3, 12, "white", "red")
            boat(0.2, -LENGTH * 0.6 - 0.3, -16, "yellow", "cobalt")
        taken.append((0, -LENGTH * 0.6, 40, 4.0))

    def put(v, x, w, d, turn, build):
        px, py = spot(v, x)
        taken.append((px, py, w, d))
        with at(px, py, 0, turn):
            build()

    wall_ = "sand" if place.ground in (SAND, STEPPE) else None
    if place.town:
        for k, (hv, hx, turn) in enumerate(((0.15, -side * 3.6, 10), (0.9, -side * 4.0, 20), (0.955, side * 4.2, -20), (0.05, side * 4.7, -16))):
            put(hv, hx, 3.7, 3.4, side * turn, lambda: kit_yard(wall_ or pick.choice(("plaster", "white", "sand")), unit * 5 + k))
        put(0.76, -side * 1.6, 3.6, 2.8, side * 10, lambda: (garden if unit % 3 else hovuz)(0, 0, 0, unit))
        put(0.79, -side * 5.0, 2.6, 2.6, 0, lambda: None if unit % 2 else tree(0, 0, 0.75, "plane", unit))
    elif place.ground == SAND:
        put(0.86, -side * 3.6, 3, 3, 0, lambda: yurt(0, 0, 0.9, 8))
        put(0.13, -side * 3.4, 3, 3, 0, lambda: [rock(i * 0.6 - 0.6, 0.3 * (i % 2), 0.4, "sand", i) for i in range(3)])
        put(0.79, side * 0.2, 2.4, 2.4, 0, lambda: yurt(0, 0, 0.8, -12))
        for i in range(9):  # dunes
            dv, dx = 0.05 + i * 0.11, pick.uniform(3.6, 5.6) * (1 if i % 2 else -1)
            if abs(dx - road(dv, side)) > 2.4:
                ball(1, dx, -LENGTH * dv, -0.3, "#ead3a2", (pick.uniform(1.5, 2.4), 0.8, 0.55), 0.1, i)
    else:
        put(0.87, -side * 3.6, 3, 3, 0, lambda: [sheep(0.7 * (i % 3) - 0.7, 0.6 * (i // 3) - 0.3, i * 77) for i in range(5)])
        put(0.13, -side * 3.8, 3.4, 3.4, side * 14, lambda: kit_yard("plaster", unit))
    if place.town:
        for v in (0.09, 0.26, 0.43, 0.6, 0.77, 0.94):
            street_lamp(road(v, side) + side * 1.3, -LENGTH * v)
    scatter(side, taken, place.plants, 40 if place.town else 56, unit)


def kit_yard(m, seed):
    with at(size=0.8):
        yard(4.2, 4.0, m, seed)


def build(unit):
    """One unit of the course, from 1. The one who calls has moved to its beginning"""
    place = JOURNEY[(unit - 1) // 2]
    half(place, place.second if unit % 2 == 0 else place.first, LEFT if unit % 2 == 0 else RIGHT, unit)
