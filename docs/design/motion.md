# Motion

Things move for a reason: they show where something comes from, what has changed, or what to press next.

| What | How | Time |
| --- | --- | --- |
| Pressing a card or a button | gets a little smaller, comes back with a small bounce | 0.1 s in, 0.5 s out |
| Glazed button | the light on its edge goes out, as if it was pressed into the wall | 0.12 s |
| Tab bar | the star slides to the open tab and turns by an eighth | spring, about 0.35 s |
| Chosen part of a switch | the tile slides | 0.3 s |
| Sheet | slides up from the bottom | 0.3 s |
| Picture | pops up once it has loaded | 0.45 s |
| Progress | fills from the left, or around | 0.9 s |
| Flashcard | turns around its middle; can be thrown to one side | spring, about 0.5 s |
| Next mission | a golden ring spreads on the road, again and again | 1.8 s |
| **Mission completed** | tile falls onto the road (0.1 s) → the road behind it is laid (0.55 s) → the next tile opens (0.95 s) | 1.6 s in all |
| Chest | hasp, lid, light, content; the three sounds follow it | 2.3 s |
| Watering, feeding | the product flies in, tilts, flows, leaves | 4.4 s |

Curves: `cubic-bezier(0.3, 1.8, 0.5, 1)` for everything that is touched, `ease-out` for everything that comes in,
`linear` only for rays that turn without end.

## Reduced motion

With *Reduce motion* on the phone, all CSS animations and transitions are cut to nothing (`globals.css`, last block),
framer-motion only fades (`MotionConfig reducedMotion="user"`), the 3D garden stands still and Bo'ta is a single
picture. Nothing is only told by movement: a completed mission also has another colour, another sign and a word for
screen readers.

## Speed

- Only `transform` and `opacity` move, so the phone's graphics chip does the work.
- The world of the missions is drawn beforehand. On the phone it is one picture for each unit, and only the ones near the
  screen are loaded: about 100 KB each.
- Nothing is blurred any more, except the page behind a chest. The glass of the old design was the most expensive thing
  on the page.
