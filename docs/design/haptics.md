# What the hand feels

Little, so that it means something. The first version answered every touch and played whole rhythms with the sounds and with
Bo'ta. The user found it annoying (26 December 2026), so now only what counts is felt, with one knock.

| What | What is felt | Name |
| --- | --- | --- |
| The finger chooses or starts something: an answer, a word, a switch, a main button | the faintest tick of the phone | `tick` |
| Right, the daily bonus, a tree that has grown, a note in the ranking | one light knock | `light` |
| Something that does not happen often: the end of a lesson, a mission, a chest, a new reward, a sold harvest, the first exercise of a day | one stronger knock | `medium` |
| Wrong | two soft knocks | `wrong` |
| The time of a test is nearly over, once | the signal of the phone for warnings | `warning` |
| Something did not work | the signal of the phone for errors | `error` |

Not felt: opening and closing pages, cards and rows, the tabs, *back*, scrolling, turning a page or a flashcard, *Davom
etish* after every exercise (`data-quiet`), Bo'ta, the
seconds of a clock, a lost heart (the wrong answer was felt already), and what happens in the garden while it is watered.

Two small things tick under a finger that pulls: every tab on the way when the drop of the tab bar is pulled along, and a
flashcard at the place from which it can be let go.

## Rules

- **One touch, one answer.** A button ticks only if what it does is not felt anyway: *Tekshirish* does not tick, because
  right and wrong are felt.
- **The stronger one wins.** Of two that are closer than 150 ms only the stronger one is felt.
- **With the sound.** An effect that is also felt knocks once, together with its strongest note (`EFFECTS` in
  `src/lib/sound.ts`). With the sound off it is still felt.
- **Off is off:** *Profil → Ovoz va tebranish → Tebranish*. On an iPhone, *Settings → Sounds & Haptics → System Haptics* has
  to be on too.

Everything stands in `src/lib/haptics.ts`: `vibrate("light")` lets the hand feel something, and `FELT` says which buttons
tick. Before something new gets a knock: does it happen seldom, and does it matter? If not, leave it quiet.
