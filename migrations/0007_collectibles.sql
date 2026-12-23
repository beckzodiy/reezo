-- What the students have bought with QCOIN. The catalog is in src/lib/collectibles.ts.
-- The payment itself is a row of coin_events with kind 'purchase'.
CREATE TABLE IF NOT EXISTS collectibles (
  id TEXT PRIMARY KEY,           -- the collectible id: 12 letters and digits
  userId TEXT NOT NULL,          -- the owner
  item TEXT NOT NULL,            -- id in the catalog
  variant TEXT NOT NULL,         -- which color of it, for example
  number INTEGER NOT NULL,       -- 1 for the first one of this item that anybody bought
  quantity INTEGER NOT NULL,     -- more than 1 only for gifts, which are counted
  paid INTEGER NOT NULL,         -- QCOIN for all pieces together
  onProfile INTEGER NOT NULL DEFAULT 0, -- 1 if other students can see it
  hidden INTEGER NOT NULL DEFAULT 0,    -- 1 if nobody can see it, whatever onProfile says
  note TEXT NOT NULL DEFAULT '', -- the comment of the owner, which only the owner sees
  createdAt INTEGER NOT NULL     -- in milliseconds
);
CREATE UNIQUE INDEX IF NOT EXISTS collectibles_number ON collectibles (item, number);
CREATE INDEX IF NOT EXISTS collectibles_owner ON collectibles (userId);

-- Lets others open the public profile of a student without knowing the Telegram id
ALTER TABLE users ADD COLUMN publicId TEXT;
UPDATE users SET publicId = lower(hex(randomblob(8)));
CREATE UNIQUE INDEX users_publicId ON users (publicId);
