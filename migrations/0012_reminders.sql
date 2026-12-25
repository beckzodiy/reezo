-- 0 if the bot may not write to the student who stays away
ALTER TABLE profiles ADD COLUMN reminders INTEGER NOT NULL DEFAULT 1;

-- The last reminder that the bot has sent to every student. The rules are in src/lib/reminders.ts.
CREATE TABLE IF NOT EXISTS reminders (
  userId TEXT PRIMARY KEY,
  day TEXT NOT NULL,           -- YYYY-MM-DD, Tashkent time
  step INTEGER NOT NULL        -- after how many days without learning
);
