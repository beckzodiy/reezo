# Audit: what was there, and what stays

Made on 25 December 2026 from the code of the live version (`661e225`), before anything was changed.

## What the app has

| Part | State before | Kept |
| --- | --- | --- |
| Course: 3 levels, 30 units, 150 lessons, 658 words | list of units with round keys (`CourseView`) | all lessons, texts, order, answers, scores. New: they are shown on a map |
| Reading, Listening, Writing, Speaking (8 each) | six small tiles on the first page | unchanged, they open from larger cards |
| Mock Exam | one of the tiles | unchanged |
| Video lessons | one of the tiles | unchanged, further down |
| Old mistakes | card on the first page | unchanged, further down |
| **Flashcards**, **Film Dictation** | **did not exist** | new, see below |
| Hearts, XP, QCOIN, streak with shields, daily goal, bonus, chests | on the first page and in sheets | same values, same rules |
| Life tree in 3D, warehouse, harvest | tab *Daraxt* | unchanged |
| Market and collection | tab *Market* | unchanged |
| Ranking by week, month, all time | tab *Reyting* | unchanged |
| Profile with 25 screens, usernames, Premium, administration | tab *Profil* | every row is still there, in a new order |
| Bo'ta: 27 movements with sounds | everywhere | unchanged, see [bota.md](bota.md) |
| Bot, reminders, Telegram Stars | server | not touched |

On 29 December 2026 the app became simpler: the life tree, chests, QCOIN, the market and the class battle are gone, and the map
is the first page. This document tells what the redesign of 25 December found; how it is now stands in [structure.md](structure.md).

## Must not change

- [x] `src/lib/course/**`, `src/lib/skills/{reading,listening,writing,speaking,exam}*`: questions, answers, order
- [x] `src/lib/exercises.ts`: how exercises are made and checked
- [x] `src/lib/{hearts,xp,streak,rewards,garden,gifts,premium}.ts`: rules and numbers
- [x] `src/app/api/**`, `functions/**`, `migrations/**`: server and database. This redesign needs no migration
- [x] ids of lessons, rewards and things, because results in the database refer to them
- [x] accounts, history, results
- [x] `public/bota/**`, `src/components/tg/bota/**`, `scripts/bota/**`
- [x] `public/course/**`, `public/skills/**`: recordings

To check:

```sh
git diff --stat 661e225 -- src/lib/course src/lib/course.ts src/lib/exercises.ts src/lib/hearts.ts src/lib/xp.ts src/lib/streak.ts \
  src/lib/rewards.ts src/lib/garden.ts src/lib/gifts.ts src/lib/premium.ts src/app/api migrations \
  public/bota src/components/tg/bota scripts/bota public/course public/skills
```

For the redesign of 25 December this printed nothing. What was added later was asked for: the IELTS tests, and on
26 December new units, the question about the level of English and invitations (server and database).

## Where the brief and the app did not agree

| Brief | App | What was done |
| --- | --- | --- |
| Flashcards and Film Dictation are "working exercises" that must be kept | They never existed | Asked. Answer: build both. They are made from texts and recordings that are already in the app, stay on the phone, give no XP and cost no hearts, so no rule and no table had to change. (Since 27 December 2026 both give XP, because the owner wished it) |
| Film Dictation | There are no films with rights that are cleared | The eight recorded conversations are shown as scenes. Real clips can be added when there are rights for them |
| Reference pictures | Were not in the document | Asked. Answer: go on without them |
| New sounds for rewards and finished missions; Bo'ta's sounds stay | Both would be heard at the same time | Asked. Answer: Bo'ta's sounds stay. The app is silent where Bo'ta is heard |
| Streak and statistics are secondary | They stood at the top, with a warning when the streak is in danger | They moved down. The warning stays at the top, because it is what Bo'ta says there |
| Seven sections first | Writing, Video and *old mistakes* are not among the seven | They stand right below, as smaller rows. Nothing was removed |
| Diamonds and XP each have a symbol | There are no diamonds to earn. A diamond emoji stood for XP at the end of a lesson, and a diamond is one of the 13 rewards and a gift in the Market | XP got a symbol of its own, the star with eight points. The diamond was drawn anew as the reward and gift. QCOIN keeps its coin. No new currency |
| 150 "tests/tasks" | 150 lessons of the course, 30 of them tests at the end of a unit | These are the missions |
| "Daily" missions | Lessons are not bound to a day; the daily goal counts XP | The name is only a name. The daily goal is unchanged |
