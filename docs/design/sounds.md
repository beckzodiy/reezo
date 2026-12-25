# Sounds

Everything is calculated by our own scripts, note by note. No recording, sample or library of somebody else is in it,
so nothing has to be licensed and nobody has to be named.

## Register

| File in `public/sfx` | When it is heard | Name in `playEffect()` | Length |
| --- | --- | --- | --- |
| `answer-right.mp3` | A right answer. It gets higher with every one in a row | `right` | 0.6 s |
| `answer-wrong.mp3` | A wrong answer: low and soft | `wrong` | 0.7 s |
| `answer-match.mp3` | Two words belong together, a card is known | `match` | 0.4 s |
| `chest-unlock.mp3` | A chest, first part: the hasp springs up | `unlock` | 0.5 s |
| `chest-lid.mp3` | Second part, 0.15 s later: the lid creaks open | `lid` | 1.0 s |
| `chest-reveal.mp3` | Third part, 1.15 s later: what was inside appears | `reveal` | 1.3 s |
| `garden-water.mp3` | The can tilts over the tree | `water` | 2.5 s |
| `garden-feed.mp3` | The bag of fertilizer is torn open and poured | `feed` | 1.7 s |
| `garden-cure.mp3` | The bottle sprays | `cure` | 1.6 s |
| `garden-grow.mp3` | The tree has grown | `grow` | 1.0 s |
| `reward-item.mp3` | Something new belongs to the student | `reward` | 1.0 s |
| `reward-xp.mp3` | The daily bonus | `xp` | 0.7 s |
| `reward-coins.mp3` | The harvest is sold | `coins` | 0.8 s |
| `streak-up.mp3` | The first exercise of a day, after Bo'ta has finished | `streak` | 1.1 s |
| `mission-done.mp3` | Back on the map after a mission, while its tile is laid | `mission` | 1.2 s |
| `card-flip.mp3` | A flashcard is turned | `flip` | 0.4 s |

- **Source:** `scripts/sfx.py`, with the instruments of `scripts/bota/sounds.py`
- **Creator:** QOODUQ
- **Licence:** own work, all rights with QOODUQ. No attribution needed

Bo'ta's own sounds (`public/bota/*.mp3`) come from `scripts/bota/sounds.py` and were left as they are. The English words
and conversations (`public/course`, `public/skills`) are recordings for the lessons and were not touched either.

## Names

`<what>-<happens>.mp3`, small letters, English: `answer`, `chest`, `garden`, `reward`, `streak`, `mission`, `card`.
A new sound gets a line in the table above, one in `SOUNDS` of `scripts/sfx.py`, one in `EFFECTS` of `src/lib/sound.ts`,
and one in `SCORES` of `src/lib/haptics.ts`: every effect is also felt, see [haptics.md](haptics.md).

## Rules

- **Loudness:** the loudest 0.3 seconds of every file are at −19.5 dB, weighted for the ear, like Bo'ta's sounds. What is
  heard often is 1 to 7 dB softer. No file goes over 70 % of full scale.
- **Never two at once:** the same effect is not started twice within 60 ms, and a limiter holds back what comes together.
- **Bo'ta goes first:** where Bo'ta makes a sound (a finished lesson, five or ten in a row, a new reward, no hearts left),
  the app adds none on top.
- **Too late is worse than silent:** an effect that arrives more than half a second late is not played.
- **Off is off:** *Profil → Ovoz va tebranish → Ovoz* stops all of them. The English texts are still heard, because they
  are part of the lesson.
- All files together are smaller than 150 KB. They are loaded with the first tap.
