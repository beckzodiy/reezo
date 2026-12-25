# What the hand feels

Every touch of Qooduq answers in the hand, and everything that is won can be felt as well as seen and heard.

A phone can only knock. Telegram lets an app choose between a faint tick, five strengths of a knock (`soft`, `light`,
`rigid`, `medium`, `heavy`) and three signals of the system (`success`, `warning`, `error`). There are no curves as in
Apple's *Core Haptics*, so everything richer is put together from knocks in time, like music: a **score** says which
knock comes how many milliseconds after the start. All scores stand in `src/lib/haptics.ts`, the movements of Bo'ta in
`src/components/tg/bota/knocks.ts`.

## The finger

| What | What is felt | Name |
| --- | --- | --- |
| A button, a card, an answer | light, at once when the finger comes down | `tap` |
| An important button | medium when it goes down, light when it comes up again | `press`, `release` |
| One of several choices, a switch | tick | `select` |
| A word is put into a sentence | light, and a tick when it lands there | `land` |
| The drop of the tab bar is pulled | a tick for every tab on the way, light when it is let go | `select`, `tap` |
| A flashcard is pulled aside | medium where it can be let go, a tick when it is pulled back | `press`, `select` |
| The map is scrolled from one region into the next | tick | `select` |

Where the finger may want to scroll, a button waits until it is clear that it was meant: scrolling is never felt.

## Lessons

| What | What is felt | Name |
| --- | --- | --- |
| Right | light–medium | `right` |
| Right, the third and fourth in a row | medium–heavy | `better` |
| Right, from the fifth in a row on | medium–heavy, and three knocks that fade away | `best` |
| Wrong | the signal of the phone for mistakes | `wrong` |
| A heart is lost | it beats once, half a second later | `heart` |
| Two words belong together, or not | medium and a tick, or two hard knocks | `match`, `mismatch` |
| Five or ten in a row, the end, no hearts left | the jumps, the drum and the tears of Bo'ta | `knocks.ts` |
| The last five seconds of a test | a knock for each | `tap` |

## What is won

| What | What is felt | Name |
| --- | --- | --- |
| The chest | it rattles until the server has answered, the hasp springs up, the lid creaks open, and what was in it rises | `rattle`, `unlock`, `lid`, `reveal` |
| Watering, feeding, curing, growing | drops, grains, three puffs, and a tree that gets stronger and stronger | `water`, `feed`, `cure`, `grow` |
| Something new, the daily bonus, a sold harvest | the notes of their sounds | `reward`, `xp`, `coins` |
| The first exercise of a day | a flame that catches | `streak` |
| A mission is done | the tile falls onto the road, and the next one opens | `mission` |
| Premium, a present, seven friends | the box falls, shakes three times and bursts open | `drop`, `shake`, `heavy` |

## Rules

- **The hand feels what the ear hears.** An effect of `playEffect()` brings its own score with the same name, with the
  times of its notes in `scripts/sfx.py`. The times of Bo'ta's movements are those in `scripts/bota/sounds.py`. With the
  sound off, the scores are still felt.
- **The stronger one wins.** Of two knocks that are closer than 35 ms only the stronger one is felt. A button adds
  nothing if its click is already felt in another way.
- **Too late is worse than nothing.** A faint knock that is more than 90 ms late is left out, a strong one after 300 ms.
- **Nothing goes on alone.** What belongs to Bo'ta stops when Bo'ta leaves the screen.
- **Off is off:** *Profil → Ovoz va tebranish → Tebranish*. Switching it on shows at once how it feels. On an iPhone,
  *Settings → Sounds & Haptics → System Haptics* has to be on too.

A new one gets a line in `SCORES` and one in a table above. `vibrate("name")` plays it and returns a function that stops it.
