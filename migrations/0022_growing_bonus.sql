-- The daily bonus grows by half an XP with every day of the streak, so there are halves in xp_events now. One of every seven
-- XP of invited friends (0019_friend_xp.sql) stays a whole number: before, that came by itself from dividing whole numbers.
DROP TRIGGER friend_xp;
CREATE TRIGGER friend_xp AFTER INSERT ON xp_events
WHEN NEW.kind <> 'friends' AND EXISTS (SELECT 1 FROM referrals WHERE userId = NEW.userId)
BEGIN
  INSERT OR IGNORE INTO xp_events (userId, kind, ref, xp, day)
    SELECT inviterId, 'friends', NEW.day, 0, NEW.day FROM referrals WHERE userId = NEW.userId;
  UPDATE xp_events SET xp = (
    SELECT CAST(max(0, sum(e.xp)) / 7 AS INTEGER) FROM referrals r JOIN xp_events e ON e.userId = r.userId
    WHERE r.inviterId = xp_events.userId AND e.day = NEW.day AND e.kind <> 'friends'
  )
  WHERE kind = 'friends' AND ref = NEW.day AND userId = (SELECT inviterId FROM referrals WHERE userId = NEW.userId);
END;
