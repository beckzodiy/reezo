# Checks before a release

## Plan

| What | How |
| --- | --- |
| Nothing that must stay has changed | the two `git diff` commands in [audit.md](audit.md) and [bota.md](bota.md) print nothing |
| Types and build | `npx tsc --noEmit -p .`, `npm run build` |
| Lessons: every kind of exercise right and wrong, hearts, combo, saving without a connection, leaving, repeating | in the browser, light and dark, 390 × 844 and 320 × 568 |
| Reading, Listening, Writing, Speaking, Mock Exam, old mistakes | the same |
| Server: login, course, XP, hearts, streak with shields, daily bonus, chests, garden, Market, ranking, usernames, Premium, administration, reminders | through the interface, with a pretend Telegram |
| Map: 50 missions on each part in the order of the course, states, regions, landmarks, *back*, a finished mission with and without a chest | in the browser |
| Flashcards: 658 words, turning, throwing, what is not known comes again, kept on the phone, nothing sent to the server | in the browser |
| Film Dictation: the voice stops after the line, hint, missing and wrong words, result, nothing sent to the server | in the browser |
| Sounds: each at its place, never together with Bo'ta, none when switched off | recorded in the browser |
| Easy to read | contrast of all words on the screen at least 4.5 : 1 |
| Easy to press | all buttons at least 40 px, important ones 44 px or more |
| Reduced motion | no animation runs |
| Without pictures, without sounds, with a slow connection | the app can still be used |
| Speed | at least 30 pictures a second with a processor six times slower |
| iPhone | Safari's engine: first page, map, cards, dictation, profile |
| After the release | every file is there, the first page opens, one lesson is finished with a test account |

## What they showed on 25 December 2026

Everything in the plan was run on the finished build with a pretend Telegram and a copy of the database without real
students. What failed was repaired and tried again; at the end nothing failed.

| What | Result |
| --- | --- |
| Protected files | no difference: course, questions, answers, hearts, XP, streak, rewards, garden, gifts, Premium, server, database, recordings, Bo'ta |
| Lessons, all kinds of exercises, hearts, combo, saving, leaving, repeating | passed, light and dark, large and small phone, and on a computer |
| Reading, Listening, Writing, Speaking, Mock Exam | passed, light and dark, large and small phone |
| Server | login, course, XP, streak, chests, garden, Market, ranking, usernames, administration and Premium passed |
| Map, Flashcards, Film Dictation, sounds | passed, light 390 × 844 and dark 320 × 568 |
| Words on the screen | lowest contrast of the colour pairs 4.75 : 1 by day and 4.9 : 1 by night |
| Reduced motion, sound off, no pictures, slow connection, keyboard | passed |
| Speed with a processor six times slower | first page 27 pictures a second while it opens and 60 after that, map 55 while scrolling, lesson 46. The 3D garden needs some seconds to open there, as before |
| Safari's engine | first page, map, regions, cards, dictation and profile look right and give no errors. Sound could not be tried there |

Found and repaired on the way: *back* in the list of regions closed the whole map; the buttons over the map covered the
first lesson of a new student and the names of units; the switch A1 / A2 / B1 was too low for a finger; the frame of text
fields was missing; the name of the app was hard to read on the mountains at night.

Not tried, because it needs a real phone: how the sounds sound on its loudspeaker, vibration, and the speed on a real
cheap Android phone.

## How to undo it

The redesign changes neither the server nor the database. To go back, revert its commit and push: progress, hearts, XP and
purchases stay as they are. Only what was learned in *Flashcards* and *Film Dictation* is not shown then; it stays on the
phone.
