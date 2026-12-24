-- How students present themselves. A student without a row has not changed anything yet.
CREATE TABLE IF NOT EXISTS profiles (
  userId TEXT PRIMARY KEY,
  bio TEXT NOT NULL DEFAULT '',
  badge TEXT,                            -- this and the next three are only shown while Premium is active
  emoji TEXT,
  color TEXT,
  pattern TEXT,
  showPhoto INTEGER NOT NULL DEFAULT 1,  -- 1 if other students can see it
  showAwards INTEGER NOT NULL DEFAULT 1,
  showThings INTEGER NOT NULL DEFAULT 1
);

-- Pictures that students have uploaded, instead of the one of Telegram
CREATE TABLE IF NOT EXISTS photos (
  id TEXT PRIMARY KEY,                   -- part of the address, so every new picture has a new one
  userId TEXT NOT NULL UNIQUE,
  data BLOB NOT NULL                     -- a square JPEG, see src/lib/profile.ts
);

-- The devices on which somebody is logged in. A token is valid only as long as its session is here.
CREATE TABLE IF NOT EXISTS sessions (
  id TEXT PRIMARY KEY,
  userId TEXT NOT NULL,
  device TEXT NOT NULL,                  -- for example 'Samsung SM-A546E' or 'Chrome, Windows'
  inTelegram INTEGER NOT NULL,           -- 1 for the Mini App, 0 for the website
  lastSeen INTEGER NOT NULL,             -- in milliseconds, like the next one
  expiresAt INTEGER NOT NULL
);
CREATE INDEX IF NOT EXISTS sessions_user ON sessions (userId);
-- The Mini App logs in again whenever it is opened, but that is still the same device
CREATE UNIQUE INDEX IF NOT EXISTS sessions_telegram ON sessions (userId, device) WHERE inTelegram = 1;
