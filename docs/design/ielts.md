# The IELTS app

`/ielts` is a second Mini App for a bot of its own. Its students are young adults who pay for an exam, so nothing of the
world of Qooduq is in it: no Bo'ta, no XP, no pictures, no emoji, no confetti, no tab bar.

## The idea: a measuring instrument

One question matters to them: which band do I have, and which do I need. So the first page is an instrument: a scale from 4 to 9,
a needle at the band of today, and a mark at the target. The red arc between them is what is still missing. The four skills below
have the same scale as a line.

| Part | Rule |
| --- | --- |
| Colour | Black and white only (`ielts.css` gives all `--tg-*` variables other values). The one colour, vermilion `#ff4b1f`, means the target or something that runs at the moment. Green and red only say right and wrong |
| Type | Archivo, one family: wider for large figures and titles, normal for text. Figures have equal widths |
| Surfaces | No cards and no shadows. Thin lines separate rows, and there is one filled button on a page |
| Words | What belongs to the exam is in English, everything else is Uzbek and as short as it can be. All texts are in `components/ielts/texts.ts` |
| Movement | The needle runs over the scale once when the app opens, and looks around while the AI works. Without movement if the phone asks for it |
| Haptics | A faint tick for each half band on the scale. Nothing else |
| Light and dark | As in Telegram |

## Pages

First the target and the day of the exam, then the first page. From there: mock exam, the four skills, target, Premium. A skill
lists what can be practised, each with the last result. A practice covers everything, as in the exam, and ends with the marks.

The mock exam is that of Qooduq (`components/tg/mock`). It only takes the colours and the type from here.

## Checked on 28 December 2026

At 375 × 667 in light and dark, most pages also at 320 × 568, in Chrome only and never yet on a real iPhone. The first page fits on an iPhone SE without scrolling.
Listening, Reading, all four pictures of Task 1, a text and a whole talk marked by the real AI (9 and 11 seconds, once 40),
Premium bought with either bot and valid in both apps, invitations, accounts that Qooduq does not list, talks that were left in the middle.
