# Structure

```
Tab bar
├─ Asosiy (first page)
│  ├─ Bo'ta's greeting · hearts · way to the profile
│  ├─ 1 Kunlik missiyalar ──► map of the journey ──► lesson ──► result ──► map
│  │      └─ "Davom etish" starts the next lesson at once
│  ├─ 2 Reading · 3 Listening · 4 Speaking ──► list of exercises ──► exercise
│  ├─ 5 Mock Exam ──► our own exam, or IELTS Reading ──► what it is like ──► exam ──► result ──► answers
│  ├─ 6 Flashcards ──► decks ──► cards
│  ├─ 7 Film Dictation ──► scenes ──► dictation
│  ├─ Yana mashqlar: old mistakes · Writing · Video
│  ├─ Bugun: daily goal · streak · tree · chests · bonus
│  └─ Haftalik natija: this week · all XP ──► Reyting
├─ Reyting    week, month, all time · search
├─ Daraxt     the life tree
├─ Market     shop, own things, rewards
└─ Profil     who I am ► what I have learned ► rewards ► my page ► learning ► what I have ► settings
```

Before all that, once: the introduction, and then the question *Ingliz tilini qanchalik bilasiz?*

## The main ways

**Learn something now.** Open the app → *Davom etish* → lesson. Two taps, as before.

**Look at the journey.** *Kunlik missiyalar* → the map opens at the next mission → tap on its tile → lesson → back on the
map, the tile is laid and the next one opens. Without hearts, the sheet with the hearts opens instead, as before.

**Start at the right level.** First opening → introduction → one of the five levels → the first page offers its first
mission. Who has already begun and chooses another level is asked once more: go on here, or at the new level. *Profil* →
*Ingliz tili darajam* opens the same question again, and so does the last button in the list of the regions. The first page
and the map show this level alone, so nobody has to look for it.

**Get Premium for friends.** Last row of the first page, *Profil*, *QOODUQ Premium* or the sheet of the empty hearts →
*Do'stlarni taklif qilish* → send the link → the seventh new friend switches a week on, and Bo'ta writes it.

**Go somewhere else on the map.** Button with level and region at the top → list of the regions of the level with their
progress → tap. Locked regions can be looked at, but not played.

**Practise words.** *Flashcards* → deck of a unit → see, remember, turn → *Bilaman* or *Takrorlayman*. What is not known
comes again until it is.

**Train the ear.** *Film Dictation* → scene → hear a line as often as wanted, also slowly → write → see word by word what
was right → at the end the whole conversation.

**Prepare for IELTS.** *Mock Exam* → *IELTS Reading* → test: three texts, 40 questions, 60 minutes → band → every answer
with the sentence that proves it. The same texts stand in *Reading*, one at a time, without a clock and with meanings.

## Decisions

- IELTS texts and questions are our own (`src/lib/skills/ielts`). Nothing is copied from books with tests.
- The answers of an unfinished IELTS test stay on the phone. Its clock goes on, as in a real exam.
- The map does not open by itself. The first page stays the way in, the map has one job.
- One way for each thing: what the tab bar leads to has no second card on the first page.
- Flashcards and scenes are all open from the start, like the other exercises.
- What a student knows in *Flashcards* stays on the phone (`localStorage`). The server only learns that a deck or a scene is
  finished, gives XP for it, and keeps the best result of a scene.
