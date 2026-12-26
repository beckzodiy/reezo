"""The stops of the journey: fifteen regions of Uzbekistan with four units of the course each, and ten regions of the world
beyond it with three units each. In the first unit the road bends to the right and the landmark stands on the left, and in
the second one it is the other way round. In the third one it bends to the right and then to the left, and the landmark
stands at the top on the left. In the fourth one the road does the same, and the landmark stands at the bottom on the right.

The third and the fourth units came later. They have the numbers 31 to 45 and 46 to 60, because the pictures and lessons
before them keep theirs. The world beyond has the numbers from 61 on, one after another.

Every landmark was looked up before it got its region, see docs/design/map.md."""

import math
import random

import abroad
import fourth
import kit
from kit import (BOWL, DOME, LOW_DOME, arcade, arch, at, ball, battlements, bay, boat, box, bridge, bush, cable, camel, car,
                 cyl, dome, flag_line, flowers, fountain, gondola, hill, house, jug, lake, lamp, mat, minaret, mountain, niche,
                 parasol, plate, plaza, pool, portal, pylon, rect, ribbon, ring, river, rock, sheep, slab, stall, street_lamp,
                 tapchan, tower, tree, turned, wall, water_material, yard, yurt)
from plan import BEND, LENGTH, STOPS, road

LEFT, RIGHT, BOTH = -1, 1, 0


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


def is_dry(x, y, waters, room=0.0):
    """Whether nothing of what stands there gets wet. `waters` are the rivers of a unit, see `rivers_of`"""
    return all(abs(y - river_at(x, v)) > width / 2 + room for v, width in waters)


def scatter(side, taken, kinds, count, seed, size=(0.8, 1.15), far=6.4, first=0.0, last=1.0, waters=(), blocked=()):
    """Plants between everything else. Only those between `first` and `last` are made, and none in a river or in `blocked`.
    These two change nothing for all others"""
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
        if kind == "palm" and not all(is_free(x, y + back, side, taken, 1.1) for back in (1.0, 1.9)):
            continue  # its crown would hide what stands behind it
        placed.append((x, y))
        if kind in ("bush", "scrub"):
            low, high, colors = (0.7, 1.3, ["leaf", "leaf_light", "leaf_dark"]) if kind == "bush" else (0.5, 1.0, ["#a7a564", "#93995a", "#b8b073"])
            make, how = bush, (pick.uniform(low, high), pick.choice(colors), i)
        elif kind == "rock":
            make, how = rock, (pick.uniform(0.18, 0.4), "stone_dark", i)
        else:
            make, how = tree, (pick.uniform(*size), kind, i)
        in_way = kind != "rock" and not is_dry(x, y, waters, 0.45) or any(abs(x - bx) < w / 2 and abs(y - by) < d / 2 for bx, by, w, d in blocked)
        if first <= -y / LENGTH <= last and not in_way:
            make(x, y, *how)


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


# ─── The landmarks of the third units ───


def minor():
    """Tashkent: Minor, the mosque of white marble beside the Ankhor canal"""
    plaza(7.4, 5.8, 0, -0.5)
    with at(0, 1.0, 0.1):
        for k in (-1, 1):
            with at(k * 2.35, 0.25):
                arcade(2.5, 1.35, 4, 1.7, "white", "plaster", "girih_light")
        box(3.0, 2.6, 1.75, 0, 1.0, 0, "white", soft=0.04)
        dome(1.36, 0, 1.0, 1.75, "turquoise", ribs=28, drum=0.62, drum_m="girih_light")
        with at(0, -0.55):
            portal(2.1, 2.5, 1.0, "white", "girih_light", "vines", "lattice")
        for k in (-1, 1):
            minaret(4.5, 0.25, k * 3.45, -0.35, 0, "white", ("lattice", "girih_light"), "dome")
    for k in (-1, 1):
        flowers(k * 2.3, -2.0, 2.2, 1.0, ("red", "white", "yellow"), 30, k + 5)
        cyl(0.05, 0.9, k * 0.95, -2.9, 0.1, "white", n=8, soft=0)
        ball(0.12, k * 0.95, -2.9, 1.05, lamp("white", 40.0), detail=2)


def quyosh_pechi():
    """Tashkent region: the solar furnace of Parkent. Flat mirrors follow the sun and throw its light into a great curved
    one, which gathers it in one point"""
    hill(-0.2, 2.6, 8.2, 3.6, 1.3, "#93b765", 3)
    plaza(6.6, 4.0, 0, -0.9)
    with at(-0.7, 0.9, 0.1, 6):
        for i, (w, h) in enumerate(((5.0, 1.3), (4.5, 2.6), (3.4, 3.8))):  # the house behind the mirror, with its floors
            box(w, 0.8 - i * 0.12, h, 0, 0.95 + i * 0.05, 0, "white" if i % 2 else "plaster", soft=0.04)
        for k in (-1, 1):
            box(0.5, 1.0, 4.1, k * 1.05, 1.25, 0, "stone", soft=0.05)
        for j in range(11):
            for i in range(13):
                u, v = (i - 6) / 6, (j - 5) / 5
                far = u * u + v * v
                if far > 1.12:
                    continue
                box(0.325, 0.03, 0.325, u * 2.12, 0.62 - 0.78 * far, 1.96 + v * 1.68 - 0.16, "mirror", -u * 32, 0.012, (v * 30, 0))
        cyl(0.05, 1.9, 0, -1.6, 0, "steel", n=10, soft=0)  # the point where it gets hotter than lava
        box(0.52, 0.46, 0.5, 0, -1.6, 1.7, "clay", soft=0.05)
        cyl(0.17, 0.06, 0, -1.34, 1.95, lamp("gold", 30.0, "#ffb347"), n=24, tilt=(-90, 0), soft=0)
    for i, (x, y) in enumerate(((2.75, -0.1), (3.3, -1.15), (2.2, -1.5), (3.05, -2.35), (1.6, -2.7))):  # the flat ones
        cyl(0.05, 0.62, x, y, 0.1, "steel", n=8, soft=0)
        box(0.86, 0.05, 0.72, x, y, 0.55, "mirror", 32, 0.015, (-24, 0))
        box(0.9, 0.04, 0.76, x + 0.02, y + 0.045, 0.53, "dark", 32, 0.01, (-24, 0))
    for i, (x, y) in enumerate(((-3.6, 0.6), (3.6, 1.6), (-3.4, -1.9))):
        tree(x, y, 0.8, "juniper", i)


def axsikent():
    """Namangan region: what is left of Akhsikent, the old capital of the Fergana valley"""
    mud = mat("mud", 2.0)
    slab(rect(7.2, 6.0, 0, -3.2), 0.06, 0, "#dcc08f")
    for i, h in enumerate((1.7, 2.0, 1.2, 1.75, 2.05, 0.9)):  # the wall, as high as time has left it
        box(1.2, 0.55, h, -3.0 + i * 1.18, 2.1, 0, mud, soft=0.16)
    for x, h, r in ((-3.45, 2.7, 0.62), (0.0, 3.0, 0.68), (3.4, 1.7, 0.6)):
        cyl(r, h, x, 2.05, 0, mud, top=r * 0.76, n=24, soft=0.1)
    battlements(1.0, -2.4, 2.1, 1.95, mud, 0.36, 0.4, 0.26)
    battlements(1.0, 1.75, 2.1, 2.0, mud, 0.36, 0.4, 0.26)
    # The rooms that were dug out
    for x, y, w, d in ((-2.4, 0.0, 1.9, 1.5), (-0.6, -0.1, 1.5, 1.7), (-2.4, -1.65, 1.9, 1.6), (-0.6, -1.7, 1.5, 1.5)):
        box(w, 0.2, 0.42, x, y + d / 2, 0, mud, soft=0.05)
        box(0.2, d, 0.36, x - w / 2, y, 0, mud, soft=0.05)
        box(w * 0.55, 0.2, 0.3, x - w * 0.2, y - d / 2, 0, mud, soft=0.05)
    cyl(0.36, 0.3, -2.3, -1.6, 0, "clay", n=20)
    jug(-0.7, -0.2, 0.62, "girih_brick")
    jug(-0.2, 0.05, 0.42, "vines")
    # A roof keeps the rain away
    for x in (1.05, 3.25):
        for y in (-0.75, 0.75):
            cyl(0.05, 1.35 if y < 0 else 1.6, x, y, 0, "wood_dark", n=8, soft=0)
    box(2.6, 1.95, 0.07, 2.15, 0.0, 1.45, "felt", tilt=(8, 0), soft=0.02)
    plate(1.45, -1.75, 0.05, 0.42, "girih_light", -8)
    jug(2.35, -1.7, 1.0, "girih")
    jug(3.05, -1.95, 0.72, "vines")
    cyl(0.03, 0.8, 0.5, -2.8, 0, "wood_dark", n=6, soft=0)
    box(0.8, 0.05, 0.42, 0.5, -2.82, 0.55, "cobalt", soft=0.02)


def asaka():
    """Andijan region: the car factory of Asaka"""
    plaza(7.4, 6.2, 0, -0.4)
    with at(0, 1.5, 0.1):
        box(6.6, 1.9, 1.35, 0, 0.4, 0, "white", soft=0.05)
        box(6.62, 0.06, 0.24, 0, -0.55, 0.95, "cobalt", soft=0.01)
        for i in range(6):  # a roof like a saw, with windows
            x = -2.75 + i * 1.1
            box(0.5, 1.8, 0.09, x + 0.2, 0.4, 1.52, "cobalt", soft=0.01, tilt=(0, 35))
            box(0.09, 1.8, 0.34, x - 0.02, 0.4, 1.35, lamp("glass", 2.0), soft=0.01)
        for x in (-2.3, -0.75, 2.3):
            box(1.1, 0.06, 0.8, x, -0.56, 0, lamp("wood_dark", 0.6), soft=0.01)
            for j in range(3):
                box(1.1, 0.08, 0.04, x, -0.58, 0.2 + j * 0.22, "steel", soft=0)
        box(1.3, 0.7, 2.3, 0.85, -0.5, 0, "glass", soft=0.05)
        box(1.4, 0.8, 0.1, 0.85, -0.5, 2.3, "white", soft=0.03)
        for x in (-3.0, 3.0):
            cyl(0.03, 2.2, x, -1.0, 0, "steel", n=8, soft=0)
            box(0.55, 0.02, 0.32, x + 0.29, -1.0, 1.85, "turquoise" if x < 0 else "yellow", soft=0)
    colors = ("white", "red", "cobalt", "yellow", "turquoise", "white", "#4f9a5f", "clay")
    for j in range(2):
        for i in range(4):
            car(-2.7 + i * 1.62, -0.62 - j * 0.98, 12, colors[(i * 3 + j * 5) % 8], 1.22)
    with at(-0.3, -3.05, 0.1, -3, 1.2):  # the lorry that takes them away
        box(3.2, 0.62, 0.1, -0.25, 0, 0.24, "cobalt", soft=0.02)
        box(0.72, 0.66, 0.72, 1.78, 0, 0.16, "red", soft=0.09)
        box(0.3, 0.68, 0.26, 2.02, 0, 0.5, "glass", soft=0.04)
        for x in (-1.45, -1.15, 1.05, 1.95):
            for y in (-0.33, 0.24):
                cyl(0.15, 0.09, x, y + 0.09, 0.15, "dark", n=16, tilt=(90, 0), soft=0)
    for x, m in ((-2.15, "yellow"), (-0.75, "white"), (0.62, "turquoise")):
        with at(x + 0.25, -3.05 - x * 0.05, 0.42):
            car(0, 0, -3, m, 1.18)


def margilon():
    """Fergana region: the silk weavers of Margilan"""
    plaza(7.0, 5.6, 0, -0.4)
    with at(-1.7, 1.5, 0.1):
        house(3.2, 1.9, 1.45, "plaster", "turquoise")
    with at(1.9, 1.7, 0.1):
        house(2.5, 1.6, 1.25, "white", "cobalt", False, "#4f9aa0", True)
    # New silk dries on long poles
    for k, (y, clothes) in enumerate(((-0.6, ("atlas", "ikat_blue", "atlas_red", "atlas_green")), (-2.1, ("atlas_green", "atlas", "atlas_red")))):
        w = 1.12 * len(clothes) + 0.5
        for x in (-w / 2, w / 2):
            cyl(0.045, 1.72, x - 0.3 + k * 0.7, y, 0.1, "wood_dark", n=8, soft=0)
        cable((-w / 2 - 0.3 + k * 0.7, y, 1.78), (w / 2 - 0.3 + k * 0.7, y, 1.78), "wood", 0.035)
        for i, cloth in enumerate(clothes):
            x = -w / 2 + 0.25 + 1.12 * (i + 0.5) - 0.3 + k * 0.7
            for j in range(7):  # waves in the cloth
                box(0.15, 0.03, 1.42 - 0.16 * (i % 2), x - 0.45 + j * 0.15, y + 0.045 * math.sin(j * 1.9 + i), 0.36 + 0.16 * (i % 2), mat(cloth, 2.0), 24 * math.cos(j * 1.9 + i), 0.008)
    for x, y in ((-2.9, -1.7), (-2.35, -2.35), (2.95, -0.95)):  # cocoons
        turned([(0.3, 0), (0.4, 0.2), (0.38, 0.2), (0.28, 0.06)], x, y, 0.1, "wood", 24)
        for i in range(12):
            a = i * 2.4
            r = 0.27 * math.sqrt(i / 12)
            ball(0.085, x + math.cos(a) * r, y + math.sin(a) * r, 0.3 - r * 0.15, "cotton", (1.4, 1, 1), detail=2)
    with at(2.75, -2.5, 0.1, -12):  # a loom
        for sx in (-0.5, 0.5):
            box(0.07, 0.8, 0.08, sx, 0, 0.45, "wood", soft=0.01)
            for sy in (-0.35, 0.35):
                box(0.07, 0.07, 0.95 if sy > 0 else 0.5, sx, sy, 0, "wood_dark", soft=0.01)
        box(0.9, 0.72, 0.03, 0, 0, 0.5, mat("atlas", 1.3), soft=0)
        cyl(0.06, 1.1, -0.55, -0.38, 0.5, "wood", n=12, tilt=(0, 90), soft=0)
    tree(-3.2, 0.3, 0.85, "light", 3)


def sardoba():
    """Sirdaryo region: Yog'ochli Sardoba, a covered well for the caravans that crossed Mirzacho'l"""
    slab(bay(7.6, 6.0, 0, -0.3, 4), 0.05, 0, "#d8bd86")
    with at(-0.3, 1.0):
        cyl(2.25, 0.75, m=mat("bricks_pale", 1.6), n=64)
        cyl(2.32, 0.1, z=0.72, m="brick_dark", n=64)
        for i in range(4):  # it gets smaller step by step
            r = 2.12 - i * 0.18
            cyl(r, 0.2, z=0.8 + i * 0.18, m="brick" if i % 2 else "mudbrick", n=64, soft=0.04)
        turned(LOW_DOME, 0, 0, 1.45, mat("bricks_pale", 0.9), 64, size=1.52)
        cyl(0.28, 0.22, z=2.82, m="brick_dark", n=20)
        ball(0.1, 0, 0, 3.1, "turquoise", detail=2)
        with at(0, -2.75):
            portal(1.75, 1.95, 0.9, "brick", "bricks_pale", "bricks", "bricks_pale", 0.58, 0.72, 0.9)
            for i in range(4):
                box(1.05, 0.3, 0.13, 0, -0.2 - i * 0.28, 0, "stone" if i % 2 else "sand", soft=0.02)
    pool(1.5, 0.7, 2.75, -1.5, -8)
    camel(-2.75, -2.35, 8, 1.15, "ikat")
    camel(-1.05, -2.95, 14, 1.08, "suzani")
    camel(2.3, -2.7, 170, 1.0, "ikat_blue")
    jug(0.75, -2.35, 0.5, "girih_brick")
    jug(1.15, -2.55, 0.38, "vines")


def aydarkol():
    """Jizzakh region: the lake Aydarkul in the desert, with a camp of yurts"""
    slab(bay(7.6, 4.4, -0.1, -2.3, 6), 0.012, 0, "#e2cd98")
    lake(bay(7.4, 5.4, -0.6, 1.6, 9), "#e6cf9f", 0.42)
    for x, y, turn, cloth, m in ((-1.9, 2.3, 14, "white", "red"), (0.8, 1.2, -18, "yellow", "cobalt")):
        with at(x, y, 0, 0, 1.15):
            boat(0, 0, turn, cloth, m)
    pick = random.Random(5)
    for i in range(26):  # reeds
        a = 3.5 + i * 0.105
        x, y = -0.6 + math.cos(a) * 3.65, 1.6 + math.sin(a) * 2.6
        cyl(0.02, pick.uniform(0.4, 0.75), x + pick.uniform(-0.2, 0.2), y + pick.uniform(-0.15, 0.15), 0, "leaf_dark", top=0.012, n=5, soft=0, tilt=(pick.uniform(-9, 9), pick.uniform(-9, 9)))
    for i in range(5):  # pelicans
        x, y = -3.0 + i * 0.52, 0.55 - 0.25 * (i % 2)
        ball(0.12, x, y, 0.13, "white", (1.5, 0.9, 0.85), detail=2)
        ball(0.06, x + 0.17, y, 0.3, "white", detail=2)
        box(0.17, 0.04, 0.04, x + 0.27, y, 0.27, "apricot", soft=0.01)
    yurt(-2.5, -1.75, 1.02, 8)
    yurt(-0.1, -2.05, 1.12, 0)
    yurt(2.35, -1.55, 0.96, -14)
    for a in range(5):  # the fire in the evening
        cyl(0.045, 0.42, -1.35 + math.cos(a * 1.257) * 0.1, -3.45 + math.sin(a * 1.257) * 0.1, 0.02, "wood_dark", n=7, soft=0, tilt=(22 * math.sin(a * 1.257), -22 * math.cos(a * 1.257)))
    turned([(0.13, 0), (0.17, 0.12), (0.1, 0.3), (0.01, 0.44)], -1.35, -3.45, 0.06, lamp("apricot", 30.0, "#ff8a3c"), 12)
    camel(1.75, -3.35, 172, 1.2, "ikat_blue")
    camel(-2.75, -3.5, 12, 1.1, "atlas_red")


def ulugbek():
    """Samarkand: the observatory of Ulugh Beg, where he counted more than a thousand stars"""
    hill(0, 0.5, 7.8, 6.2, 1.15, "#93b765", 6)
    for i in range(10):
        box(1.5, 0.32, 0.13, -0.2, -3.0 + i * 0.21, 0.02 + i * 0.1, "white" if i % 2 else "stone", soft=0.02)
    with at(-0.2, 0.7, 1.02):
        cyl(2.45, 0.14, m=mat("paving", 2.0), n=64)
        ring(2.3, 0.22, 0.34, 0, 0, 0.1, mat("bricks_pale", 1.2), 64)
        # The roof over the great arc of stone, with which he measured the sky
        with at(0, 0.2, 0.12):
            for i in range(9):
                a0, a1 = math.pi * i / 9, math.pi * (i + 1) / 9
                x0, z0, x1, z1 = math.cos(a0) * 0.86, math.sin(a0) * 0.86, math.cos(a1) * 0.86, math.sin(a1) * 0.86
                box(math.hypot(x1 - x0, z1 - z0) * 1.06, 2.5, 0.1, (x0 + x1) / 2, 0.55, 0.62 + (z0 + z1) / 2 - 0.05, mat("bricks_pale", 1.0), soft=0.01,
                    tilt=(0, 90 - math.degrees((a0 + a1) / 2)))
            box(1.8, 2.5, 0.7, 0, 0.55, 0, "brick", soft=0.03)
            with at(0, -0.95):
                portal(1.95, 2.2, 0.75, "brick", "girih", "vines", "girih_light")
        # The sky as a ball of golden rings
        with at(1.5, -1.15, 0.12):
            cyl(0.3, 0.42, m="white", top=0.2, n=24)
            for turn, tilt in ((0, 90), (60, 90), (120, 90), (20, 24)):
                with at(0, 0, 1.05, turn):
                    for i in range(24):
                        a0, a1 = i * math.pi / 12, (i + 1) * math.pi / 12
                        if tilt == 90:
                            cable((math.cos(a0) * 0.55, 0, math.sin(a0) * 0.55), (math.cos(a1) * 0.55, 0, math.sin(a1) * 0.55), "gold", 0.026)
                        else:
                            lean = math.radians(tilt)
                            cable((math.cos(a0) * 0.6, math.sin(a0) * 0.6 * math.cos(lean), math.sin(a0) * 0.6 * math.sin(lean)),
                                  (math.cos(a1) * 0.6, math.sin(a1) * 0.6 * math.cos(lean), math.sin(a1) * 0.6 * math.sin(lean)), "gold", 0.034)
            ball(0.17, 0, 0, 1.05, "turquoise", detail=3)
    for i, (x, y, kind) in enumerate(((-3.3, -0.8, "poplar"), (3.2, -0.6, "poplar"), (-2.6, -2.1, "round"), (2.4, -2.2, "dark"), (3.3, 1.6, "round"), (-3.4, 1.4, "dark"))):
        tree(x, y, 0.82, kind, i)


def qarshi():
    """Kashkadarya region: the old bridge of Qarshi over the river"""
    # The river comes from the left and goes back to the left around an island
    river([(-7.5 + t * 7.2 if t < 1 else -0.3 - (t - 1) * 7.2, 4.6 - t * 4.5) for t in (i / 16 * 2 for i in range(17))], 2.5, "#d9c391")
    with at(-0.35, 0.0, 0.0, 0):
        holes = [arch(0.62, 0.74 - 0.05 * abs(i - 2.5), -2.15 + i * 0.86, 0.0) for i in range(6)]
        wall([(-3.3, 0), (3.3, 0), (3.3, 0.78), (1.4, 1.02), (0, 1.1), (-1.4, 1.02), (-3.3, 0.78)], 1.15, 0, -0.58, 0, mat("bricks_pale", 1.1), holes, soft=0.02)
        for y in (-0.62, 0.46):
            wall([(-3.35, 0.74), (3.35, 0.74), (3.35, 1.06), (1.4, 1.3), (0, 1.38), (-1.4, 1.3), (-3.35, 1.06)], 0.16, 0, y, 0, "brick", soft=0.03)
        for i in range(7):  # the piers cut the water
            x = -2.58 + i * 0.86
            cyl(0.15, 0.62, x, -0.64, 0, "brick_dark", n=6)
        for x in (-3.35, 3.35):
            for y in (-0.6, 0.6):
                box(0.42, 0.42, 1.5, x, y, 0, "brick", soft=0.04)
                box(0.5, 0.5, 0.09, x, y, 1.48, "brick_dark", soft=0.02)
                dome(0.2, x, y, 1.57, "turquoise", spike=True)
        slab([(3.1, -0.46), (4.3, -0.5), (4.3, 0.42), (3.1, 0.42)], 0.04, 0, mat("paving", 1.6))
    for i, (x, y, kind) in enumerate(((1.8, 2.2, "plane"), (2.6, -2.0, "round"), (-2.9, 1.5, "poplar"), (1.4, -2.7, "light"))):
        tree(x, y, 0.8, kind, i)
    boat(-1.6, 1.75, 30, "white", "clay")


def jarqorgon():
    """Surkhandarya region: the minaret of Jarqo'rg'on, a bundle of sixteen columns of brick"""
    plaza(5.4, 4.6, 0, -0.5)
    with at(0, 0.6, 0.1):
        cyl(1.12, 0.62, m="brick", n=8, soft=0.05)
        cyl(1.18, 0.1, z=0.6, m="brick_dark", n=8, soft=0.02)
        turned([(0.95, 0), (0.93, 0.3), (0.84, 1.6), (0.74, 3.0), (0.68, 4.05)], z=0.68, m=mat("bricks_pale", 0.7), n=128, ribs=16, depth=0.17)
        cyl(0.7, 0.34, z=4.7, m=mat("vines", 0.8), n=48, soft=0.02)
        cyl(0.78, 0.1, z=5.02, m="brick", n=48)
        turned([(0.55, 0), (0.53, 0.35), (0.5, 0.72)], z=5.1, m=mat("bricks_pale", 0.7), n=128, ribs=16, depth=0.17)
        for i in range(7):  # nobody knows how high it was
            a = i * 0.9
            box(0.17, 0.17, 0.1 + 0.08 * (i % 3), math.cos(a) * 0.36, math.sin(a) * 0.36, 5.8, "brick", a * 57, 0.02)
        wall(arch(0.5, 0.92), 0.06, 0, -1.1, 0.0, lamp("wood_dark", 2.0), soft=0.01)
    for i, (x, y, r) in enumerate(((-3.1, 2.3, 1.5), (3.2, 2.6, 1.7), (2.1, 3.4, 1.4), (-1.9, 3.3, 1.6))):
        hill(x, y, r * 2, r * 1.5, r * 0.72, "#b9ab6b", i)
    with at(-2.55, -1.3, 0.0, 10):
        house(1.9, 1.4, 1.1, "mudbrick", "turquoise", True, "sand")
    stall(2.35, -1.7, -14, "stripes_gold", "fruit", 3)
    for i, (x, y) in enumerate(((1.5, -2.75), (2.1, -2.95), (0.9, -3.05))):
        sheep(x, y, i * 60, 0.95)
    tree(-1.3, 1.9, 0.8, "juniper", 2)


#: Pictures that people scratched into the rocks thousands of years ago, as lines that are drawn with a thick pen
GOAT = [((0, 0.42), (0.62, 0.42)), ((0.08, 0.42), (0.04, 0)), ((0.2, 0.42), (0.2, 0)), ((0.5, 0.42), (0.48, 0)), ((0.6, 0.42), (0.62, 0)),
        ((0.6, 0.42), (0.76, 0.66)), ((0.76, 0.66), (0.9, 0.6)), ((0.76, 0.66), (0.62, 0.9)), ((0.62, 0.9), (0.4, 0.94)), ((0.4, 0.94), (0.26, 0.8)), ((0, 0.42), (-0.08, 0.54))]
HUNTER = [((0, 0), (0.12, 0.42)), ((0.26, 0), (0.12, 0.42)), ((0.12, 0.42), (0.12, 0.86)), ((0.12, 0.72), (0.5, 0.72)), ((0.12, 0.86), (0.12, 1.0)),
          ((0.46, 0.4), (0.6, 0.72)), ((0.6, 0.72), (0.46, 1.04)), ((0.46, 0.4), (0.46, 1.04))]
SUN_SIGN = [((0.3 + 0.18 * math.cos(a * 0.785), 0.4 + 0.18 * math.sin(a * 0.785)), (0.3 + 0.18 * math.cos((a + 1) * 0.785), 0.4 + 0.18 * math.sin((a + 1) * 0.785))) for a in range(8)] + [
            ((0.3 + 0.27 * math.cos(a * 0.785), 0.4 + 0.27 * math.sin(a * 0.785)), (0.3 + 0.42 * math.cos(a * 0.785), 0.4 + 0.42 * math.sin(a * 0.785))) for a in range(8)]


def scratch(lines, x, y, z, size=1.0, lean=12):
    """Draws on a rock whose face leans back"""
    for (ax, az), (bx, bz) in lines:
        back = math.tan(math.radians(lean))
        cable((x + ax * size, y + az * size * back, z + az * size), (x + bx * size, y + bz * size * back, z + bz * size), "#f3e3c2", 0.034)


def sarmishsoy():
    """Navoiy region: the gorge Sarmishsoy with its thousands of drawings on the rocks"""
    pick = random.Random(8)
    river([(3.1 - i * 0.42, 4.3 - i * 0.36 + 0.22 * math.sin(i * 1.3)) for i in range(8)] + [(0.0 - i * 1.0, 1.55 - i * 0.05 + 0.2 * math.sin(i)) for i in range(1, 8)], 0.62, "#cdbb84")
    for i in range(12):  # the walls of the gorge
        x = -3.4 + (i % 6) * 1.22 + pick.uniform(-0.2, 0.2)
        y = 3.35 if i < 6 else 2.55
        if i >= 6 and x > 0.4:
            continue  # room for the stream
        ball(pick.uniform(0.8, 1.1), x, y, 0.5, "slate" if i % 3 else "#a09383", (1.3, 0.95, pick.uniform(1.0, 1.6)), 0.3, i % 6, 3)
    lean = math.tan(math.radians(12))
    for x, y, w, h, turn, drawings in (
        (-2.35, -0.1, 2.3, 2.3, 8, ((GOAT, -0.98, 1.12, 1.15), (SUN_SIGN, 0.28, 1.2, 0.95), (GOAT, -0.5, 0.15, 1.05))),
        (0.55, -0.35, 2.75, 2.55, -5, ((HUNTER, -1.15, 1.2, 1.1), (GOAT, -0.2, 1.22, 1.3), (GOAT, -1.1, 0.15, 1.0), (GOAT, 0.2, 0.1, 1.05))),
        (2.85, -1.45, 1.5, 1.7, -14, ((GOAT, -0.62, 0.55, 1.2),)),
    ):
        with at(x, y, 0, turn):
            box(w, 0.6, h, 0, 0.42, -0.1, "slate", soft=0.13, tilt=(-12, 0))
            for lines, px, pz, size in drawings:
                scratch(lines, px, 0.075 + pz * lean, pz, size)
    for i, (x, y, size) in enumerate(((-3.55, -1.3, 0.42), (-1.0, -1.35, 0.36), (1.75, -2.3, 0.42), (-2.6, -2.4, 0.3), (3.6, -2.5, 0.34), (0.2, -2.7, 0.26))):
        rock(x, y, size, "slate", i)
    for i in range(4):
        bush(-3.0 + i * 1.7, -1.9 - 0.4 * (i % 2), 0.9, "#93995a", i)


def zargaron():
    """Bukhara: Toqi Zargaron, the market of the jewellers under its domes"""
    plaza(7.4, 6.4, 0, -0.3)
    with at(0, 0.8, 0.1):
        box(4.5, 3.6, 1.25, 0, 0, 0, "brick", soft=0.05)
        box(4.6, 3.7, 0.09, 0, 0, 1.22, "brick_dark", soft=0.02)
        cyl(1.42, 0.62, z=1.28, m=mat("bricks_pale", 1.2), n=16, soft=0.03)
        for i in range(16):
            a = math.radians(i * 22.5 + 11.25)
            box(0.18, 0.2, 0.7, math.cos(a) * 1.42, math.sin(a) * 1.42, 1.26, "brick", i * 22.5 + 11.25, 0.03)
        turned([(r * 1.0, h * 0.94) for r, h in DOME], 0, 0, 1.88, "brick", 96, 16, 0.13, 1.3)
        ball(0.1, 0, 0, 3.75, "turquoise", detail=2)
        for k in range(12):  # the small domes over the shops
            a = math.radians(k * 30 + 15)
            x, y = 1.92 * math.cos(a) * 1.02, 1.5 * math.sin(a)
            turned(LOW_DOME, x, y, 1.28, "mudbrick" if k % 2 else "brick", 32, size=0.42)
        for x, turn, y in ((0, 0, -2.3), (-2.72, -90, 0), (2.72, 90, 0)):
            with at(x, y, 0, turn):
                portal(1.75, 1.85, 0.85, "brick", "bricks", None, "bricks_pale", 0.62, 0.78, 0.9, turn != 0)
        for k in (-1, 1):
            wall(arch(0.62, 0.86), 0.05, k * 1.6, -1.83, 0, lamp("wood_dark", 2.0), soft=0)
    stall(-2.6, -2.35, 10, "stripes", "pots", 1)
    stall(2.7, -2.3, -10, "stripes_gold", "pots", 4)
    for i, (x, m) in enumerate(((-1.15, "ikat"), (1.2, "suzani"))):  # carpets
        box(0.95, 0.62, 0.05, x, -2.75, 0.1, mat(m, 0.9), 6 - i * 12, 0.01)
        jug(x - 0.2, -2.7, 0.42, "girih_light", 0.14)
        plate(x + 0.25, -2.72, 0.14, 0.2, "girih", 4)
    camel(3.55, -0.7, 100, 0.95, "suzani")


def toshhovli():
    """Khorezm: the court of the palace Tosh-hovli in Khiva"""
    mud = mat("mud", 2.0)
    box(7.2, 6.0, 0.1, 0, -0.3, 0, mat("paving", 2.2), soft=0.03)
    for x in (-3.6, 3.6):
        box(0.4, 5.6, 2.3, x, -0.1, 0, mud, soft=0.06)
        for k in range(5):
            cyl(0.3, 2.75 if k in (0, 4) else 2.45, x, -2.8 + k * 1.35, 0, mud, top=0.2, n=20)
    box(7.4, 0.45, 3.3, 0, 2.75, 0, mud, soft=0.06)
    battlements(7.2, 0, 2.75, 3.28, mud, 0.44, 0.4, 0.28)
    for x in (-3.6, 3.6):
        cyl(0.42, 3.9, x, 2.7, 0, mud, top=0.28, n=24)
        dome(0.27, x, 2.7, 3.9, "turquoise_light")
    # Five high halls, each with one carved column. Their walls are all in blue tiles
    for i in range(5):
        x = -2.68 + i * 1.34
        high = 2.9 if i % 2 == 0 else 2.45
        box(1.24, 0.08, high, x, 2.42, 0.1, mat("vines" if i % 2 else "girih", 0.95), soft=0)
        wall(arch(0.42, 0.95), 0.05, x, 2.34, 0.3, lamp("wood_dark", 2.0), soft=0)
        for k in (-1, 1):
            box(0.12, 0.8, high, x + k * 0.67, 2.05, 0.1, mat("vines" if i % 2 else "girih", 0.95), soft=0.01)
        box(1.42, 0.86, 0.13, x, 2.06, high + 0.08, "mudbrick", soft=0.03)
        box(1.42, 0.09, 0.2, x, 1.62, high + 0.03, "wood", soft=0.02)
        box(1.34, 1.1, 0.2, x, 1.8, 0.08, "stone", soft=0.02)
        turned([(0.17, 0), (0.2, 0.08), (0.12, 0.2)], x, 1.6, 0.26, "white", 20)
        turned([(0.05, 0), (0.12, 0.16), (0.1, 0.34), (0.07, 0.6), (0.05, 1.9)], x, 1.6, 0.42, "wood_dark", 20, size=(high - 0.36) / 1.9)
    with at(1.4, -1.35, 0.1):  # a round place for the yurt of the khan
        cyl(1.12, 0.22, m=mat("bricks_pale", 0.9), n=40)
        with at(0, 0, 0.2):
            yurt(0, 0, 0.92, -8)
    with at(-1.7, -1.4, 0.1):  # the well
        cyl(0.42, 0.38, m=mat("bricks_pale", 0.8), n=24)
        cyl(0.32, 0.02, z=0.37, m="dark", n=24, soft=0)
        for k in (-1, 1):
            cyl(0.035, 0.95, k * 0.42, 0, 0, "wood_dark", n=8, soft=0)
        cable((-0.45, 0, 0.95), (0.45, 0, 0.95), "wood", 0.035)
    tapchan(-2.5, -2.4, 0.1, 6)
    jug(-0.6, -2.5, 0.55, "girih", 0.1)


def chilpiq():
    """Karakalpakstan: Chilpiq, a round tower without a roof on a hill beside the Amu Darya"""
    lake(bay(7.8, 2.6, -0.5, 3.75, 11), "#dcc08a", 0.3)
    turned([(3.55, 0), (3.2, 0.3), (2.7, 0.85), (2.3, 1.45), (2.05, 1.95), (1.9, 2.05), (0.05, 2.08)], 0, 0.4, 0, "#cfa368", 64, 11, 0.05)
    pick = random.Random(3)
    for i in range(16):
        a = i * 0.79 + 0.3
        r = pick.uniform(2.2, 3.3)
        rock(math.cos(a) * r, 0.4 + math.sin(a) * r, pick.uniform(0.18, 0.4), "#b98d57", i)
    with at(0, 0.4, 2.0):
        mud = mat("mud", 2.0)
        ring(1.62, 0.42, 1.25, 0, 0, 0, mud, 64)
        ring(1.62, 0.5, 0.12, 0, 0, 0.55, "#b98d57", 64)
        for i in range(20):  # the wind and the rain have eaten its edge
            a = i * math.pi / 10
            box(0.36, 0.4, 0.14 + 0.16 * ((i * 7) % 3), math.cos(a) * 1.62, math.sin(a) * 1.62, 1.18, mud, i * 18 + 90, 0.07)
        wall(arch(0.5, 0.72), 0.12, 0, -1.88, 0, "dark", soft=0)
    path = []
    for i in range(26):  # the steps
        t = i / 25
        a = -math.pi / 2 - 0.95 * (1 - t) + 0.12 * math.sin(t * 9)
        r = 3.75 - 1.75 * t
        path.append((math.cos(a) * r, 0.4 + math.sin(a) * r, 0.1 + 1.95 * (t ** 1.15)))
    for i, (x, y, z) in enumerate(path):
        box(0.5, 0.22, 0.14, x, y, max(0, z - 0.05), "#ecd2a0", 28 * (1 - i / 25), 0.03)
    camel(2.4, -3.1, 176, 1.05, "ikat")
    camel(3.55, -2.75, 170, 0.98, "suzani")
    yurt(-3.0, -2.9, 0.85, 12)


def magic_city():
    """Tashkent: Magic City, a park with a castle beside a lake"""
    plaza(7.4, 6.6, 0, -0.2)
    slab(bay(6.2, 2.7, 0, -1.75, 2), 0.03, 0.1, "white")
    slab(bay(5.8, 2.35, 0, -1.75, 2), 0.045, 0.1, water_material())
    with at(-0.5, 1.5, 0.1):
        box(3.3, 1.5, 1.35, 0, 0.2, 0, "white", soft=0.04)
        battlements(3.2, 0, -0.5, 1.34, "white", 0.32, 0.14, 0.2)
        box(1.7, 1.1, 2.4, 0.15, 0.55, 0, "plaster", soft=0.04)
        wall(arch(0.62, 0.95), 0.08, 0, -0.62, 0, lamp("wood_dark", 3.0), soft=0.01)
        spire = lambda r, h: turned([(r * 1.22, 0), (r * 0.86, h * 0.3), (r * 0.42, h * 0.68), (0.012, h)], m="cobalt", n=32)
        for x, y, r, h, top in ((-1.65, -0.45, 0.33, 1.95, 0.95), (1.65, -0.45, 0.33, 1.95, 0.95), (-1.0, 0.55, 0.3, 2.9, 1.05), (1.15, 0.6, 0.34, 3.35, 1.2), (0.2, 0.5, 0.42, 4.1, 1.5), (-0.45, -0.55, 0.18, 1.75, 0.65), (0.45, -0.55, 0.18, 1.75, 0.65)):
            cyl(r, h, x, y, 0, "white", n=28)
            cyl(r * 1.16, 0.14, x, y, h - 0.1, "sand", n=28)
            box(r * 0.42, 0.05, r * 0.95, x, y - r * 0.99, h * 0.72, lamp("glass", 6.0), soft=0.01)
            with at(x, y, h):
                spire(r, top)
                cyl(0.014, 0.34, 0, 0, top - 0.04, "gold", n=6, soft=0)
                wall([(0, 0), (0.26, 0.08), (0, 0.17)], 0.015, 0.01, 0, top + 0.12, "red" if x < 0.3 else "yellow", soft=0)
    # The big wheel
    with at(2.75, 0.75, 0.1, -16):
        for y in (-0.22, 0.22):
            for i in range(20):
                a0, a1 = i * math.pi / 10, (i + 1) * math.pi / 10
                cable((math.cos(a0) * 1.12, y, 1.55 + math.sin(a0) * 1.12), (math.cos(a1) * 1.12, y, 1.55 + math.sin(a1) * 1.12), "white", 0.034)
            for i in range(10):
                a = i * math.pi / 5
                cable((0, y, 1.55), (math.cos(a) * 1.12, y, 1.55 + math.sin(a) * 1.12), "steel", 0.018)
            for k in (-1, 1):
                cable((k * 0.62, y, 0), (0, y, 1.55), "red", 0.045)
        colors = ("red", "yellow", "turquoise", "apricot", "cobalt")
        for i in range(10):
            a = i * math.pi / 5
            box(0.24, 0.32, 0.25, math.cos(a) * 1.12, 0, 1.36 + math.sin(a) * 1.12, colors[i % 5], soft=0.05)
    boat(-1.5, -1.6, 10, "yellow", "red")
    boat(1.3, -2.0, -14, "white", "turquoise")
    flag_line((-3.4, -0.2, 1.5), (-1.6, 0.6, 1.9), 9)
    for x in (-3.4,):
        cyl(0.035, 1.5, x, -0.2, 0.1, "white", n=8, soft=0)
    for k in (-1, 1):
        flowers(k * 3.1, -3.0, 1.0, 0.7, ("red", "yellow", "white"), 16, k + 9)


# ─── The journey ───

GRASS, STEPPE, SAND, MEADOW, DRY = "#93b765", "#c6c078", "#e3c995", "#84ae5f", "#b9ba72"
CITY = ("poplar", "round", "dark", "light", "round", "bush", "bush")
GARDEN = ("round", "apricot", "blossom", "light", "poplar", "bush", "bush")
DESERT = ("scrub", "scrub", "rock", "scrub")


class Place:
    """`first`, `second`, `third` and `fourth` are the units. Each has a landmark: its name, what is built, where it stands
    (v along the unit and x beside the middle), how far it is turned and its size.

    `canal` is how wide the water is over which the road enters the region. The countries beyond Uzbekistan have their own
    houses, gardens and animals: `home`, `green` and `herd` get a number and build one. `ground` may be one colour, or one
    for each unit"""

    def __init__(self, key, name, ground, first, second, third, fourth=None, plants=CITY, town=True, canal=1.1, home=None, green=None, herd=None, mound="#93b765"):
        self.key, self.name, self.first, self.second, self.third, self.fourth = key, name, first, second, third, fourth
        self.sights = [s for s in (first, second, third, fourth) if s]
        self.grounds = [ground] * len(self.sights) if isinstance(ground, str) else list(ground)
        self.ground = self.grounds[0]
        self.plants, self.town, self.canal, self.home, self.green, self.herd, self.mound = plants, town, canal, home, green, herd, mound


def sight(name, build, v=0.5, x=2.3, turn=20, size=0.86, room=(7, 6.6), extra=()):
    return dict(name=name, build=build, v=v, x=x, turn=turn, size=size, room=room, extra=extra)


def upper(name, build, v=0.335, x=2.75, turn=10, size=0.8, room=(6.4, 8.2)):
    """The landmark of a third unit stands at the top, where the road leaves room on the left"""
    return sight(name, build, v, x, turn, size, room)


def lower(name, build, v=0.668, x=-2.75, turn=-10, size=0.8, room=(6.4, 8.2)):
    """The landmark of a fourth unit stands at the bottom, where the road leaves room on the right"""
    return sight(name, build, v, x, turn, size, room)


JOURNEY = [
    Place("toshkent", "Toshkent", GRASS, sight("Hazrati Imom majmuasi", hazrati_imom), sight("Chorsu bozori", chorsu, size=0.84),
          upper("Minor masjidi", minor, size=0.78),
          lower("Navoiy teatri", fourth.navoiy_teatri)),
    Place("toshkent-viloyati", "Toshkent viloyati", MEADOW,
          sight("Chorvoq suv ombori", chorvoq, 0.5, 2.0, 8, 0.9, (8, 9)), sight("Chimyon tog'lari", chimyon, 0.52, 2.2, 10, 0.95, (8, 9)),
          upper("Parkent: Quyosh pechi", quyosh_pechi, 0.345, turn=6),
          lower("Amirsoy tog' kurorti", fourth.amirsoy, x=-3.2, turn=-4, size=0.73), ("juniper", "round", "light", "bush", "rock"), town=False),
    Place("namangan", "Namangan", GRASS, sight("Mulla Qirg'iz madrasasi", mulla_qirgiz), sight("Gullar festivali", gullar, turn=12),
          upper("Axsikent qadimgi shahri", axsikent),
          lower("Qamchiq tunneli", fourth.qamchiq, x=-3.1, turn=-4, size=0.74), GARDEN),
    Place("andijon", "Andijon", GRASS, sight("Jome majmuasi", jome, size=0.82), sight("Bog'ishamol: Bobur bog'i", bobur, turn=10, size=0.9),
          upper("Asaka: avtomobil zavodi", asaka, size=0.78),
          lower("Marhamat: Mingtepa", fourth.mingtepa), GARDEN),
    Place("fargona", "Farg'ona", GRASS, sight("Qo'qon: Xudoyorxon saroyi", qoqon, size=0.84), sight("Rishton kulolchiligi", rishton, size=0.94),
          upper("Marg'ilon: ipak va atlas", margilon, size=0.84),
          lower("Shohimardon: Ko'lqubbon", fourth.shohimardon, x=-3.2, turn=-4, size=0.73), GARDEN),
    Place("sirdaryo", "Sirdaryo", DRY, sight("Mirzacho'l paxtazorlari", paxtazor, turn=10, size=0.9), sight("Sirdaryo daryosi", sirdaryo, 0.4, 2.2, 6, 0.95, (6, 5.6)),
          upper("Yog'ochli sardoba", sardoba, 0.32, turn=8),
          lower("Shirin: issiqlik elektr stansiyasi", fourth.shirin), ("poplar", "round", "bush", "light"), canal=0),
    Place("jizzax", "Jizzax", MEADOW, sight("Zomin milliy bog'i", zomin, 0.5, 2.0, 6, 0.95, (8, 8)),
          sight("Zomin: osma ko'prik", osma_koprik, 0.5, 2.2, 0, 0.95, (7.6, 12.4)), upper("Aydarko'l va o'tovlar", aydarkol, 0.315, 2.75, 0, 0.8, (6.6, 8.8)),
          lower("Temur darvozasi", fourth.temur_darvozasi, x=-3.05, turn=0, size=0.78),
          ("juniper", "juniper", "round", "rock", "bush"), town=False),
    Place("samarqand", "Samarqand", GRASS, sight("Registon maydoni", registan, 0.52, 1.55, 12, 0.8, (7.4, 7)), sight("Go'ri Amir maqbarasi", gur_emir, size=1.0),
          upper("Ulug'bek rasadxonasi", ulugbek, size=0.84),
          lower("Shohi Zinda", fourth.shohi_zinda)),
    Place("qashqadaryo", "Qashqadaryo", GRASS, sight("Shahrisabz: Oqsaroy", oqsaroy, size=0.92), sight("Shahrisabz: Ko'k gumbaz", kok_gumbaz, size=0.88),
          upper("Qarshi: qadimiy ko'prik", qarshi, 0.31, 2.9, 0, 0.84, (6.8, 8)),
          lower("Maydanak rasadxonasi", fourth.maydanak, x=-3.2, size=0.74), GARDEN),
    Place("surxondaryo", "Surxondaryo", DRY, sight("Termiz: Hakim at-Termiziy", hakim_termiziy, turn=14, size=0.9), sight("Termiz: Fayoztepa", fayoztepa, turn=12, size=0.9),
          upper("Jarqo'rg'on minorasi", jarqorgon, 0.35, turn=6, size=0.86),
          lower("Sangardak sharsharasi", fourth.sangardak, x=-3.25, turn=-4, size=0.73), ("round", "juniper", "bush", "rock", "light")),
    Place("navoiy", "Navoiy", STEPPE, sight("Raboti Malik karvonsaroyi", raboti_malik, turn=14, size=0.92), sight("Nurota: Chashma", nurota, turn=12, size=0.9),
          upper("Sarmishsoy qoyalari", sarmishsoy, 0.32, 2.8, 0, 0.86),
          lower("Muruntov oltin koni", fourth.muruntov, x=-3.05, turn=-4, size=0.77), ("bush", "scrub", "round", "rock", "poplar")),
    Place("buxoro", "Buxoro", STEPPE, sight("Minorai Kalon", kalon, 0.53, size=0.82), sight("Chor Minor", chor_minor, size=1.05, room=(6.4, 6.4)),
          upper("Toqi Zargaron", zargaron, size=0.82),
          lower("Ark qal'asi", fourth.ark, x=-3.0, size=0.77), ("dark", "round", "bush", "poplar", "scrub")),
    Place("xorazm", "Xorazm", SAND, sight("Xiva: Kalta Minor", kalta_minor, x=1.95, size=0.86), sight("Xiva: Ichan qal'a", ichan_qala, 0.52, turn=12, size=0.86, room=(8, 7)),
          upper("Xiva: Toshhovli saroyi", toshhovli, 0.345, turn=6, size=0.78),
          lower("Xiva: Pahlavon Mahmud maqbarasi", fourth.pahlavon), ("round", "bush", "scrub", "poplar")),
    Place("qoraqalpogiston", "Qoraqalpog'iston", SAND, sight("Mo'ynoq: kemalar", moynoq, turn=6, size=0.96), sight("Ayozqal'a", ayozqala, turn=8, size=0.92, room=(7.4, 8)),
          upper("Chilpiq qal'asi", chilpiq, 0.335, 2.8, 0, 0.84),
          lower("Nukus: Savitskiy muzeyi", fourth.savitskiy, x=-2.9, size=0.78), DESERT, town=False, canal=0),
    Place("yangi-toshkent", "Bugungi Toshkent", GRASS, sight("Toshkent teleminorasi", teleminora, 0.56, 2.2, 0, 1.0, (6, 6)), sight("Toshkent City", tashkent_city, turn=16, size=0.9),
          upper("Magic City", magic_city, 0.345, turn=6, size=0.82),
          lower("Toshkent aeroporti", fourth.aeroport, turn=-6)),
]

COAST = ("palm", "palm", "scrub", "rock", "scrub")
SOUTH = ("cypress", "olive", "round", "bush", "dark", "bush")
NORTH = ("round", "dark", "light", "bush", "round", "bush")
#: What comes after Uzbekistan: the old Silk Road to the west, and then countries where people speak English
ABROAD = [
    Place("amirliklar", "Arab Amirliklari", SAND, sight("Dubay: Burj Xalifa", abroad.burj, 0.52, turn=14, size=0.84), sight("Dubay: shamol minoralari", abroad.fahidi, turn=12, size=0.86),
          upper("Abu-Dabi: Shayx Zoyid masjidi", abroad.zoyid, size=0.78), None, COAST, canal=0, home=abroad.home_dubai, green=abroad.oasis),
    Place("misr", "Misr", SAND, sight("Giza ehromlari va Sfinks", abroad.giza, turn=10, size=0.9), sight("Luksor: Karnak ibodatxonasi", abroad.karnak, turn=12, size=0.88),
          upper("Nil daryosi", abroad.nil, turn=4), None, COAST, canal=1.1, home=abroad.home_misr, green=abroad.oasis),
    Place("turkiya", "Turkiya", (DRY, DRY, "#cdbd85"), sight("Istanbul: Ko'k masjid", abroad.kok_masjid, 0.52, turn=14, size=0.84), sight("Istanbul: Galata minorasi", abroad.galata, 0.52, turn=12, size=0.88),
          upper("Kappadokiya: havo sharlari", abroad.kappadokiya, turn=4), None, SOUTH, canal=2.0, home=abroad.home_turkiya, green=abroad.tulips),
    Place("italiya", "Italiya", "#9fbb68", sight("Rim: Kolizey", abroad.kolizey, turn=10, size=0.88), sight("Piza minorasi", abroad.piza, turn=8, size=0.9),
          upper("Venetsiya: Rialto ko'prigi", abroad.venetsiya, turn=4, size=0.78), None, SOUTH, home=abroad.home_italiya, green=abroad.vineyard),
    Place("fransiya", "Fransiya", MEADOW, sight("Parij: Eyfel minorasi", abroad.eyfel, 0.54, turn=16, size=0.92), sight("Parij: Zafar arki", abroad.zafar, turn=14, size=0.9),
          upper("Mon-Sen-Mishel", abroad.mon, turn=4, size=0.78), None, NORTH, home=abroad.home_fransiya, green=abroad.sunflowers),
    Place("angliya", "Angliya", "#7fae5c", sight("London: Big Ben", abroad.big_ben, 0.52, turn=10, size=0.86), sight("London: Tauer ko'prigi", abroad.tauer, turn=6, size=0.88),
          upper("Stounhenj", abroad.stounhenj, turn=0, size=0.82), None, NORTH, canal=2.0, home=abroad.home_angliya, green=abroad.pond),
    Place("shotlandiya", "Shotlandiya", "#8fa765", sight("Edinburg qal'asi", abroad.edinburg, turn=8, size=0.9), sight("Lox-Ness ko'li", abroad.lox_ness, turn=4, size=0.92, room=(7.4, 7.6)),
          upper("Glenfinnan ko'prigi", abroad.glenfinnan, turn=0, size=0.8), None, ("pine", "pine", "round", "rock", "bush"), town=False, home=abroad.home_shotlandiya, mound="#8fa765"),
    Place("aqsh-sharqi", "AQSh sharqi", GRASS, sight("Nyu-York: Ozodlik haykali", abroad.ozodlik, 0.52, turn=8, size=0.92), sight("Nyu-York: Empayr-Steyt-Bilding", abroad.empayr, 0.54, turn=12, size=0.86),
          upper("Vashington: Kapitoliy", abroad.kapitoliy, size=0.78), None, ("maple", "round", "maple", "dark", "bush", "bush"), canal=2.2, home=abroad.home_nyu_york, green=abroad.court),
    Place("aqsh-garbi", "AQSh g'arbi", ("#d8a470", "#a8ad63", "#b9b56c"), sight("Katta kanyon", abroad.kanyon, turn=4, size=0.9, room=(7.4, 7.4)), sight("Sekvoya milliy bog'i", abroad.sekvoya, turn=6, size=0.9, room=(7.2, 7.4)),
          upper("San-Fransisko: Oltin Darvoza", abroad.oltin_darvoza, turn=0, size=0.78), None, ("scrub", "scrub", "rock", "pine", "bush"), town=False, canal=0, home=abroad.home_ranch, herd=abroad.horses, mound="#b9a765"),
    Place("avstraliya", "Avstraliya", ("#d99a62", "#e6cf9c", "#9dbb68"), sight("Uluru qoyasi", abroad.uluru_, turn=4, size=0.9), sight("Katta to'siq rifi", abroad.rif, turn=4, size=0.9, room=(7.4, 7)),
          upper("Sidney opera teatri", abroad.sidney, turn=4, size=0.76), None, ("gum", "scrub", "scrub", "gum", "rock"), town=False, canal=2.2, home=abroad.home_avstraliya, herd=abroad.kangaroos, mound="#cbb06c"),
]


#: Where railways, streams and bays of a landmark leave the room that it has for itself, seen from its middle: x, y, width, depth.
#: No plant stands there
WAYS = {
    fourth.temur_darvozasi: [(1.3, 4.3, 6.4, 3.4)],
    abroad.galata: [(-3.5, 0, 1.7, 7.4), (1.0, 3.6, 9.5, 2.2)],
    abroad.kanyon: [(-2.4, -3.6, 5.4, 1.5)],
    abroad.ozodlik: [(-0.9, -3.4, 2.6, 1.3)],  # the bay around the island
}


def ways_of(sight_, side):
    x, y = spot(sight_["v"], -side * sight_["x"])
    return [(x + dx, y + dy, w, d) for dx, dy, w, d in WAYS.get(sight_["build"], ())]


def line_of(side, first=0.0, last=1.0, count=60):
    return [(road(first + (last - first) * i / count, side), -LENGTH * (first + (last - first) * i / count)) for i in range(count + 1)]


def river_at(x, v):
    """The middle of a river that crosses a unit at v. The one at the lower end is that at the top of the next unit"""
    return -LENGTH * v + 0.3 * math.sin((x + 14) / 1.4 * 0.9 + v % 1 * 9)


def rivers_of(place, which):
    """The rivers in a unit and at its ends: where they are, and how wide. `which` counts the units of a region from 0"""
    home = JOURNEY if place in JOURNEY else ABROAD
    index = home.index(place)
    before = place.canal if index else 0
    after = home[index + 1].canal if index + 1 < len(home) else 0
    if home is JOURNEY:
        top, bottom = (before, 0, after, after)[which], (0, after, after, after)[which]
    else:
        top, bottom = (before, 0, 0)[which], (0, 0, after)[which]
    inside = [(0.6, 2.6)] if place.sights[which]["build"] is sirdaryo else []
    return [(v, width) for v, width in ((0, top), (1, bottom)) if width] + inside


def crossing(side, v, width, bank="sand", long=1.4):
    """Water across the whole picture, and the bridge of the road over it"""
    river([(-14 + i * 1.4, river_at(-14 + i * 1.4, v)) for i in range(21)], width, bank)
    half_ = (width / 2 + long) / LENGTH
    bridge(line_of(side, v - half_, v + half_, 16))


def garden(x, y, turn=0.0, seed=0):
    """An orchard in rows"""
    with at(x, y, 0, turn):
        slab(rect(3.2, 2.5, 0, -1.25), 0.04, 0, "#86a659")
        for i in range(3):
            for j in range(2):
                tree(-1.05 + i * 1.05, -0.6 + j * 1.2, 0.68, "blossom" if seed % 2 else "apricot", seed + i + j)


def shore(place, x, up, width, seed, low=False):
    """What stands at a river, where a house would get wet: reeds, plants, and in the towns of Uzbekistan a place to drink tea.
    `up` is 1 if the river is above it and -1 if it is below. `low` leaves only what hides nothing behind it"""
    pick = random.Random(seed)
    v, edge = (0, width / 2 + 0.35) if up > 0 else (1, width / 2 + 0.35)
    kinds = [kind for kind in place.plants if kind not in ("bush", "scrub", "rock", "palm")]
    green = ["#a7a564", "#93995a"] if place.ground in (SAND, STEPPE) else ["leaf", "leaf_light"]

    def spot_(dx, far):
        return x + dx, river_at(x + dx, v) - up * (edge + far)

    if width:
        for i in range(16):
            rx, ry = spot_(-1.5 + (i // 8) * 2.1 + pick.uniform(-0.3, 0.3), pick.uniform(-0.42, -0.12))
            cyl(0.022, pick.uniform(0.35, 0.65), rx, ry, 0, "leaf_dark", top=0.012, n=5, soft=0, tilt=(pick.uniform(-9, 9), pick.uniform(-9, 9)))
    for i, (dx, far) in enumerate(((-1.3, 0.6), (0.2, 0.45), (1.2, 0.7))):
        bush(*spot_(dx, far), pick.uniform(0.7, 1.0), green[i % 2], seed + i)
    if low:
        return
    if kinds:
        tree(*spot_(1.1, 1.7), 0.8, pick.choice(kinds), seed)
        tree(*spot_(-1.35, 1.75), 0.66, pick.choice(kinds), seed + 1)
    if place in JOURNEY and place.town:
        tapchan(*spot_(-0.1, 1.5), 0, 90 if seed % 2 else 0)


def hovuz(x, y, turn=0.0, seed=0):
    with at(x, y, 0, turn):
        pool(1.9, 1.3)
        tree(-1.45, 0.7, 0.62, "plane", seed)
        tapchan(1.75, 0.2, 0, 90)


def edge_of(place):
    return {SAND: "#d3b27a", STEPPE: "#d9bd86", "#d8a470": "#e6c394", "#d99a62": "#e6c394"}.get(place.ground, "#dcc593")


def lay_road(place, side, last=1.0):
    """The road with the round places for the five lessons"""
    edge = edge_of(place)
    line = line_of(side, 0, last)
    ribbon(line, 2.1, 0.0, edge, 0.03)
    ribbon(line, 1.72, 0.02, mat("paving", 2.0), 0.03)
    for v in STOPS:
        x, y = road(v, side), -LENGTH * v
        cyl(1.14, 0.1, x, y, 0, edge, n=48)
        cyl(1.0, 0.05, x, y, 0.1, mat("paving", 1.6), n=48)


def street(place, unit, v):
    """A street of the mahalla, which crosses the road"""
    cross = [(-7 + i * 0.5, -LENGTH * v + 0.35 * math.sin(i * 0.24 + unit)) for i in range(29)]
    ribbon(cross, 1.25, 0.0, edge_of(place), 0.022)
    ribbon(cross, 0.98, 0.006, mat("paving", 1.6), 0.022)


def wall_color(place):
    return "sand" if place.ground in (SAND, STEPPE) else None


def half(place, sight_, side, unit, first=0.0, last=1.0, is_full=False):
    """One of the first two units: the road, the places for its five lessons, the landmark, and what lies around it.
    `first` and `last` leave only what stands between them, see `between`. With `is_full` something else stands already where
    its last house would be"""
    pick = random.Random(unit)
    waters = rivers_of(place, place.sights.index(sight_))
    wide = dict(waters)
    whole = first <= 0 and last >= 1
    taken = []
    x, y = spot(sight_["v"], -side * sight_["x"])
    taken.append((x, y, *sight_["room"]))
    if whole:
        lay_road(place, side)
        # A path from the road to the landmark
        ry = y - sight_["room"][1] * 0.3
        rv = -ry / LENGTH
        if place.town and sight_["build"] is not abroad.big_ben:  # its street leads there
            ribbon([(road(rv, side), ry), (x + side * 0.8, ry + 0.3)], 0.9, 0.0, mat("paving", 1.6), 0.035)
        with at(x, y, 0, side * sight_["turn"], sight_["size"]):
            sight_["build"]()

    if place.town:
        if whole:
            street(place, unit, 0.262)
        taken.append((0, -LENGTH * 0.262, 40, 0.9))

    if place.canal and sight_ is place.first and place not in (JOURNEY[0], ABROAD[0]) and first <= 0:
        crossing(side, 0.0, place.canal)
    if sight_["build"] is sirdaryo:
        if whole:
            crossing(side, 0.6, 2.6)
            boat(3.9, -LENGTH * 0.6 + 0.35, 12, "white", "red")
            boat(0.2, -LENGTH * 0.6 - 0.3, -16, "yellow", "cobalt")
        taken.append((0, -LENGTH * 0.6, 40, 4.0))

    def put(v, x, w, d, turn, build):
        px, py = spot(v, x)
        taken.append((px, py, w, d))
        # A river may run there. It came later than the houses
        end = 0 if v < 0.1 else 1 if v > 0.93 else None
        if end is not None and (end in wide or end and is_full):
            if first <= v <= last:
                shore(place, px, -1 if end else 1, wide.get(end, 0), unit * 5 + end, is_full and end == 1)
        elif first <= v <= last:
            with at(px, py, 0, turn):
                build()

    if place.town:
        colors = [wall_color(place) or pick.choice(("plaster", "white", "sand")) for _ in range(4)]
        for k, (hv, hx, turn) in enumerate(((0.15, -side * 3.6, 10), (0.9, -side * 4.0, 20), (0.955, side * 4.2, -20), (0.05, side * 4.7, -16))):
            put(hv, hx, 3.7, 3.4, side * turn, lambda: home_of(place, colors[k], unit * 5 + k))
        put(0.76, -side * 1.6, 3.6, 2.8, side * 10, lambda: green_of(place, unit, unit % 3))
        put(0.79, -side * 5.0, 2.6, 2.6, 0, lambda: None if side > 0 else tree(0, 0, 0.75, "palm" if "palm" in place.plants else "plane", unit))
    elif place.ground == SAND:
        put(0.86, -side * 3.6, 3, 3, 0, lambda: yurt(0, 0, 0.9, 8))
        put(0.13, -side * 3.4, 3, 3, 0, lambda: [rock(i * 0.6 - 0.6, 0.3 * (i % 2), 0.4, "sand", i) for i in range(3)])
        put(0.79, side * 0.2, 2.4, 2.4, 0, lambda: yurt(0, 0, 0.8, -12))
        for i in range(9):  # dunes
            dv, dx = 0.05 + i * 0.11, pick.uniform(3.6, 5.6) * (1 if i % 2 else -1)
            if abs(dx - road(dv, side)) > 2.4:
                shape = (pick.uniform(1.5, 2.4), 0.8, 0.55)
                if first <= dv <= last:
                    ball(1, dx, -LENGTH * dv, -0.3, "#ead3a2", shape, 0.1, i)
    else:
        put(0.87, -side * 3.6, 3, 3, 0, lambda: herd_of(place, unit))
        put(0.13, -side * 3.8, 3.4, 3.4, side * 14, lambda: home_of(place, "plaster", unit))
        if place.home:
            put(0.955, side * 4.2, 3.4, 3.4, -side * 14, lambda: home_of(place, "plaster", unit + 1))
            put(0.05, side * 4.6, 3.2, 3.0, 0, lambda: hill(0, 0, 3.6, 2.6, 0.8, place.mound, unit))
    if place.town:
        for v in (0.09, 0.26, 0.43, 0.6, 0.77, 0.94):
            x, y = road(v, side) + side * 1.3, -LENGTH * v
            if first <= v <= last and is_dry(x, y, waters, 0.2):
                street_lamp(x, y)
    scatter(side, taken, place.plants, 40 if place.town else 56, unit, first=first, last=last, waters=waters, blocked=ways_of(sight_, side))


#: So much of a third and of a fourth unit looks like its neighbours, at the top and at the bottom
SEAM = (0.12, 0.93)


def between(place, unit):
    """What the third and the fourth unit of a region have in common: the road, and what stands at their ends. In Uzbekistan
    the pictures before and after the third units had been drawn already as neighbours, so at the top stands what stands at
    the top of the next region, and at the bottom what stands at the end of the second unit. This way every fourth unit fits
    between them too. Gives back from where to where there is room for plants"""
    index = JOURNEY.index(place) if place in JOURNEY else -1
    if place not in JOURNEY or place is JOURNEY[-1]:
        # The two journeys end in the last place
        lay_road(place, BOTH, STOPS[-1] if unit in ENDS else 1.0)
        return 0.02, 0.98
    lay_road(place, BOTH)
    after = JOURNEY[index + 1]
    half(after, after.first, RIGHT, 2 * index + 3, last=SEAM[0])
    half(place, place.second, LEFT, 2 * index + 2, first=SEAM[1], is_full=unit < FOURTH)
    return SEAM


def third_unit(place, unit):
    """The third unit of a region"""
    pick = random.Random(unit)
    index = unit - THIRD if unit < FOURTH else unit
    from_, to = between(place, unit)

    sight_ = place.third
    x, y = spot(sight_["v"], -sight_["x"])
    taken = [(x, y, *sight_["room"])]
    if place.town and sight_["build"] is not qarshi:  # the bridge has its own way to the road
        ry = y - 2.95
        ribbon([(road(-ry / LENGTH, BOTH), ry), (x + 0.8, ry + 0.3)], 0.9, 0.0, mat("paving", 1.6), 0.035)
    with at(x, y, 0, sight_["turn"], sight_["size"]):
        sight_["build"]()

    def put(v, x, w, d, turn, build):
        px, py = spot(v, x)
        taken.append((px, py, w, d))
        with at(px, py, 0, turn):
            build()

    if place.town:
        street(place, unit, 0.602)
        taken.append((0, -LENGTH * 0.602, 40, 0.9))
        beside = 4.9 if place.green is abroad.oasis else 4.35  # the palms of an oasis need room
        for k, (hv, hx, turn) in enumerate(((0.235, 4.75, -14), (0.42, 4.6, -10), (0.71, beside, -12), (0.71, -5.1, 14), (0.86, 1.75, -8))):
            put(hv, hx, 3.7, 3.4, turn, lambda: home_of(place, wall_color(place) or pick.choice(("plaster", "white", "sand")), unit * 5 + k))
        put(0.7, 1.35, 3.4, 2.7, 8, lambda: green_of(place, unit, index % 2 == 0))
        put(0.86, -4.5, 3.4, 2.7, -8, lambda: green_of(place, unit + 1, index % 2))
        for v in (0.26, 0.43, 0.6, 0.77):
            street_lamp(road(v, BOTH) + (1.3 if v < 0.5 else -1.3), -LENGTH * v)
    elif place.ground == SAND:
        put(0.68, 3.2, 3, 3, 0, lambda: yurt(0, 0, 0.95, -8))
        put(0.77, 1.5, 3, 3, 0, lambda: yurt(0, 0, 0.8, 10))
        put(0.73, 4.9, 2.4, 2, 0, lambda: camel(0, 0, 160, 0.9))
        for i in range(8):
            dv, dx = 0.17 + i * 0.1, pick.uniform(3.8, 5.6) * (1 if i % 2 else -1)
            if abs(dx - road(dv, BOTH)) > 2.4 and (dx > 0 or dv > 0.52):
                ball(1, dx, -LENGTH * dv, -0.3, "#ead3a2", (pick.uniform(1.5, 2.4), 0.8, 0.55), 0.1, i)
    else:
        put(0.66, 3.9, 3.6, 3.4, -12, lambda: home_of(place, "plaster", unit))
        put(0.78, 1.9, 3, 3, 0, lambda: herd_of(place, unit))
        put(0.28, 4.7, 2.6, 2.6, 0, lambda: hill(0, 0, 3.4, 2.4, 0.8, place.mound, unit))
        if place.home:
            put(0.88, -4.3, 3.4, 3.2, 12, lambda: home_of(place, "plaster", unit + 1))
    scatter(BOTH, taken, place.plants, 34 if place.town else 46, unit, first=from_, last=to, waters=rivers_of(place, 2))


def fourth_unit(place, unit):
    """The fourth unit of a region. Its road is that of the third one, but everything beside it stands the other way round"""
    pick = random.Random(unit)
    index = unit - FOURTH
    from_, to = between(place, unit)

    sight_ = place.fourth
    x, y = spot(sight_["v"], -sight_["x"])
    taken = [(x, y, *sight_["room"])]
    if place.town:
        ry = y - 2.95
        ribbon([(road(-ry / LENGTH, BOTH), ry), (x - 0.8, ry + 0.3)], 0.9, 0.0, mat("paving", 1.6), 0.035)
    with at(x, y, 0, sight_["turn"], sight_["size"]):
        sight_["build"]()

    def put(v, x, w, d, turn, build):
        px, py = spot(v, x)
        taken.append((px, py, w, d))
        with at(px, py, 0, turn):
            build()

    if place.town:
        street(place, unit, 0.432)
        taken.append((0, -LENGTH * 0.432, 40, 0.9))
        for k, (hv, hx, turn) in enumerate(((0.2, -4.55, 14), (0.335, -4.75, 12), (0.515, -4.55, 12), (0.655, -5.05, 14), (0.3, 5.1, -14))):
            put(hv, hx, 3.7, 3.4, turn, lambda: home_of(place, wall_color(place) or pick.choice(("plaster", "white", "sand")), unit * 5 + k))
        put(0.325, -1.35, 3.4, 2.7, 8, lambda: green_of(place, unit, index % 2))
        put(0.865, 3.7, 3.4, 2.7, -8, lambda: green_of(place, unit + 1, index % 2 == 0))
        for v in (0.26, 0.43, 0.6, 0.77):
            street_lamp(road(v, BOTH) + (1.3 if v < 0.5 else -1.3), -LENGTH * v)
    elif place.ground == SAND:
        put(0.33, -3.3, 3, 3, 0, lambda: yurt(0, 0, 0.95, 8))
        put(0.24, -1.5, 3, 3, 0, lambda: yurt(0, 0, 0.8, -10))
        put(0.27, -4.9, 2.4, 2, 0, lambda: camel(0, 0, 20, 0.9))
        for i in range(8):
            dv, dx = 0.17 + i * 0.1, pick.uniform(3.8, 5.6) * (1 if i % 2 else -1)
            if abs(dx - road(dv, BOTH)) > 2.4 and (dx < 0 or dv < 0.48):
                ball(1, dx, -LENGTH * dv, -0.3, "#ead3a2", (pick.uniform(1.5, 2.4), 0.8, 0.55), 0.1, i)
    else:
        put(0.36, -3.9, 3.6, 3.4, 12, lambda: home_of(place, "plaster", unit))
        put(0.23, -1.7, 3, 3, 0, lambda: herd_of(place, unit))
        put(0.72, -5.0, 2.6, 2.6, 0, lambda: hill(0, 0, 3.4, 2.4, 0.8, place.mound, unit))
    scatter(BOTH, taken, place.plants, 34 if place.town else 46, unit, first=from_, last=to, waters=rivers_of(place, 3), blocked=ways_of(sight_, 1))


def home_of(place, m, seed):
    if place.home:
        return place.home(seed)
    with at(size=0.8):
        yard(4.2, 4.0, m, seed)


def green_of(place, seed, is_garden):
    if place.green:
        return place.green(seed)
    (garden if is_garden else hovuz)(0, 0, 0, seed)


def herd_of(place, seed):
    if place.herd:
        return place.herd(seed)
    for i in range(5):
        sheep(0.7 * (i % 3) - 0.7, 0.6 * (i // 3) - 0.3, i * 77)


#: The first number of the third and of the fourth units, and of the world beyond Uzbekistan
THIRD = 2 * len(JOURNEY) + 1
FOURTH = THIRD + len(JOURNEY)
BEYOND = FOURTH + len(JOURNEY)
LAST = BEYOND + 3 * len(ABROAD) - 1
#: Here the road does not go on: at the airport of Tashkent, and in Sydney
ENDS = (BEYOND - 1, LAST)


def where(unit):
    """The region of a unit, and which of its units it is, from 0"""
    if unit >= BEYOND:
        return ABROAD[(unit - BEYOND) // 3], (unit - BEYOND) % 3
    if unit >= THIRD:
        return JOURNEY[(unit - THIRD) % len(JOURNEY)], 3 if unit >= FOURTH else 2
    return JOURNEY[(unit - 1) // 2], (unit - 1) % 2


def build(unit):
    """One unit of the course, from 1. The one who calls has moved to its beginning"""
    place, which = where(unit)
    if which >= 2:
        return (third_unit if which == 2 else fourth_unit)(place, unit)
    half(place, place.sights[which], LEFT if which else RIGHT, unit)


def order():
    """The units as they follow each other on the road"""
    return [unit for i in range(len(JOURNEY)) for unit in (2 * i + 1, 2 * i + 2, THIRD + i, FOURTH + i)] + list(range(BEYOND, LAST + 1))
