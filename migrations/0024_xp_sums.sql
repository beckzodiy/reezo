-- What every student has earned on a day, in a week, in a month and in all, for the ranking. It used to add up all of xp_events
-- each time that somebody looked at it, and on 27 December 2026 that used up the rows that D1 reads for free in a day. The
-- database keeps the sums right by itself, and reading them does not get more with the time.
CREATE TABLE xp_sums (
  period TEXT NOT NULL,                    -- day, week, month or all
  start TEXT NOT NULL,                     -- its first day like in src/lib/periods.ts: weeks begin on Monday. '' for all
  userId TEXT NOT NULL,
  xp REAL NOT NULL,
  PRIMARY KEY (period, start, userId)
) WITHOUT ROWID;

CREATE TRIGGER xp_sums_insert AFTER INSERT ON xp_events
BEGIN
  INSERT OR IGNORE INTO xp_sums (period, start, userId, xp) VALUES
    ('day', NEW.day, NEW.userId, 0),
    ('week', date(NEW.day, '-6 days', 'weekday 1'), NEW.userId, 0),
    ('month', substr(NEW.day, 1, 7) || '-01', NEW.userId, 0),
    ('all', '', NEW.userId, 0);
  UPDATE xp_sums SET xp = xp + NEW.xp WHERE period = 'day' AND start = NEW.day AND userId = NEW.userId;
  UPDATE xp_sums SET xp = xp + NEW.xp WHERE period = 'week' AND start = date(NEW.day, '-6 days', 'weekday 1') AND userId = NEW.userId;
  UPDATE xp_sums SET xp = xp + NEW.xp WHERE period = 'month' AND start = substr(NEW.day, 1, 7) || '-01' AND userId = NEW.userId;
  UPDATE xp_sums SET xp = xp + NEW.xp WHERE period = 'all' AND start = '' AND userId = NEW.userId;
END;

-- The XP of invited friends grows during the day, see 0022_growing_bonus.sql
CREATE TRIGGER xp_sums_update AFTER UPDATE OF xp ON xp_events WHEN NEW.xp <> OLD.xp
BEGIN
  UPDATE xp_sums SET xp = xp + NEW.xp - OLD.xp WHERE period = 'day' AND start = NEW.day AND userId = NEW.userId;
  UPDATE xp_sums SET xp = xp + NEW.xp - OLD.xp WHERE period = 'week' AND start = date(NEW.day, '-6 days', 'weekday 1') AND userId = NEW.userId;
  UPDATE xp_sums SET xp = xp + NEW.xp - OLD.xp WHERE period = 'month' AND start = substr(NEW.day, 1, 7) || '-01' AND userId = NEW.userId;
  UPDATE xp_sums SET xp = xp + NEW.xp - OLD.xp WHERE period = 'all' AND start = '' AND userId = NEW.userId;
END;

CREATE TRIGGER xp_sums_delete AFTER DELETE ON xp_events
BEGIN
  UPDATE xp_sums SET xp = xp - OLD.xp WHERE period = 'day' AND start = OLD.day AND userId = OLD.userId;
  UPDATE xp_sums SET xp = xp - OLD.xp WHERE period = 'week' AND start = date(OLD.day, '-6 days', 'weekday 1') AND userId = OLD.userId;
  UPDATE xp_sums SET xp = xp - OLD.xp WHERE period = 'month' AND start = substr(OLD.day, 1, 7) || '-01' AND userId = OLD.userId;
  UPDATE xp_sums SET xp = xp - OLD.xp WHERE period = 'all' AND start = '' AND userId = OLD.userId;
END;

-- After the triggers, so that nothing is missed that is earned meanwhile. It can also be run again at any time
INSERT OR REPLACE INTO xp_sums (period, start, userId, xp)
  SELECT 'day', day, userId, sum(xp) FROM xp_events GROUP BY 2, 3
  UNION ALL SELECT 'week', date(day, '-6 days', 'weekday 1'), userId, sum(xp) FROM xp_events GROUP BY 2, 3
  UNION ALL SELECT 'month', substr(day, 1, 7) || '-01', userId, sum(xp) FROM xp_events GROUP BY 2, 3
  UNION ALL SELECT 'all', '', userId, sum(xp) FROM xp_events GROUP BY 2, 3;
