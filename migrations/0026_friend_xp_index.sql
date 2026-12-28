-- After every lesson of an invited student the trigger friend_xp read what all students had done on that day. With this index it
-- reads only the day of the friends. The database would not choose the index by itself, but CROSS JOIN makes it begin with the
-- friends. Apart from that the trigger is the one of 0022_growing_bonus.sql and gives the same XP.
CREATE INDEX idx_xp_events_user_day ON xp_events(userId, day);
DROP TRIGGER friend_xp;
CREATE TRIGGER friend_xp AFTER INSERT ON xp_events
WHEN NEW.kind <> 'friends' AND EXISTS (SELECT 1 FROM referrals WHERE userId = NEW.userId)
BEGIN
  INSERT OR IGNORE INTO xp_events (userId, kind, ref, xp, day)
    SELECT inviterId, 'friends', NEW.day, 0, NEW.day FROM referrals WHERE userId = NEW.userId;
  UPDATE xp_events SET xp = (
    SELECT CAST(max(0, sum(e.xp)) / 7 AS INTEGER) FROM referrals r CROSS JOIN xp_events e ON e.userId = r.userId
    WHERE r.inviterId = xp_events.userId AND e.day = NEW.day AND e.kind <> 'friends'
  )
  WHERE kind = 'friends' AND ref = NEW.day AND userId = (SELECT inviterId FROM referrals WHERE userId = NEW.userId);
END;
