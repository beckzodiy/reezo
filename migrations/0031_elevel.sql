-- ELEVEL, the new IELTS app: XP, streak, leagues, certificates, and what is bought with Stars. See src/lib/ielts/progress.ts

ALTER TABLE ielts_students ADD COLUMN league INTEGER NOT NULL DEFAULT 0;   -- 0 is Bronze and 4 is Diamond
ALTER TABLE ielts_students ADD COLUMN mockBand REAL;                       -- of the last mock exam, for finding a group
ALTER TABLE ielts_students ADD COLUMN reminds INTEGER NOT NULL DEFAULT 1;  -- 1 if the bot may remind of the streak
ALTER TABLE ielts_students ADD COLUMN remindedOn TEXT;                     -- the last day on which it did

-- Every exercise that counts. Its id makes sure that nothing counts twice. The trigger below does the sums
CREATE TABLE ielts_work (
  id TEXT PRIMARY KEY,                 -- like in ielts_results, or "mock-" with the id of the attempt
  userId TEXT NOT NULL,
  skill TEXT NOT NULL,                 -- listening, reading, writing, speaking or mock
  item TEXT NOT NULL,
  day TEXT NOT NULL,                   -- YYYY-MM-DD in Tashkent
  xp INTEGER NOT NULL,
  seconds INTEGER NOT NULL,
  right INTEGER NOT NULL,              -- 0 of 0 where nothing is right or wrong
  total INTEGER NOT NULL,
  createdAt INTEGER NOT NULL
);
CREATE INDEX idx_ielts_work_item ON ielts_work(userId, skill, item, day);

CREATE TABLE ielts_days (
  userId TEXT NOT NULL,
  day TEXT NOT NULL,
  done INTEGER NOT NULL DEFAULT 0,
  xp INTEGER NOT NULL DEFAULT 0,
  seconds INTEGER NOT NULL DEFAULT 0,
  right INTEGER NOT NULL DEFAULT 0,
  total INTEGER NOT NULL DEFAULT 0,
  PRIMARY KEY (userId, day)
) WITHOUT ROWID;

-- The place of a student in a group for one week. It comes with the first exercise of the week
CREATE TABLE ielts_seats (
  week TEXT NOT NULL,                  -- its Monday
  userId TEXT NOT NULL,
  league INTEGER NOT NULL,
  groupId TEXT NOT NULL,
  band REAL NOT NULL,                  -- groups are made of students of about the same level
  xp INTEGER NOT NULL DEFAULT 0,
  reachedAt INTEGER NOT NULL,          -- with the same XP, who had it first is higher
  place INTEGER,                       -- the next two are there when the week is over. 0 for a blocked account
  moved INTEGER NOT NULL DEFAULT 0,    -- 1 into the next league, -1 into the one below
  isSeen INTEGER NOT NULL DEFAULT 0,   -- 1 when the app has shown it
  isTold INTEGER NOT NULL DEFAULT 0,   -- 1 when the bot has told it
  PRIMARY KEY (week, userId)
) WITHOUT ROWID;
CREATE INDEX idx_ielts_seats_group ON ielts_seats(week, league, groupId);
CREATE INDEX idx_ielts_seats_open ON ielts_seats(week) WHERE place IS NULL;
CREATE INDEX idx_ielts_seats_news ON ielts_seats(userId) WHERE moved <> 0;
CREATE INDEX idx_ielts_seats_untold ON ielts_seats(week) WHERE moved = 1 AND isTold = 0;

CREATE TRIGGER ielts_work_insert AFTER INSERT ON ielts_work
BEGIN
  INSERT OR IGNORE INTO ielts_days (userId, day) VALUES (NEW.userId, NEW.day);
  UPDATE ielts_days SET done = done + 1, xp = xp + NEW.xp, seconds = seconds + NEW.seconds, right = right + NEW.right, total = total + NEW.total
    WHERE userId = NEW.userId AND day = NEW.day;
  UPDATE ielts_seats SET xp = xp + NEW.xp, reachedAt = NEW.createdAt
    WHERE week = date(NEW.day, '-6 days', 'weekday 1') AND userId = NEW.userId AND NEW.xp > 0;
END;

-- What is bought with Telegram Stars once, or comes with Premium
CREATE TABLE ielts_extras (
  id TEXT PRIMARY KEY,                 -- the id of the payment, or "premium-<student>-<month>-<number>"
  userId TEXT NOT NULL,
  kind TEXT NOT NULL,                  -- "mock" for one mock exam, or "freeze" for a day that the streak survives
  day TEXT NOT NULL,                   -- from then on it is there
  stars INTEGER NOT NULL,
  usedFor TEXT,                        -- the attempt, or the day that it has saved
  isRefunded INTEGER NOT NULL DEFAULT 0,
  createdAt INTEGER NOT NULL
);
CREATE INDEX idx_ielts_extras_user ON ielts_extras(userId);

-- What the page behind the QR code shows. It stays as it was given out
CREATE TABLE ielts_certificates (
  number TEXT PRIMARY KEY,
  attemptId TEXT NOT NULL UNIQUE,
  userId TEXT NOT NULL,
  name TEXT NOT NULL,
  bands TEXT NOT NULL,                 -- JSON, see CertificateBands
  takenAt INTEGER NOT NULL,
  createdAt INTEGER NOT NULL
);
CREATE INDEX idx_ielts_certificates_user ON ielts_certificates(userId);
