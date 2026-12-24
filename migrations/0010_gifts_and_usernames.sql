-- Premium that an admin has given to a student
CREATE TABLE IF NOT EXISTS premium_gifts (
  id TEXT PRIMARY KEY,
  userId TEXT NOT NULL,
  giver TEXT NOT NULL,                   -- the name that the student sees
  message TEXT NOT NULL DEFAULT '',
  adminId TEXT NOT NULL,                 -- who has given it
  createdAt INTEGER NOT NULL,            -- in milliseconds, like the last two
  expiresAt TEXT NOT NULL,               -- written as in star_payments
  endedAt INTEGER,                       -- if an admin has turned it off
  seenAt INTEGER                         -- when the student has opened it
);
CREATE INDEX IF NOT EXISTS premium_gifts_user ON premium_gifts (userId);

-- Everything that gives Premium. Somebody has it as long as one row has not expired. What was paid for has no giver
CREATE VIEW IF NOT EXISTS premium AS
  SELECT userId, expiresAt, NULL AS giver FROM star_payments WHERE refunded = 0
  UNION ALL
  SELECT userId, expiresAt, giver FROM premium_gifts WHERE endedAt IS NULL;

-- 1 until the student has seen what Premium brings. The payments that renew it by themselves stay 0
ALTER TABLE star_payments ADD COLUMN isNew INTEGER NOT NULL DEFAULT 0;

-- When the student has seen the introduction to the app, in milliseconds
ALTER TABLE users ADD COLUMN welcomedAt INTEGER;

-- 1 for admins who may appoint other admins, and whom nobody can block, delete or dismiss
ALTER TABLE users ADD COLUMN isOwner INTEGER NOT NULL DEFAULT 0;
UPDATE users SET isOwner = 1 WHERE id = 'admin-1';

-- The names by which students find each other. The rules are in src/lib/usernames.ts.
-- They have nothing to do with users.username, which is the login.
CREATE TABLE IF NOT EXISTS usernames (
  name TEXT PRIMARY KEY,                 -- small letters, without @
  userId TEXT,                           -- NULL as long as an admin offers it for sale
  kind TEXT NOT NULL,                    -- 'free' for the first one, 'extra' if it was bought, 'special' if an admin has made it
  price INTEGER NOT NULL DEFAULT 0,      -- in QCOIN
  isMain INTEGER NOT NULL DEFAULT 0,     -- 1 for the one that is shown next to the student
  createdAt INTEGER NOT NULL             -- in milliseconds
);
CREATE INDEX IF NOT EXISTS usernames_user ON usernames (userId);
CREATE UNIQUE INDEX IF NOT EXISTS usernames_free ON usernames (userId) WHERE kind = 'free';
CREATE UNIQUE INDEX IF NOT EXISTS usernames_main ON usernames (userId) WHERE isMain = 1;
