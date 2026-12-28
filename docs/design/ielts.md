# ELEVEL, the IELTS app

`/ielts` is a second Mini App for a bot of its own. Its students are young adults who pay for an exam, so nothing of the
world of Qooduq is in it: no Bo'ta, no pictures, no emoji, no confetti. Until 28 December 2026 it was black and white, like a
measuring instrument. The brief for ELEVEL asked for warm Liquid Glass, four tabs, a streak and leagues.

## The idea: every level is a layer

The name is about going up, so everything is made of layers. Behind the pages lie rings, one over the other. The badge of a league
is a pile of slabs: one for Bronze, five for Diamond, and in a higher league one more falls onto the pile. The certificate has steps.

| Part | Rule |
| --- | --- |
| Colour | Cream `#fffaf3`, peach and coral. The buttons are red `#c9332b`, text is brown `#3b1a14`, never black. No purple. Always light, also when Telegram is dark. On the page of a league the rings take its colour |
| Glass | `.el-glass` in `elevel.css`: white with holes, a blur of 16 px and a light edge. Safari on an iPhone can blur what is behind, but can't bend it, so the edge does the work. Text that is long never stands on glass: exercises, the exam and results have a still ground (`ielts.css`) |
| Type | The font of the phone, SF Pro on an iPhone. Figures have equal widths |
| Words | What belongs to the exam is in English, everything else is Uzbek and as short as it can be. All texts are in `components/ielts/texts.ts` |
| Movement | The needle runs over the whole dial and back like in a car. Cards come up one after another. When a result comes in, the first page waits until somebody can see it, and then the needle moves. Everything stands still if the phone asks for it |
| Haptics | A faint tick for a choice, one knock for an exercise that is done and for a new league |

## Pages

- **Asosiy**: the dial, the four skills, the mock exam. All of it fits on an iPhone SE without scrolling.
- **Statistika**: the streak, three rings for the week, 15 weeks as a map, and totals. Empty until the first exercise.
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
