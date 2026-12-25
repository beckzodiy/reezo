"""Makes the sound effects of the app: python3 scripts/sfx.py [name ...]

Everything is calculated here, with the instruments of Bo'ta's sounds (bota/sounds.py), so nothing has to be licensed.
docs/design/sounds.md lists them all. A file is called <what>-<happens>.mp3. The tones are from C major pentatonic, so
that two of them sound well together, and all of them are equally loud. Bo'ta's own sounds are not touched.
"""
import subprocess
import sys
from pathlib import Path

import numpy as np

sys.path.insert(0, str(Path(__file__).parent / "bota"))
from sounds import RATE, Track, band, bell, chime, clink, crackle, drop, drum, fade, heard, iron, marimba, modes, paper, pop, random, room, seconds, slide, string, swept, thump, whoosh, wood

FOLDER = Path(__file__).parent.parent / "public/sfx"


def tile(note, loud=1.0):
    """The app's own instrument: a glazed tile that is struck. Between a marimba and a small bell"""
    f = 440 * 2 ** ((dict(C=0, D=2, E=4, G=7, A=9)[note[0]] + 12 * int(note[-1]) - 57) / 12)
    ring = modes([(f, 1, 0.5), (f * 2.76, 0.22, 0.16), (f * 5.4, 0.07, 0.06)], 0.55, 0.0012)
    knock = band(random(5).standard_normal(len(ring)), 1200, 4200) * np.exp(-np.arange(len(ring)) / RATE * 320)
    return (ring * 0.55 + knock * 0.1) * loud


# ─── Answers ───


def answer_right(k):
    k.add(0, tile("E5"), 0.8).add(0.085, tile("A5"), 1).add(0.09, chime("E6", 0.5), 0.16)


def answer_wrong(k):
    """Soft and low, so that nobody is scolded"""
    k.add(0, marimba("E4", 0.35, 0.1), 0.9).add(0.13, marimba("C4", 0.5, 0.05), 1).add(0.0, thump(0.5), 0.22)


def answer_match(k):
    k.add(0, tile("G5"), 1).add(0.004, wood(True), 0.14)


# ─── The chest: three parts, which the app plays one after another ───


def chest_unlock(k):
    k.add(0, wood(False), 0.7).add(0.05, clink("E6"), 0.55).add(0.12, iron("A4", 0.3), 0.5).add(0.2, clink("A6"), 0.45).add(0.2, wood(True), 0.6)


def chest_lid(k):
    t = seconds(0.62)
    # Old hinges: wood that sticks and slips, faster and faster
    rate = 26 + 46 * (t / t[-1]) ** 1.4
    grain = np.maximum(0, np.sin(2 * np.pi * np.cumsum(rate) / RATE)) ** 9
    creak = band(random(91).standard_normal(len(t)), 420, 1500) * grain + 0.4 * band(random(92).standard_normal(len(t)), 900, 2600) * grain
    k.add(0, fade(creak * np.sin(np.pi * t / t[-1]) ** 0.7, 0.01, 0.08), 0.62)
    k.add(0.12, whoosh(0.62, 500, 1200, 2400, seed=6), 0.5).add(0.66, thump(0.7), 0.6).add(0.67, wood(False), 0.3)


def chest_reveal(k):
    k.add(0, whoosh(0.5, 900, 2600, 4200, seed=8), 0.32)
    k.tune(chime, [(0.08 + i * 0.07, n) for i, n in enumerate(["C6", "E6", "G6", "A6", "C7"])], 0.5, long=1.0)
    k.add(0.44, tile("C5"), 0.8).add(0.44, tile("G5"), 0.7).add(0.44, tile("E6"), 0.6).add(0.46, bell("C6", 1.2, 0.3), 0.3)


# ─── The garden ───


def garden_water(k):
    """Out of a can: a stream that begins, runs and drips"""
    dice = random(14)
    t = seconds(1.7)
    stream = swept(1.7, [900, 1500, 1250, 1650, 1300, 1500], 0.85, 15) * np.clip(t / 0.18, 0, 1) * np.clip((1.7 - t) / 0.35, 0, 1)
    k.add(0.02, stream * (0.8 + 0.2 * np.sin(2 * np.pi * 7 * t + np.sin(2 * np.pi * 2.3 * t))), 0.42)
    for i in range(34):
        k.add(0.06 + i * 0.047 + 0.03 * dice.random(), drop(["C5", "D5", "E5", "G5", "A5", "C6"][dice.integers(6)]), 0.08 + 0.13 * dice.random())
    for at, note, loud in [(1.78, "G5", 0.4), (1.98, "C6", 0.3), (2.2, "A5", 0.18)]:
        k.add(at, drop(note), loud)


def garden_feed(k):
    """A paper bag that is torn open, and grains that fall on the ground"""
    dice = random(27)
    t = seconds(0.3)
    tear = swept(0.3, [1700, 2900, 4300], 0.75, 28) * (0.45 + 0.55 * (np.sin(2 * np.pi * np.cumsum(60 + 90 * t) / RATE) > 0)) * np.clip(t / 0.02, 0, 1) * np.clip((0.3 - t) / 0.05, 0, 1)
    k.add(0, paper(0.36), 0.7).add(0.16, tear, 0.42)
    for i in range(120):
        at = 0.55 + 0.95 * dice.beta(1.6, 1.9)
        f = dice.uniform(1500, 4200)
        k.add(at, modes([(f, 1, 0.022), (f * 1.7, 0.4, 0.014)], 0.03, 0.0008), dice.uniform(0.05, 0.24))
    k.add(0.52, swept(1.0, [2300, 2900, 2500], 0.6, 29) * np.sin(np.pi * seconds(1.0)) ** 1.2, 0.2)


def garden_cure(k):
    """A spray over the leaves"""
    for at in (0, 0.34, 0.68):
        t = seconds(0.26)
        k.add(at, wood(True), 0.16).add(at + 0.02, swept(0.26, [5200, 4300, 3400], 0.7, 33) * np.clip(t / 0.015, 0, 1) * np.exp(-t * 13), 0.55)
    k.tune(chime, [(0.9, "E6"), (1.0, "A6")], 0.3, long=0.7)


def garden_grow(k):
    k.add(0, slide(260, 620, 0.42), 0.22)
    k.tune(lambda n: tile(n), [(i * 0.1, n) for i, n in enumerate(["C5", "D5", "E5", "G5", "C6"])], 0.8)
    k.add(0.42, chime("G6", 0.8), 0.22).add(0.5, chime("C7", 0.8), 0.18)


# ─── What is won ───


def reward_item(k):
    k.tune(lambda n: string(n, 0.9, 0.5), [(0, "C5"), (0.05, "E5"), (0.1, "G5")], 0.42)
    k.add(0.2, tile("C6"), 1).add(0.2, tile("G5"), 0.6).add(0.22, bell("C6", 1.0, 0.3), 0.3)
    k.tune(chime, [(0.32, "E6"), (0.42, "G6")], 0.26, long=0.8)


def reward_xp(k):
    """Small tiles that are counted"""
    for i, note in enumerate(["G5", "A5", "C6", "D6", "E6"]):
        k.add(i * 0.055, tile(note), 0.5 + 0.1 * i)
    k.add(0.29, chime("G6", 0.6), 0.3)


def reward_coins(k):
    for i, note in enumerate(["A5", "E6", "C6", "G6"]):
        k.add(i * 0.075, clink(note), 0.7).add(i * 0.075 + 0.012, iron("E5", 0.14), 0.2)
    k.add(0.34, tile("C6"), 0.7)


def streak_up(k):
    """A flame that catches"""
    t = seconds(0.55)
    k.add(0, swept(0.55, [500, 900, 1700, 1100], 0.9, 44) * np.sin(np.pi * t / t[-1]) ** 0.8, 0.5).add(0.12, crackle(0.8, 4), 0.55)
    k.add(0.3, tile("G4"), 0.7).add(0.42, tile("C5"), 0.8).add(0.54, tile("G5"), 0.9).add(0.56, chime("C6", 0.7), 0.2)


def mission_done(k):
    """A short victory on a doira, a dutar and tiles"""
    k.add(0, drum(True, 0.9), 0.55).add(0.2, drum(False, 0.7), 0.35).add(0.3, drum(False, 0.8), 0.4).add(0.4, drum(True, 1), 0.6)
    k.tune(lambda n: string(n, 0.7, 0.55), [(0, "C5"), (0.1, "E5"), (0.2, "G5"), (0.4, "C5")], 0.4)
    k.tune(tile, [(0, "C5"), (0.1, "E5"), (0.2, "G5"), (0.4, "C6")], 0.85).add(0.4, tile("E6"), 0.55)
    k.tune(chime, [(0.5, "G6"), (0.6, "C7")], 0.22, long=0.9)


def card_flip(k):
    t = seconds(0.17)
    k.add(0, swept(0.17, [1300, 2700, 1900], 0.7, 52) * np.sin(np.pi * t / t[-1]) ** 1.4, 0.7).add(0.1, pop(300, 420, 0.05), 0.14)


#: How long each lasts at least, and how much softer it is than the others, in decibels
SOUNDS = {
    "answer-right": (answer_right, 0.5, 0), "answer-wrong": (answer_wrong, 0.6, -3), "answer-match": (answer_match, 0.4, -3),
    "chest-unlock": (chest_unlock, 0.5, -1), "chest-lid": (chest_lid, 0.9, -1), "chest-reveal": (chest_reveal, 1.2, 0),
    "garden-water": (garden_water, 2.4, -1), "garden-feed": (garden_feed, 1.7, -1), "garden-cure": (garden_cure, 1.3, -2), "garden-grow": (garden_grow, 0.9, 0),
    "reward-item": (reward_item, 0.9, 0), "reward-xp": (reward_xp, 0.6, -1), "reward-coins": (reward_coins, 0.6, -1),
    "streak-up": (streak_up, 1.0, 0), "mission-done": (mission_done, 1.0, 0.5), "card-flip": (card_flip, 0.32, -7),
}
LOUD = -19.5  # like Bo'ta's sounds
PEAK = 0.7


def finish(name):
    make, length, softer = SOUNDS[name]
    track = Track(length)
    make(track)
    quiet = np.zeros(RATE // 4)
    sound = band(np.concatenate([quiet, room(track.sound, 0.07), quiet]), 110, 12000, 0.3)[RATE // 4 : -RATE // 4]
    sound *= 10 ** ((LOUD + softer - heard(sound)) / 20)
    peak = np.abs(sound).max()
    if peak > PEAK:  # bends only what is too high
        over = np.abs(sound) > PEAK * 0.7
        knee = PEAK * 0.7
        sound = np.where(over, np.sign(sound) * (knee + (PEAK - knee) * np.tanh((np.abs(sound) - knee) / (PEAK - knee))), sound)
    loud = np.flatnonzero(np.abs(sound) > 0.0012)
    end = min(len(sound), (loud[-1] if len(loud) else 0) + int(0.05 * RATE))
    return fade(sound[:end], 0, 0.05)


if __name__ == "__main__":
    FOLDER.mkdir(parents=True, exist_ok=True)
    for name in sys.argv[1:] or SOUNDS:
        sound = finish(name)
        samples = (np.clip(sound, -1, 1) * 32767).astype("<i2").tobytes()
        command = ["ffmpeg", "-y", "-loglevel", "error", "-f", "s16le", "-ar", str(RATE), "-ac", "1", "-i", "-"]
        file = FOLDER / f"{name}.mp3"
        subprocess.run([*command, "-c:a", "libmp3lame", "-b:a", "64k", file], input=samples, check=True)
        print(f"{name:13} {len(sound) / RATE:4.2f} s  peak {np.abs(sound).max():.2f}  {heard(sound):6.1f} dB  {file.stat().st_size / 1024:4.1f} KB")
