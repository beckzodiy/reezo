-- Classes compete every week, see src/lib/classStore.ts
CREATE TABLE classes (
  id TEXT PRIMARY KEY,                     -- also in the link that is sent to classmates, so nobody can guess it
  name TEXT NOT NULL,
  creatorId TEXT NOT NULL,
  createdAt INTEGER NOT NULL,              -- in milliseconds, like the others
  members INTEGER NOT NULL DEFAULT 0       -- kept right by the triggers below
);
CREATE INDEX idx_classes_creator ON classes(creatorId, createdAt);

-- Everybody is in one class at a time. Whoever has been in it the longest looks after it
CREATE TABLE class_members (
  userId TEXT PRIMARY KEY,
  classId TEXT NOT NULL,
  joinedAt INTEGER NOT NULL
);
CREATE INDEX idx_class_members_class ON class_members(classId, joinedAt);

-- What a class has earned in a week. Weeks are named after their Monday, as in xp_sums
CREATE TABLE class_weeks (
  week TEXT NOT NULL,
  classId TEXT NOT NULL,
  xp INTEGER NOT NULL DEFAULT 0,
  learners INTEGER NOT NULL DEFAULT 0,     -- how many have earned something
  isWinner INTEGER NOT NULL DEFAULT 0,
  PRIMARY KEY (week, classId)
) WITHOUT ROWID;
CREATE INDEX idx_class_weeks_winner ON class_weeks(week) WHERE isWinner = 1;

-- And what each student has given to it. It stays with the class when the student leaves
CREATE TABLE class_xp (
  week TEXT NOT NULL,
  classId TEXT NOT NULL,
  userId TEXT NOT NULL,
  xp INTEGER NOT NULL DEFAULT 0,
  isTold INTEGER NOT NULL DEFAULT 0,       -- the bot has written about the prize
  PRIMARY KEY (week, classId, userId)
) WITHOUT ROWID;

CREATE TRIGGER class_joined AFTER INSERT ON class_members
BEGIN
  UPDATE classes SET members = members + 1 WHERE id = NEW.classId;
END;
CREATE TRIGGER class_left AFTER DELETE ON class_members
BEGIN
  UPDATE classes SET members = members - 1 WHERE id = OLD.classId;
END;

CREATE TRIGGER class_learner AFTER INSERT ON class_xp
BEGIN
  UPDATE class_weeks SET learners = learners + 1 WHERE week = NEW.week AND classId = NEW.classId;
END;

-- The database counts by itself, so that nobody has to add up what a whole class has done. Only learning counts, as in duels
CREATE TRIGGER class_points AFTER INSERT ON xp_events
WHEN NEW.xp > 0 AND NEW.kind NOT IN ('bonus', 'story', 'channel', 'friends') AND EXISTS (SELECT 1 FROM class_members WHERE userId = NEW.userId)
BEGIN
  INSERT OR IGNORE INTO class_weeks (week, classId)
    SELECT date(NEW.day, '-6 days', 'weekday 1'), classId FROM class_members WHERE userId = NEW.userId;
  INSERT OR IGNORE INTO class_xp (week, classId, userId)
    SELECT date(NEW.day, '-6 days', 'weekday 1'), classId, userId FROM class_members WHERE userId = NEW.userId;
  UPDATE class_xp SET xp = xp + NEW.xp
    WHERE week = date(NEW.day, '-6 days', 'weekday 1') AND classId = (SELECT classId FROM class_members WHERE userId = NEW.userId) AND userId = NEW.userId;
  UPDATE class_weeks SET xp = xp + NEW.xp
    WHERE week = date(NEW.day, '-6 days', 'weekday 1') AND classId = (SELECT classId FROM class_members WHERE userId = NEW.userId);
END;
