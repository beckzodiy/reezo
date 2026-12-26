-- The private channel for students with Premium, see src/lib/channelStore.ts. Which channel it is stands in `meta`.

-- Who is in it, as far as the bot knows. It stays when an account is deleted, so that the bot still takes that person out
CREATE TABLE channel_members (
  userId TEXT PRIMARY KEY,                 -- 'tg-' and the number of Telegram, also of people who have no account
  since INTEGER NOT NULL                   -- when the bot has seen it, in milliseconds
);

-- When the bot has written to a student that Premium ends, so that it does so only once
CREATE TABLE premium_notes (
  userId TEXT NOT NULL,
  step INTEGER NOT NULL,                   -- how many days before the end, see src/lib/premiumTexts.ts
  sentAt INTEGER NOT NULL,                 -- in milliseconds
  PRIMARY KEY (userId, step)
);

-- 0 if the student has cancelled the subscription, or Telegram could not take the Stars for the next month
ALTER TABLE star_payments ADD COLUMN renews INTEGER NOT NULL DEFAULT 1;
