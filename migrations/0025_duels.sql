-- Two students compete for a week, see src/lib/duelStore.ts
CREATE TABLE duels (
  id TEXT PRIMARY KEY,                     -- also in the link that is sent to a friend, so nobody can guess it
  state TEXT NOT NULL DEFAULT 'open',      -- open, running, done, declined by the friend or cancelled by the caller
  callerId TEXT NOT NULL,
  friendId TEXT,                           -- NULL in a link until somebody has accepted it
  createdAt INTEGER NOT NULL,              -- in milliseconds, like the others
  startedAt INTEGER,
  endsAt INTEGER,
  callerXp INTEGER NOT NULL DEFAULT 0,     -- what they have earned by learning since then
  friendXp INTEGER NOT NULL DEFAULT 0,
  callerSeen INTEGER NOT NULL DEFAULT 0,   -- 1 as soon as this student has seen the result
  friendSeen INTEGER NOT NULL DEFAULT 0,
  isLastDayTold INTEGER NOT NULL DEFAULT 0 -- the bot has written to both that only a day is left
);
CREATE INDEX idx_duels_caller ON duels(callerId);
CREATE INDEX idx_duels_friend ON duels(friendId);
-- For the timer, which asks every ten minutes
CREATE INDEX idx_duels_running ON duels(endsAt) WHERE state = 'running';

-- The database counts by itself, so that nobody has to add up all events of two students each time that the app opens. Only
-- learning counts, like IS_LEARNING in src/lib/xp.ts: otherwise Premium would win by its bonus alone
CREATE TRIGGER duel_xp AFTER INSERT ON xp_events
WHEN NEW.xp > 0 AND NEW.kind NOT IN ('bonus', 'story', 'channel', 'friends')
BEGIN
  UPDATE duels SET callerXp = callerXp + NEW.xp
    WHERE callerId = NEW.userId AND state = 'running' AND endsAt > unixepoch() * 1000;
  UPDATE duels SET friendXp = friendXp + NEW.xp
    WHERE friendId = NEW.userId AND state = 'running' AND endsAt > unixepoch() * 1000;
END;
