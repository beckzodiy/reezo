-- The word that the bot asks every morning, see src/lib/wordQuizStore.ts. One row for each student, about the last word
CREATE TABLE word_quiz (
  userId TEXT PRIMARY KEY,
  day TEXT NOT NULL,                       -- YYYY-MM-DD in Tashkent, on which the last word was sent
  pick INTEGER,                            -- which of the four meanings was tapped, NULL as long as there is no answer
  missed INTEGER NOT NULL DEFAULT 1,       -- how many words in a row had no answer when this one came, with this one
  streak INTEGER NOT NULL DEFAULT 0        -- how many words in a row were answered
);

-- The game that the bot plays after /wordle, see src/lib/wordleStore.ts. One row for each student, about the last game
CREATE TABLE wordle (
  userId TEXT PRIMARY KEY,
  day TEXT NOT NULL,                       -- YYYY-MM-DD in Tashkent
  word TEXT NOT NULL,                      -- kept here, so that a release does not change a game that is going on
  guesses TEXT NOT NULL DEFAULT '',        -- with spaces between them
  message INTEGER                          -- number of the message with the newest widget of the game
);

-- Who can see the widgets of the bot, see src/lib/widgets.ts. No row: nobody knows yet
CREATE TABLE widget_views (
  userId TEXT PRIMARY KEY,
  plainUntil TEXT                          -- YYYY-MM-DD: the app showed no widget, so plain messages until then. NULL: it does
);
