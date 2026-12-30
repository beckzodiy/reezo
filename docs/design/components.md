# Components

Colours are CSS variables in `src/app/globals.css` (`.tg-app`), and Tailwind classes such as `bg-tg-main`.

## Colours

| Name | Light | Dark | For |
| --- | --- | --- | --- |
| `page` | `#f3f7f6` | `#0d1b22` | the page |
| `card` | `#ffffff` | `#15272f` | cards, sheets |
| `soft` | `#e8efee` | `#1d333c` | fields, empty places |
| `text`, `hint` | `#16323a`, `#55696f` | `#eef6f7`, `#a3b8be` | words |
| `main` | `#0b7a80` | `#2fb3b3` | turquoise: buttons, progress, what is open |
| `blue` | `#2f6bc4` | `#5b95e8` | cobalt: chosen, heard |
| `green` | `#2f7d3b` | `#2f7d3b` | right |
| `red` | `#cc3d34` | `#cc3d34` | wrong, dangerous |
| `gold` | `#f2b134` | `#f2b134` | rewards, the next step |
| `clay` | `#97401d` on `#fae5da` | `#f7b08f` on `#40281f` | pictures and cards only |

Every colour also comes as `-text` and `-tint`, which belong together on the page, most as `-border`, and as `-ink` for
words on the full colour. All of these pairs have a contrast of at least 4.5 : 1.

## Type

*Gabarito* for titles, numbers and buttons, *Inter* for everything else. Both are served by the app itself.
Sizes: 24 (title of a screen), 20, 18 (heading), 16 (text), 14, 12 (notes), 11 (tab bar, signs on the map).

## Surfaces

| Class | Look |
| --- | --- |
| `.tg-card` | plain, hairline edge, soft shadow, corners of 16 to 28 px |
| `.tg-float-card` | the same with a deeper shadow: sheets, buttons over a picture |
| `Glass` (`components/tg/glass`) | clear glass with a thick, round edge that bends the page behind it: only the tab bar and the drop on it |
| `.tg-over` | nearly solid, for words over the map |

## Parts and their states

| Part | Where | Normal | Pressed | Chosen | Off, locked | Waiting | Wrong, empty |
| --- | --- | --- | --- | --- | --- | --- | --- |
| Main button `.tg-button` | everywhere | glazed turquoise | sinks in | – | grey, no shadow | three dots | – |
| Reward button `.tg-button-gold` | bonus on the map and in *Mashqlar*, Premium | glazed gold | sinks in | – | – | three dots | – |
| Play button `.tg-button-play` | Film Dictation | glazed cobalt | smaller | – | – | three dots | words below it |
| Second button `.tg-button-plain` | beside a main one | tint of turquoise | smaller | – | – | – | – |
| `SectionCard` | *Mashqlar* | card with tint and picture | smaller | – | – | – | no number yet |
| `TabBar` | below every tab | glass, the page shines through | the drop grows, light runs along the edge; it can be pulled to another tab | drop of turquoise glass, filled icon | – | – | red dot: a new message |
| `Pill`, `RecordButton` | Speaking, Native | small round buttons, cobalt microphone | smaller | cobalt edge: slower | faded while recording | red with a ring: recording | words below it |
| `SpeakRow` | Native | card with a picture, arrow on the right | paler | – | lock in place of the arrow, faded picture: shakes and one signal for errors | – | gold: *Tez orada* |
| Message `.tg-say` | talks in Native | own ones turquoise on the right, others a card on the left, time below | – | – | – | faded until it has arrived | *Qayta yuborish* below it |
| Field `.tg-talk-field` | talks in Native | grows up to five lines; cobalt microphone beside it, turquoise arrow as soon as something is written | – | turquoise edge | one line instead of it: closed, no Premium | red dot and seconds: recording | – |
| `Segmented` | ranking, cards, Native | card | – | turquoise tile slides there | – | – | – |
| `Bubble` | over the first three of the ranking | gold for the first, a card for the others, two drops towards the head, at most three lines | – | – | – | – | dashed: *Fikr yozing* |
| Streak pill, in `MissionMap` | top of the map, left | flame and number | smaller | – | grey flame: nothing learned today | – | – |
| Place, in `MissionMap` | top of the map | card: level in a turquoise circle, region, finished missions | smaller | – | – | – | – |
| Answer `.tg-option` | lessons | card with hairline | smaller | cobalt edge and tint | faded | – | red edge and tint |
| `Feedback` | after an answer | slides up, green or red | – | – | – | – | – |
| Score `.tg-duel` | *Mashqlar*, duel | two pictures with a ring, numbers, a bar: turquoise is the student, clay the other one | – | – | – | – | 0 : 0, both halves of the bar are the same |
| Mission `.tg-stop` | map | tile on the road | sinks in | gold with a ring | sand, lock | – | – |
| `RegionSheet` | map | row with picture and progress | smaller | gold edge: here you are | grey picture, lock | – | – |
| Flashcard `.tg-flash` | cards | word | – | turned: gold line | – | – | – |
| Scene `.tg-screen` | Film Dictation | dark, blanks for the letters | – | – | – | speaker moves | missed words are underlined |
| `Bar`, `Ring` | progress | turquoise on a line | – | – | – | – | empty line |
| `RewardPicture` | rewards | gold tint | – | – | grey with a lock | – | – |
| Row `.pf-row` | profile | tile with a symbol, words, value | darker | tick or switch | lock for Premium | three dots | message with *Qayta urinish* |
| `Loader`, `ErrorState` | whole pages | – | – | – | – | Bo'ta walks | Bo'ta is sad, button to try again |

## Pictures

`public/tg/*.webp`, 384 × 384 points with a clear background, drawn by `scripts/city/icons.py`. One family: matt clay and
glazed tiles, light from the upper left, colours of the table above, readable from 24 px on.

| For | Files |
| --- | --- |
| Sections | `missions reading headphones speaking exam flashcards film writing video mistakes` |
| Numbers | `heart` only for apps opened before the hearts went · `xp` the star with eight points · `flame` the streak · `shield` |
| Rewards | `roses` bouquet · `target` · `sprout` green leaves · `flag` summit · `compass gem crown harvest bag diploma car flame trophy` |
| Gifts | `gift cake ring teddy` and four of the rewards |
| Places | `medal1–3 lock` |
| Map | `public/map/stop-*.webp`: `done next locked`, and the same three as `review-…` |

The lights of the New Year mode are the one exception: small drawings in `public/newyear`, because they are only 12 points high.
`lights.svg` is the wire with all bulbs off, `lights-a.svg` and `lights-b.svg` are the light of every second bulb.

A new picture: write a function in `icons.py`, then `python icons.py <folder> <name>` and
`python grade.py <folder> public/tg <name> --icons`. Phones keep a picture for a week, so one that changes needs a new name
(`headphones` was `listening` before).

## Accessibility

- Everything that can be pressed is at least 44 px high. The tiles on the map are 70 × 58 px, with their name below.
- Every state has a sign or a word besides its colour. Pictures are decoration and are silent for screen readers.
- Focus can be seen, sheets keep it inside and give it back.
- See [motion.md](motion.md) for reduced motion.
