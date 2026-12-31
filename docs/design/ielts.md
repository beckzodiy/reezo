# ELEVEL, the IELTS app

`/ielts` is a second Mini App for a bot of its own. Its students are young adults who pay for an exam, so nothing of the
world of Qooduq is in it: no Bo'ta, no pictures, no emoji, no confetti. It was black and white first, then warm glass from
28 December 2026 on. Since 31 December it is dark. The first dark version followed [React Bits](https://github.com/DavidHDev/react-bits)
more closely, with dots, glowing edges and figures that count up. It looked like many other apps, so most of that went the same day.

## The idea: one scale

A band is read on a scale, so strokes on a scale are the sign of the app. The dial has them, and so have the skills, the marks of
the AI and the goals of the week: one stroke for each half band, a long one for each whole band, a white one for the target.

| Part | Rule |
| --- | --- |
| Colour | Black `#0b0908`, text `#f6efeb`, one accent: coral `#ff6a4a`. Amber to red only on a scale. No purple, no gradients on buttons, no glow. Always dark, also when Telegram is light. On the page of a league the faint light behind it takes its colour |
| Cards | `.el-glass` in `elevel.css`: plain, with a thin edge. What belongs together lies on one plate with lines between, not on a card each. A plate lights up softly under the finger. Icons have no tile behind them |
| Certificate | Stays light paper: it is a document, and those that were given out look like that |
| Type | The font of the phone, SF Pro on an iPhone. Figures have equal widths |
| Words | What belongs to the exam is in English, everything else is Uzbek and as short as it can be. All texts are in `components/ielts/texts.ts` |
| Movement | Pages are there at once, because they are opened many times a day. The dial runs over its whole scale once, when the app opens. After an exercise it goes from the old band to the new one. Nothing moves by itself. Everything stands still if the phone asks for it |
| Haptics | A faint tick for a choice, one knock for an exercise that is done and for a new league |

## Pages

- **Asosiy**: the dial, the four skills, the mock exam. All of it fits on an iPhone SE without scrolling.
- **Statistika**: the streak, three goals for the week, 15 weeks as a map, and totals. Empty until the first exercise.
- **Reyting**: the five leagues to swipe through, the own group with the lines for up and down, and the own row at the bottom while it is out of sight. Before 20 students learn in one week it shows how many there are.
- **Profil**: a card, and lines like in the settings of Telegram.

Everything else comes up from below in a sheet, or covers the page: exercises, the exam, the certificate, a new league.

## Rules that the server keeps

All of them are in `lib/ielts/index.ts` (numbers) and `lib/ielts/progress.ts`. The phone sends answers, never points.

| Rule | Value |
| --- | --- |
| XP for everything right | Listening and Reading 40, Writing and Speaking 60, mock exam 300. The same exercise again: half on another day, nothing on the same day |
| Counts for XP and the streak | A part of Listening or Reading of which at least half is answered, a marked text or talk, the papers of an exam |
| Streak | Days in Tashkent. A missed day takes a freeze if there is one, at most two are kept |
| Groups | Students of the same league and about the same band (the last mock exam, or else practice), at most 30 |
| Up and down | From 20 students 5 and 5, from 10 a fifth each, below that only the first goes up. Nobody goes up with less than 100 XP. Nobody goes down from Bronze or up from Diamond |
| Stars | Premium 99, one mock exam 49, a saved day 15. There is no wallet: each thing is paid for directly |

## The certificate

It has its own look, so that nobody takes it for a real one: warm paper with steps, the title "ELEVEL Mock Test Certificate", and
"Not an official IELTS result" right below it. No logo or stamp of IELTS, the British Council, IDP or Cambridge. The student
writes the name once, and is told that whoever scans the code sees the name and the bands. The page behind the code is
`/ielts/c/<number>`; search engines are asked not to list it.

## Checked on 28 December 2026

At 375 × 667, 320 × 568 and 430 × 932, in Chrome only and never yet on a real iPhone. A new student from the first question to the
first streak, a full one, the end of a week, leagues with 1 to 33 students, both payments with a pretend Telegram (paid,
cancelled, paid twice, paid during an exam), a certificate from the exam to the story, its page, and wrong numbers.

## Checked on 31 December 2026, for the dark look

At 375 × 667 all pages, sheets, exercises, a result, the start of the mock exam and the certificate; the four pages also at 320 × 568 and
430 × 932, in Chrome with pretend data, with the contrast of all texts and the size of what is tapped. The four pages also in WebKit,
the engine of Safari. There an SVG without a size had grown over the figures of the week, and a mask of strokes was drawn askew.
The squares of the map of days are 18 px, smaller than a finger. Not on a real iPhone, and the exam itself was not played through again.
