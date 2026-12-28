# /// script
# requires-python = ">=3.10,<3.14"
# dependencies = ["kokoro-onnx", "numpy", "cryptography"]
# ///
"""Prepares a test of the IELTS mock exam: records what has no recording yet, encrypts the sound and
writes the SQL that puts the texts and the answers into the database.

    uv run scripts/mock.py 1

This repository is public, so the tests themselves are not in it. A test is a folder in mock-tests/, which
git ignores: test.py with the texts and answers in TEST (see src/lib/mock.ts for what they are made of),
and its pictures and recordings. The sound goes to public/mock/, but only encrypted. The key is sent to a
student who starts the exam.

A part of Listening has either a "script" that the free voices of Kokoro read aloud, or a "file" with a
recording. Needs uv and ffmpeg.
"""

import hashlib
import importlib.util
import json
import re
import secrets
import subprocess
import sys
from base64 import b64encode
from pathlib import Path

import numpy as np
from cryptography.hazmat.primitives.ciphers.aead import AESGCM
from kokoro_onnx import Kokoro

ROOT = Path(__file__).parent.parent
MODEL = Path.home() / ".cache/qooduq-voice"  # downloaded by record-course.py
RATE = 24000

# Voice of Kokoro and its speed. The ones with a b are British
VOICES = {
    "narrator": ("bm_george", 0.84),
    "sandra": ("bf_emma", 0.88),
    "daniel": ("am_michael", 0.87),
    "guide": ("bm_fable", 0.83),
    "tutor": ("bf_isabella", 0.9),
    "maya": ("af_bella", 0.87),
    "tom": ("am_puck", 0.83),
    "lecturer": ("af_heart", 0.86),
    "examiner": ("bf_emma", 0.85),
}
AFTER_SENTENCE, AFTER_TURN = 0.28, 0.5
PACE = 0.9  # about 160 words a minute in Listening, like in the real exam
LONGEST = 260  # letters that are spoken in one go

# espeak writes some sounds with two letters, but the voices have learned them as one
SHARED = {"aɪ": "I", "aʊ": "W", "eɪ": "A", "ɔɪ": "Y", "dʒ": "ʤ", "tʃ": "ʧ", "ɐ": "ə"}
AMERICAN = {**SHARED, "oʊ": "O", "ɜːɹ": "ɜɹ", "ɜː": "ɜɹ", "ɚ": "əɹ", "ɪə": "iə", "ː": ""}
BRITISH = {**SHARED, "əʊ": "Q", "eə": "ɛː", "iə": "ɪə", "ɪɹ": "ɪəɹ"}
# Written by hand where espeak is wrong: American and British. Those of a test are in its "names", as they may be answers
NAMES = {"Laylo": ("lIlˈO", "lIlˈQ")}


def phonemes(voice: Kokoro, text: str, is_british: bool) -> str:
    parts = re.split(rf"\b({'|'.join(NAMES)})\b", text)
    for i, part in enumerate(parts):
        if part in NAMES:
            parts[i] = NAMES[part][is_british]
        elif re.search("[A-Za-z]", part):
            spoken = voice.tokenizer.phonemize(part, "en-gb" if is_british else "en-us")
            for old, new in (BRITISH if is_british else AMERICAN).items():
                spoken = spoken.replace(old, new)
            parts[i] = re.match(r"\s*", part)[0] + spoken.strip() + re.search(r"\s*$", part)[0]
    return "".join(parts)


def trim(sound: np.ndarray) -> np.ndarray:
    step = RATE // 100
    loudness = np.array([np.sqrt(np.mean(sound[i : i + step] ** 2)) for i in range(0, len(sound) - step, step)])
    heard = np.flatnonzero(loudness > loudness.max() * 0.01)
    return sound[max(0, heard[0] - 3) * step : (heard[-1] + 8) * step]


def in_pieces(text: str) -> list[str]:
    """Whole sentences together, as long as they are not too long for one go."""
    pieces = [""]
    for sentence in re.split(r"(?<=[.!?]) (?=[A-Z])", text):
        if pieces[-1] and len(pieces[-1]) + len(sentence) > LONGEST:
            pieces.append("")
        pieces[-1] = f"{pieces[-1]} {sentence}".strip()
    return pieces


class Studio:
    """Speaks sentences, and remembers them so that a change costs only what has changed."""

    def __init__(self, folder: Path):
        self.folder = folder / "spoken"
        self.folder.mkdir(exist_ok=True)
        self.voice: Kokoro | None = None

    def speak(self, who: str, text: str) -> np.ndarray:
        name, speed = VOICES[who]
        path = self.folder / f"{hashlib.sha256(repr((name, speed, text)).encode()).hexdigest()[:20]}.npy"
        if path.exists():
            return np.load(path).astype(np.float32) / 32767
        self.voice = self.voice or Kokoro(str(MODEL / "kokoro-v1.0.int8.onnx"), str(MODEL / "voices-v1.0.bin"))
        spoken = phonemes(self.voice, text, name[0] == "b")
        sound, _ = self.voice.create(spoken, voice=name, speed=speed, is_phonemes=True)
        sound = trim(sound)
        sound = sound * 0.1 / np.sqrt(np.mean(sound**2))  # nobody is louder than the others
        np.save(path, (np.clip(sound, -1, 1) * 32767).astype(np.int16))
        print(f"{name} {len(sound) / RATE:5.1f}s {text[:60]}", flush=True)
        return self.speak(who, text)  # from the file, so that the next time gives exactly the same sound

    def turn(self, who: str, text: str) -> np.ndarray:
        sounds = []
        for piece in in_pieces(text):
            sounds += [self.speak(who, piece), silence(AFTER_SENTENCE)]
        return np.concatenate(sounds[:-1])


def silence(seconds: float) -> np.ndarray:
    return np.zeros(round(seconds * RATE), np.float32)


def to_mp3(sound: np.ndarray | Path, pace: float = 1) -> bytes:
    """Always the same number of bits for a second, so that parts can stand one after another and be jumped into."""
    source = ["-i", str(sound)] if isinstance(sound, Path) else ["-f", "f32le", "-ar", str(RATE), "-ac", "1", "-i", "-"]
    level = "loudnorm=I=-18:TP=-2" if isinstance(sound, Path) else f"atempo={pace},volume=1.35,alimiter=limit=0.89:level=false"
    command = ["ffmpeg", "-y", "-loglevel", "error", *source, "-af", level, "-ar", str(RATE), "-ac", "1", "-c:a", "libmp3lame", "-b:a", "40k"]
    command += ["-map_metadata", "-1", "-id3v2_version", "0", "-write_xing", "0", "-f", "mp3", "-"]
    data = None if isinstance(sound, Path) else sound.astype("<f4").tobytes()
    return subprocess.run(command, input=data, capture_output=True, check=True).stdout


def seconds_of(mp3: bytes) -> float:
    return len(mp3) * 8 / 40_000


def record_part(studio: Studio, part: dict, folder: Path) -> bytes:
    if "file" in part:
        return to_mp3(folder / part["file"])
    sounds = []
    for line in part["script"]:
        if isinstance(line, tuple):
            who, text = line
            sounds += [studio.turn(part["voices"].get(who, who), text), silence(AFTER_TURN)]
        else:
            sounds.append(silence(line))
    return to_mp3(np.concatenate(sounds), PACE)


def record_speaking(studio: Studio, speaking: dict) -> bytes:
    """All that the examiner says in one file. Every question gets the second where it begins and where it ends."""
    sounds, at = [], 0.0

    def add(text: str) -> tuple[float, float]:
        nonlocal at
        sound = studio.turn("examiner", text)
        start = at
        sounds.extend([sound, silence(0.6)])
        at += len(sound) / RATE + 0.6
        return round(start, 2), round(at - 0.4, 2)

    for part in speaking["parts"]:
        for question in part["questions"]:
            question["from"], question["to"] = add(question.get("said", question["text"]))
            question.pop("said", None)
    speaking["end"] = dict(zip(("from", "to"), add(speaking["end"])))
    return to_mp3(np.concatenate(sounds))


SOUND_TEST = "This is a sound test. Please set the volume so that you can hear these words clearly. One, two, three, four, five."


def record_sound_test(studio: Studio):
    """What everybody hears before the exam begins. It is no secret, and all tests share it."""
    path = ROOT / "public/mock/check.mp3"
    if not path.exists():
        path.parent.mkdir(exist_ok=True)
        path.write_bytes(to_mp3(studio.turn("narrator", SOUND_TEST)))


def encrypt(key: bytes, data: bytes) -> str:
    """Returns the name of the encrypted file. The same data gets the same name again, which nobody can guess."""
    name = hashlib.sha256(key + data).hexdigest()[:24] + ".bin"
    path = ROOT / "public/mock" / name
    path.parent.mkdir(exist_ok=True)
    if not path.exists():
        nonce = secrets.token_bytes(12)
        path.write_bytes(nonce + AESGCM(key).encrypt(nonce, data, None))
    return name


TYPES = {".svg": "image/svg+xml", ".png": "image/png", ".jpg": "image/jpeg", ".webp": "image/webp"}


def add_pictures(node, folder: Path):
    """Puts the picture itself where only its name stands."""
    if isinstance(node, list):
        for child in node:
            add_pictures(child, folder)
    elif isinstance(node, dict):
        if "picture" in node:
            path = next(folder.glob(node["picture"] + ".*"))
            node["picture"] = f"data:{TYPES[path.suffix]};base64,{b64encode(path.read_bytes()).decode()}"
        for child in node.values():
            add_pictures(child, folder)


# D1 takes statements of up to 100 KB
STEP = 60_000


def to_sql(number: int, key: bytes, sections: dict[str, dict]) -> str:
    quote = lambda text: "'" + text.replace("'", "''") + "'"
    lines = [
        f"INSERT INTO mock_tests (id, secret) VALUES ({number}, '{key.hex()}') ON CONFLICT(id) DO UPDATE SET secret = excluded.secret;"
    ]
    for name, content in sections.items():
        text = json.dumps(content, ensure_ascii=False, separators=(",", ":"))
        lines.append(f"UPDATE mock_tests SET {name} = '' WHERE id = {number};")
        for i in range(0, len(text), STEP):
            lines.append(f"UPDATE mock_tests SET {name} = {name} || {quote(text[i : i + STEP])} WHERE id = {number};")
    return "\n".join(lines) + "\n"


def main():
    number = int(sys.argv[1])
    folder = ROOT / "mock-tests" / str(number)
    sys.path.insert(0, str(folder))
    spec = importlib.util.spec_from_file_location("test", folder / "test.py")
    module = importlib.util.module_from_spec(spec)
    spec.loader.exec_module(module)
    test = module.TEST
    NAMES.update(test.pop("names", {}))

    secret = folder / "key.txt"
    if not secret.exists():
        secret.write_text(secrets.token_hex(16))
    key = bytes.fromhex(secret.read_text().strip())

    studio, at = Studio(folder), 0.0
    record_sound_test(studio)
    listening = test["listening"]
    listening["audio"] = []
    (folder / "audio").mkdir(exist_ok=True)
    for i, part in enumerate(listening["parts"], 1):
        mp3 = record_part(studio, part, folder)
        (folder / f"audio/part-{i}.mp3").write_bytes(mp3)
        listening["audio"].append(encrypt(key, mp3))
        part["at"] = round(at, 2)
        at += seconds_of(mp3)
        for private in ("script", "voices", "file"):
            part.pop(private, None)
    listening["seconds"] = round(at, 2)

    speaking = test["speaking"]
    mp3 = record_speaking(studio, speaking)
    (folder / "audio/speaking.mp3").write_bytes(mp3)
    speaking["audio"] = encrypt(key, mp3)

    add_pictures(test, folder)
    (folder / "live.sql").write_text(to_sql(number, key, test))
    print(f"Listening {at / 60:.1f} min, live.sql {(folder / 'live.sql').stat().st_size // 1000} KB")
    print("In public/mock:", *listening["audio"], speaking["audio"])


if __name__ == "__main__":
    main()
