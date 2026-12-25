# Bo'ta

Bo'ta was **not** redesigned, redrawn or changed. All files in `public/bota` and `src/components/tg/bota` were the same
after the redesign as before: look, movements, timing, what it does when, its captions and its sounds.

Since 26 December its loud movements can also be felt in the hand: `Bota.tsx` starts the knocks of `knocks.ts` together
with the sound, see [haptics.md](haptics.md). Nothing about its look or its sounds is different.

Only what stands around it is new: the card under it, the border and colour of its speech bubble, and its place on the
screen.

| Where | Movement | What is new around it |
| --- | --- | --- |
| Home, greeting | the same line and movement as before (`home/greeting.ts`) | stands in front of the town |
| Map of the missions | `hello`, beside the next lesson, as on the old course page | stands on the inner side of the bend, at the first lesson of a unit on the outer side, because the name of the unit is on the inner one |
| Home, week | `happy` or `idle` | nothing |
| Lessons: start, answers, five and ten in a row, end | as before | buttons and cards |
| Hearts, streak, leaving, errors, loading, rewards | as before | sheets are solid instead of glass |
| Exercises for the four skills | as before | nothing |
| **Flashcards, Film Dictation** (new pages) | `read` and `listen` in the usual bubble, like on the other exercise pages | these pages are new |

How to check that nothing has changed:

```sh
git diff --stat 661e225 -- public/bota scripts/bota src/components/tg/bota \
  ':!src/components/tg/bota/Bota.tsx' ':!src/components/tg/bota/knocks.ts' ':!src/components/tg/bota/Caption.tsx'
```

This must print nothing.
