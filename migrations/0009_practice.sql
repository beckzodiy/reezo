-- The best result of each finished lesson and exercise
CREATE TABLE IF NOT EXISTS scores (
  userId TEXT NOT NULL,
  ref TEXT NOT NULL,           -- id of the lesson or exercise
  score INTEGER NOT NULL,      -- in percent
  PRIMARY KEY (userId, ref)
);

-- Words and sentences of the course that were answered wrong, until they are practiced
CREATE TABLE IF NOT EXISTS mistakes (
  userId TEXT NOT NULL,
  item TEXT NOT NULL,          -- name of its recording, see toFileName() in src/lib/exercises.ts
  createdAt INTEGER NOT NULL,  -- in milliseconds
  PRIMARY KEY (userId, item)
);

-- Each one saves a streak on a missed day. The rules are in src/lib/streak.ts.
-- The payment is a row of coin_events with kind 'shield' and the same id.
CREATE TABLE IF NOT EXISTS shields (
  userId TEXT NOT NULL,
  id TEXT NOT NULL,
  day TEXT NOT NULL,           -- on which it was bought: YYYY-MM-DD, Tashkent time
  usedFor TEXT,                -- the missed day, or NULL as long as it is not used
  PRIMARY KEY (userId, id)
);
CREATE UNIQUE INDEX IF NOT EXISTS shields_usedFor ON shields (userId, usedFor);

-- Rewards that the student has already been congratulated on
CREATE TABLE IF NOT EXISTS rewards_seen (
  userId TEXT NOT NULL,
  reward TEXT NOT NULL,        -- id in src/lib/rewards.ts
  createdAt INTEGER NOT NULL,  -- in milliseconds
  PRIMARY KEY (userId, reward)
);

-- XP that the student wants to earn every day
ALTER TABLE profiles ADD COLUMN goal INTEGER NOT NULL DEFAULT 50;
