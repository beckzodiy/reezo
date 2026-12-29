# Motion

Things move for a reason: they show where something comes from, what has changed, or what to press next.

| What | How | Time |
| --- | --- | --- |
| Pressing a card or a button | gets a little smaller, comes back with a small bounce | 0.1 s in, 0.5 s out |
| Glazed button | the light on its edge goes out, as if it was pressed into the wall | 0.12 s |
| Tab bar | the drop runs to the open tab, longer while it is fast; it follows the mouse and a pulling finger, and icons grow under it | spring, 0.6 s in all, most of the way in 0.2 s |
| Chosen part of a switch | the tile slides | 0.3 s |
| Sheet | slides up from the bottom | 0.3 s |
| Picture | pops up once it has loaded | 0.45 s |
| Progress | fills from the left, or around | 0.9 s |
| Flashcard | turns around its middle; can be thrown to one side | spring, about 0.5 s |
| Next mission | a golden ring spreads on the road, again and again | 1.8 s |
| **Mission completed** | tile falls onto the road (0.1 s) → the road behind it is laid (0.55 s) → the next tile opens (0.95 s) | 1.6 s in all |
| Premium as a gift | the box falls onto the town, shakes three times, opens: rays, badge, paper | 4.7 s |
| New Year mode, as long as an admin has it on | snow falls in three depths, the wind moves each of them; every second bulb of the lights goes on while the others go out | 10 to 22 s for a flake, 1.8 s for the lights |

Curves: `cubic-bezier(0.3, 1.8, 0.5, 1)` for everything that is touched, `ease-out` for everything that comes in,
`linear` only for rays that turn without end.

## Reduced motion

With *Reduce motion* on the phone, all CSS animations and transitions are cut to nothing (`globals.css`, last block),
framer-motion only fades (`MotionConfig reducedMotion="user"`) and Bo'ta is a single picture. Nothing is only told by movement: a completed mission also has another colour, another sign and a word for
screen readers. In the New Year mode no snow falls then, and all lights are simply on. The snow on the map
lies still and stays.

## Speed

- Only `transform` and `opacity` move, so the phone's graphics chip does the work.
- The whole way of the drop in the tab bar is calculated when it starts (`glass/drop.ts`) and handed to the phone as one
  animation. So it runs on while the page of the new tab is still being built. The bar shows the new tab at once.
- The world of the missions is drawn beforehand. On the phone it is one picture for each unit, and only the ones near the
  screen are loaded: about 100 KB each.
- Only the page behind the tab bar is blurred. The glass of the old design was the most expensive thing on the page, so the
  glass of the tab bar stays the only one.
- The snow melts above the tab bar: glass over something that moves has to be drawn again with every picture. Its flakes let words show through, and in lessons, exams and videos there is none.
- The page is bent behind the glass only in Chromium (Android, Windows). Safari on the iPhone can't do that: there the page
  is softened, and the light and shadow on the edge are the same.
