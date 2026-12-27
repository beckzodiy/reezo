# /// script
# requires-python = ">=3.10,<3.14"
# dependencies = ["kokoro-onnx", "numpy"]
# ///
"""Records the English texts that have no recording yet: the words and sentences of
src/lib/course, and the texts and conversations of src/lib/skills. Where the parts of
these begin is written to src/lib/skills/times.json.

    uv run scripts/record-course.py

Needs uv, Node.js 23.6+ and ffmpeg. The free voices (Kokoro, 120 MB) are downloaded once.
"""

import json
import re
import subprocess
import urllib.request
from pathlib import Path

import numpy as np
from kokoro_onnx import Kokoro

ROOT = Path(__file__).parent.parent
TIMES = ROOT / "src/lib/skills/times.json"
VOICE = Path.home() / ".cache/qooduq-voice"
VOICE_URL = "https://github.com/thewh1teagle/kokoro-onnx/releases/download/model-files-v1.0/"

# For each folder in public: the names of its files, with the parts and the voice of each. The names are the
# same as in src/lib/exercises.ts and src/lib/sound.ts
LIST_TEXTS = """
import { registerHooks } from "node:module";
// Our files import each other without the ending
registerHooks({ resolve: (name, context, next) => next(/^\\.\\.?\\/[\\w/-]+$/.test(name) ? name + ".ts" : name, context) });
const load = (name) => import(process.argv[1] + name + ".ts");
const [{ COURSE_LESSONS }, { READING }, { LISTENING }, { WRITING }, { SPEAKING }, { EXAM_LISTENING }] =
  await Promise.all(["course", ...["reading", "listening", "writing", "speaking", "exam"].map((n) => "skills/" + n)].map(load));

const matched = [...READING, ...LISTENING].flatMap((topic) => topic.questions).flatMap((question) => question.words ?? []);
const said = SPEAKING.flatMap((topic) => topic.sentences.map(([en]) => ({ en })));
const course = {};
for (const { en } of [...COURSE_LESSONS.flatMap((l) => [...l.words, ...l.sentences]), ...matched, ...said]) {
  course[en.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "")] = [["course", en]];
}

const talk = ({ lines, voices }, level) => lines.map(([name, en]) => [voices[name], en, level]);
const skills = { exam: talk(EXAM_LISTENING, 2) };
READING.forEach(({ text, level }, i) => (skills[`reading-${i + 1}`] = text.map((part) => ["woman", part, level])));
LISTENING.forEach((topic, i) => (skills[`listening-${i + 1}`] = talk(topic, topic.level)));
WRITING.forEach(({ model, level }, i) => (skills[`writing-${i + 1}`] = [["woman", model, level]]));
console.log(JSON.stringify({ course, skills }));
"""

# Voice, speed, and how many times higher it is made. Children are small, so they speak higher, and slower to
# begin with, because a higher sound is also a faster one
VOICES = {
    "course": ("af_heart", 0.86, 1),
    "woman": ("af_heart", 0.95, 1),
    "man": ("am_michael", 0.95, 1),
    "girl": ("af_bella", 0.82, 1.18),
    "boy": ("am_eric", 0.73, 1.36),
}
# Beginners need slow speech and time to think. For each level: pace, and seconds after a sentence
LEVELS = {1: (0.88, 0.6), 2: (0.94, 0.45), 3: (1, 0.35), 4: (1.04, 0.3)}
AFTER_PART = 0.25  # more seconds before the next paragraph or the next speaker
RATE = 24000

# espeak writes some sounds with two letters, but the voice has learned them as one
SOUNDS = {
    "aɪ": "I", "aʊ": "W", "eɪ": "A", "oʊ": "O", "ɔɪ": "Y", "dʒ": "ʤ", "tʃ": "ʧ",
    "ɜːɹ": "ɜɹ", "ɜː": "ɜɹ", "ɚ": "əɹ", "ɐ": "ə", "ɪə": "iə", "ː": "",
    "Iəm": "I æm",  # a clear "I am", because beginners put it together from two words
}  # fmt: skip
# espeak does not know these, or says them like another word with the same letters, so they are written by hand
NAMES = {
    "Ali's": "ɑlˈiz", "Ali": "ɑlˈi", "Laylo": "lIlˈO", "Soniya": "sˈOnijə", "Jasur": "ʤɑsˈuɹ", "Karima": "kəɹˈimə",
    "Madina": "mədˈinə", "Timur": "tˈimʊɹ", "Aziza": "əzˈizə", "Navruz": "nɑvɹˈuz", "sumalak": "sˌuməlˈɑk",
    "Samarkand": "sˈæməɹkˌænd", "Registan": "ɹˈɛʤɪstˌɑn", "Ulugh Beg": "ˈuləɡ bˈɛɡ", "Bukhara": "bʊkˈɑɹə",
    "Nukus": "nukˈus", "soums": "sˈumz", "Uzbekistan": "ʊzbˈɛkɪstˌæn", "Tashkent": "tˌæʃkˈɛnt",
    "Navoi": "nˌɑvOˈi", "plov": "plˈɔv", "Moynaq": "mˌYnˈɑk", "Aral": "ˈæɹəl", "Afandi": "ˌɑfɑndˈi",
    "caravanserais": "kˌæɹəvˈænsəɹˌIz",
    "Karimova": "kəɹˈiməvə", "Jadav": "ʤˈɑdəv", "tandoor": "tændˈʊɹ",
    "Khiva": "kˈivə", "Kiruna": "kˈɪɹunə", "Cheval": "ʃəvˈɑl", "Frederic": "fɹˈɛdɹɪk",
    "Dubai": "dubˈI", "kangaroo": "kˌæŋɡəɹˈu", "monster": "mˈɑnstəɹ", "wander": "wˈɑndəɹ", "wandered": "wˈɑndəɹd",
    "protagonist": "pɹOtˈæɡənɪst", "pomegranate": "pˈɑməɡɹˌænət", "pomegranates": "pˈɑməɡɹˌænəts", "refund": "ɹˈifʌnd",
    # Always verbs in our texts, and "used" only in "used to"
    "live": "lˈɪv", "lives": "lˈɪvz", "close": "klˈOz", "Close": "klˈOz", "used": "jˈust",
    "conduct": "kəndˈʌkt", "graduate": "ɡɹˈæʤuˌAt", "graduated": "ɡɹˈæʤuˌAɾᵻd", "underestimate": "ˌʌndəɹˈɛstəmˌAt",
    "excuse me": "ɛkskjˈuz mˌi", "Excuse me": "ɛkskjˈuz mˌi", "Hooray": "hʊɹˈA",
}  # fmt: skip


def download(name: str) -> str:
    path = VOICE / name
    if not path.exists():
        print("Downloading", name)
        VOICE.mkdir(parents=True, exist_ok=True)
        unfinished = path.with_suffix(".part")
        urllib.request.urlretrieve(VOICE_URL + name, unfinished)
        unfinished.rename(path)
    return str(path)


def phonemes(voice: Kokoro, text: str) -> str:
    parts = re.split(rf"\b({'|'.join(NAMES)})\b", text)
    for i, part in enumerate(parts):
        if part in NAMES:
            parts[i] = NAMES[part]
        elif re.search("[A-Za-z]", part):
            spoken = voice.tokenizer.phonemize(part, "en-us")
            for old, new in SOUNDS.items():
                spoken = spoken.replace(old, new)
            before, after = re.match(r"\s*", part)[0], re.search(r"\s*$", part)[0]
            parts[i] = before + spoken.strip() + after
    return "".join(parts)


def without_intro(sound: np.ndarray, rate: int) -> np.ndarray:
    """Cuts at the pause after the introduction, and the silence around what follows."""
    step = rate // 100
    loudness = np.array([np.sqrt(np.mean(sound[i : i + step] ** 2)) for i in range(0, len(sound) - step, step)])
    quiet = "".join("1" if level < loudness.max() * 0.04 else "0" for level in loudness)
    # It comes 1.4 to 2.9 seconds after the start, and is longer than the stops within words
    start = quiet.index("0")
    pauses = [found for found in re.compile("1+(?=0)").finditer(quiet, start + 140) if found.start() < start + 290]
    pause = max(pauses, key=lambda found: len(found[0]))
    spoken = np.flatnonzero(loudness[pause.end() :] > loudness.max() * 0.008) + pause.end()
    return sound[(spoken[0] - 3) * step : (spoken[-1] + 10) * step]


def convert(sound: np.ndarray, rate: float, *output: str) -> bytes:
    command = ["ffmpeg", "-y", "-loglevel", "error", "-f", "f32le", "-ar", f"{rate:.0f}", "-ac", "1", "-i", "-", "-ar", str(RATE)]
    return subprocess.run([*command, *output], input=sound.astype("<f4").tobytes(), capture_output=True, check=True).stdout


def speak(voice: Kokoro, kind: str, text: str, pace: float) -> np.ndarray:
    speaker, speed, pitch = VOICES[kind]
    is_sentence = text[-1] in ".!?”"
    # The voice stumbles over the very first sound, so it says something else first
    intro = "Now listen to the next sentence." if is_sentence else "Now listen to the next word."
    # Some stress on every "I", which would be swallowed otherwise
    words = re.sub(r"(^ˈ?|(?<= ))I(?= )", "ˌI", phonemes(voice, text if is_sentence else text + "."))
    spoken = phonemes(voice, intro) + " " + words
    sound, rate = voice.create(spoken, voice=speaker, speed=speed * pace, is_phonemes=True)
    # The same samples in less time are a higher sound
    sound = np.frombuffer(convert(without_intro(sound, rate), rate * pitch, "-f", "f32le", "-"), dtype="<f4")
    return sound * 0.1 / np.sqrt(np.mean(sound**2))  # nobody is louder than the others


def record(voice: Kokoro, path: Path, parts: list) -> list[float]:
    """Records the parts one after another. Returns when each starts, and at last when all of it ends, in seconds."""
    sounds, times = [], []
    for kind, text, *level in parts:
        times.append(sum(map(len, sounds)) / RATE)
        # Single words and sentences have no level, and nothing to be cut into
        pace, pause = LEVELS[level[0]] if level else (1, 0)
        for sentence in re.split(r"(?<=[.!?”]) (?=[A-Z“])", text) if level else [text]:
            sounds += [speak(voice, kind, sentence, pace), np.zeros(int(pause * RATE))]
        sounds.append(np.zeros(int(AFTER_PART * RATE)))
    sounds = sounds[:-2]
    times.append(sum(map(len, sounds)) / RATE)
    path.parent.mkdir(exist_ok=True)
    convert(
        np.concatenate(sounds), RATE, "-af", "loudnorm=I=-17:TP=-2:LRA=7,afade=t=in:d=0.01", "-b:a", "40k",
        "-map_metadata", "-1", "-id3v2_version", "0", "-write_xing", "0", str(path),
    )  # fmt: skip
    print(path.relative_to(ROOT), flush=True)
    return [round(seconds, 2) for seconds in times]


def main():
    listing = subprocess.run(
        ["node", "--input-type=module", "-e", LIST_TEXTS, f"{ROOT / 'src/lib'}/"], capture_output=True, check=True, text=True
    )
    texts = json.loads(listing.stdout)
    missing = []
    for folder, files in texts.items():
        recorded = {path.stem: path for path in (ROOT / "public" / folder).glob("*.mp3")}
        for name in sorted(recorded.keys() - files.keys()):
            print("Not used any more:", recorded[name].relative_to(ROOT))
        missing += [(folder, name) for name in files if name not in recorded]
    if not missing:
        print("Every text has its recording")
        return

    voice = Kokoro(download("kokoro-v1.0.int8.onnx"), download("voices-v1.0.bin"))
    times = json.loads(TIMES.read_text()) if TIMES.exists() else {}
    for folder, name in missing:
        seconds = record(voice, ROOT / "public" / folder / f"{name}.mp3", texts[folder][name])
        if folder == "skills":
            times[name] = seconds
            rows = [f"  {json.dumps(key)}: {json.dumps(times[key])}" for key in sorted(times.keys() & texts[folder].keys())]
            TIMES.write_text("{\n" + ",\n".join(rows) + "\n}\n")


main()
