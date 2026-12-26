-- Students whom the bot can't write to: 'blocked' if they have blocked it, 'closed' if there is no chat with it (they have
-- never started it, or their Telegram account is gone). A row goes away as soon as the bot hears of the student again.
CREATE TABLE unreachable (
  userId TEXT PRIMARY KEY,
  reason TEXT NOT NULL CHECK (reason IN ('blocked', 'closed')),
  since INTEGER NOT NULL
) WITHOUT ROWID;

-- What admins have sent to all students
CREATE TABLE broadcasts (
  id TEXT PRIMARY KEY,
  adminId TEXT NOT NULL,
  text TEXT NOT NULL,
  -- The words on the button, or NULL without one. It opens the link, or the Mini App if there is none
  button TEXT,
  link TEXT,
  createdAt INTEGER NOT NULL,
  finishedAt INTEGER,
  -- Why Telegram did not take the message
  problem TEXT
) WITHOUT ROWID;

-- Whom it is for. 'missed' if nobody knows whether it has arrived
CREATE TABLE broadcast_receivers (
  broadcastId TEXT NOT NULL,
  userId TEXT NOT NULL,
  state TEXT NOT NULL DEFAULT 'waiting' CHECK (state IN ('waiting', 'sending', 'sent', 'blocked', 'closed', 'missed')),
  PRIMARY KEY (broadcastId, userId)
) WITHOUT ROWID;

-- The daily task to post the video as a story, one row for every student and day (Tashkent time)
CREATE TABLE stories (
  userId TEXT NOT NULL,
  day TEXT NOT NULL,
  -- When the student has pressed the button in the app for the last time
  startedAt INTEGER NOT NULL,
  -- Both are NULL until the bot has seen the story: its number, and that of the message about it
  storyId INTEGER,
  messageId INTEGER,
  -- 'started', then 'seen', and in the end 'stayed', 'deleted', or 'unchecked' if the bot could not look
  state TEXT NOT NULL DEFAULT 'started' CHECK (state IN ('started', 'seen', 'stayed', 'deleted', 'unchecked')),
  -- How often the bot has looked whether it is still there, and what Telegram has answered
  checks INTEGER NOT NULL DEFAULT 0,
  note TEXT NOT NULL DEFAULT '',
  PRIMARY KEY (userId, day)
) WITHOUT ROWID;
