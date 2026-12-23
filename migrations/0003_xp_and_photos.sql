-- Telegram profile pictures
ALTER TABLE users ADD COLUMN photoUrl TEXT;

-- One row per reward. The primary key makes it impossible to earn the same one twice.
CREATE TABLE IF NOT EXISTS xp_events (
  userId TEXT NOT NULL,
  kind TEXT NOT NULL,   -- 'lesson' or 'bonus'
  ref TEXT NOT NULL,    -- the lesson id, or the day of the bonus
  xp INTEGER NOT NULL,
  day TEXT NOT NULL,    -- YYYY-MM-DD, Tashkent time
  PRIMARY KEY (userId, kind, ref)
);

CREATE INDEX IF NOT EXISTS idx_xp_events_day ON xp_events(day);

-- XP for lessons that were completed before this feature
INSERT OR IGNORE INTO xp_events (userId, kind, ref, xp, day)
SELECT users.id, 'lesson', json_each.value, 50, date('now', '+5 hours')
FROM users, json_each(coalesce(users.completedLessons, '[]'));
