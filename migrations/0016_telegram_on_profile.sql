-- The username in Telegram, without @. Set again at every login, because it can change. Null if there is none.
ALTER TABLE users ADD COLUMN telegram TEXT;
-- 1 if others can open the Telegram profile from the one of the student. Nobody could agree to that before, so it is off.
ALTER TABLE profiles ADD COLUMN showTelegram INTEGER NOT NULL DEFAULT 0;
-- 0 if the profile cannot be opened from the ranking or found by its username
ALTER TABLE profiles ADD COLUMN findable INTEGER NOT NULL DEFAULT 1;
