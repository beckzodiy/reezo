-- Whoever has brought a friend gets one of every seven XP that the friend earns, see src/lib/referrals.ts. It is a row of
-- the kind 'friends' for every day. The database adds it up itself, because XP are written in many places. What comes from
-- friends is left out, so nobody gets XP for the friends of friends. It begins with the day on which this file is applied.
CREATE TRIGGER friend_xp AFTER INSERT ON xp_events
WHEN NEW.kind <> 'friends' AND EXISTS (SELECT 1 FROM referrals WHERE userId = NEW.userId)
BEGIN
  INSERT OR IGNORE INTO xp_events (userId, kind, ref, xp, day)
    SELECT inviterId, 'friends', NEW.day, 0, NEW.day FROM referrals WHERE userId = NEW.userId;
  UPDATE xp_events SET xp = (
    SELECT max(0, sum(e.xp)) / 7 FROM referrals r JOIN xp_events e ON e.userId = r.userId
    WHERE r.inviterId = xp_events.userId AND e.day = NEW.day AND e.kind <> 'friends'
  )
  WHERE kind = 'friends' AND ref = NEW.day AND userId = (SELECT inviterId FROM referrals WHERE userId = NEW.userId);
END;
