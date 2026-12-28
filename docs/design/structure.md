# Structure

```
Tab bar
├─ Asosiy (first page)
│  ├─ Bo'ta's greeting · hearts · way to the profile
│  ├─ 1 Kunlik missiyalar ──► map of the journey ──► lesson ──► result ──► map
│  │      └─ "Davom etish" starts the next lesson at once
│  ├─ Duel with a friend: score · invitation ──► duel
│  ├─ Class: XP of this week ──► class battle: own class · classmates · ranking of the classes
│  ├─ 2 Reading · 3 Listening · 4 Speaking ──► list of exercises ──► exercise
│  ├─ 5 Mock Exam ──► the IELTS mock exam (without tab bar): locked · rules · results
│  │      ├─ exam ──► get ready ──► sound ──► rules ──► Listening ──► Reading ──► Writing ──► Speaking
│  │      └─ Mashq testlari ──► our own exam, or IELTS Reading ──► exam ──► result ──► answers
│  ├─ 6 Flashcards ──► decks ──► cards
│  ├─ 7 Film Dictation ──► scenes ──► dictation
│  ├─ Yana mashqlar: old mistakes · Writing · Video
│  ├─ Bugun: daily goal · streak · tree · chests · bonus · open channel · story
│  └─ Haftalik natija: this week · all XP ──► Reyting
├─ Reyting    week, month, all time · notes of the first three · picture to share for the first ten · search
├─ Daraxt     the life tree
├─ Market     shop, own things, rewards
└─ Profil     who I am ► what I have learned ► rewards ► my page ► learning ► what I have ► settings
```

Before all that, once: one page of welcome, the question *Ingliz tilini qanchalik bilasiz?*, and a very short first lesson.

## The main ways

**Learn something now.** Open the app → *Davom etish* → lesson. Two taps, as before.

**Look at the journey.** *Kunlik missiyalar* → the map opens at the next mission → tap on its tile → lesson → back on the
map, the tile is laid and the next one opens. Without hearts, the sheet with the hearts opens instead, as before.

**Start.** First opening → *Boshlash* → one of the five levels → *Birinchi darsni boshlash* → five exercises, without a page
before them and without hearts → result → the page of the day → *Keyingi dars*, or the first page. Whoever has learned nothing yet
gets into this lesson every time the app opens, unless a link or a button of the bot leads somewhere else.

Telegram's window asks once whether the bot may write: with *Birinchi darsni boshlash*, or for older students at the page of
the day. The lesson never waits for the answer.

**Come back.** The first lesson of a day ends with the page of the day: the streak, and what waits tomorrow. On the first page
the bonus of the day lies under Bo'ta's greeting until it is taken. The end of every lesson leads into the next one.

**Go to another level.** Who has already begun and chooses another level is asked once more: go on here, or at the new
level. *Profil* → *Ingliz tili darajam* opens the question again, and so does the last button in the list of the regions. The
first page and the map show this level alone, so nobody has to look for it.

**Get Premium for friends.** Last row of the first page, *Profil*, *QOODUQ Premium* or the sheet of the empty hearts →
*Do'stlarni taklif qilish* → send the link → the first new friend brings QCOIN, the third one three days and the seventh one a week,
and Bo'ta writes it. The friend sees an own gift at the end of the first lesson.

**Compete with a friend.** Card under the missions, or *Duelga chaqirish* on a profile → send the link, or invite the student → the
friend presses *Qabul qilish* → the score stands on the first page for seven days → *Natijani ko'rish* → *Revansh*. Whoever is
new answers the question for the level first, then sees the invitation, and *Dars qilish* there opens the very short first
lesson. The card is not shown to whoever has learned nothing yet, unless somebody has invited them.

**Compete with the class.** Card under the duel → name of the class → *Sinfdoshlarni chaqirish* → a classmate presses *Start* and
*Sinfni ochish* → *Qo'shilish*. From five learners on, the class stands in the ranking of the week. The card is not shown to
whoever has learned nothing yet, unless they are in a class.

**Show a result.** The row over the podium (first ten), a marked mock exam, the streak from three days on, or *Natijam bilan rasm* below the
own link → the picture → *Hikoyaga qo'yish* or *Do'stga yuborish*. The code on it is the own invitation.

**Come through a friend.** Link or QR code → chat with the bot → *Start* → Bo'ta waves, and the bot says who has sent it →
*Ilovani ochish*, *Profilni ochish* for the link of a profile, *Duelni ochish* for a duel, or *Sinfni ochish* for a class. So the bot can write to whoever comes, which it can't if a
link opens the app at once.

**Go somewhere else on the map.** Button with level and region at the top → list of the regions of the level with their
progress → tap. Locked regions can be looked at, but not played.

**Practise words.** *Flashcards* → deck of a unit → see, remember, turn → *Bilaman* or *Takrorlayman*. What is not known
comes again until it is.

**Train the ear.** *Film Dictation* → scene → hear a line as often as wanted, also slowly → write → see word by word what
was right → at the end the whole conversation.

**Take the IELTS mock exam.** *Mock Exam* → with two friends or Premium: *Imtihonga kirish* → recording is loaded, sound is
checked, rules are agreed to → the clock starts and nothing else is seen until Writing is over → Speaking at once or within
seven days → the AI marks it within minutes, with a comment → the bot tells the band. It is quiet on purpose: English like the real papers, no Bo'ta, no
XP, no hearts, no colours that jump. Only what warns or forbids is in Uzbek. Whoever leaves is banned for a week, then for a month.

**Mark a mock exam** that the AI could not mark for more than a day. Teachers and admins: message of the bot, or *Profil* → *IELTS tekshirish* → text or voice of a number
without a name → four criteria, with what each mark means → note → save.

**Prepare for IELTS.** *Mock Exam* → *Mashq testlari* → *IELTS Reading* → test: three texts, 40 questions, 60 minutes → band → every answer
with the sentence that proves it. The same texts stand in *Reading*, one at a time, without a clock and with meanings.

## Decisions

- IELTS texts and questions are our own (`src/lib/skills/ielts`). Nothing is copied from books with tests.
- The answers of an unfinished IELTS test stay on the phone. Its clock goes on, as in a real exam.
- The map does not open by itself. The first page stays the way in, the map has one job.
- In a duel nobody can lose anything: no QCOIN are staked, because many students are children. Only learning counts, so that
  Premium does not win by its bonus. The same is true for classes, and a prize needs own XP for the class.
- One way for each thing: what the tab bar leads to has no second card on the first page.
- Flashcards and scenes are all open from the start, like the other exercises.
- What a student knows in *Flashcards* stays on the phone (`localStorage`). The server only learns that a deck or a scene is
  finished, gives XP for it, and keeps the best result of a scene.
