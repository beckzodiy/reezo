-- The level of English that the student has chosen: 0 is A1, 1 is A2 and 2 is B1. NULL until the app has asked
ALTER TABLE users ADD COLUMN englishLevel INTEGER;
-- The level from which the student wants to go on in the course. NULL for the place after the last finished lesson
ALTER TABLE users ADD COLUMN startLevel INTEGER;

-- Which student has brought whom. The rules are in src/lib/referrals.ts
CREATE TABLE IF NOT EXISTS referrals (
  userId TEXT PRIMARY KEY,               -- the new student. Nobody can be brought twice
  inviterId TEXT NOT NULL,
  createdAt INTEGER NOT NULL             -- in milliseconds
);
CREATE INDEX IF NOT EXISTS referrals_inviter ON referrals (inviterId);
