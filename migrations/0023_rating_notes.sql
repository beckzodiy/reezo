-- The notes over the first three places of the ranking, see src/lib/ratingNoteStore.ts
CREATE TABLE rating_notes (
  id TEXT PRIMARY KEY,                     -- a new one for every new text, so that reactions belong to what was read
  period TEXT NOT NULL,                    -- week, month or all
  start TEXT NOT NULL,                     -- the first day of that week or month, '' for all
  userId TEXT NOT NULL,
  text TEXT,                               -- NULL if an admin has removed it
  channel TEXT,                            -- the username of the Telegram channel in the text, without the @
  channelTitle TEXT,
  createdAt INTEGER NOT NULL,              -- in milliseconds. When it was removed, if it was
  UNIQUE (period, userId)
);

CREATE TABLE rating_note_reactions (
  noteId TEXT NOT NULL,
  userId TEXT NOT NULL,
  kind TEXT NOT NULL,                      -- heart, fire or star
  PRIMARY KEY (noteId, userId)
);

-- How often somebody has tried to write today, because every try costs a question to the AI
CREATE TABLE rating_note_tries (
  userId TEXT PRIMARY KEY,
  day TEXT NOT NULL,
  tries INTEGER NOT NULL
);
