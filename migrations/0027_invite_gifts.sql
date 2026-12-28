-- Quicker gifts for invitations, see src/lib/referralStore.ts. Whoever has come through an invitation gets 10 QCOIN after the
-- first thing that they learn (WELCOME_COINS in src/lib/referrals.ts). It comes only once, because the key is always the same.
CREATE TRIGGER welcome_coins AFTER INSERT ON xp_events
WHEN NEW.xp > 0 AND NEW.kind NOT IN ('bonus', 'story', 'channel', 'friends') AND EXISTS (SELECT 1 FROM referrals WHERE userId = NEW.userId)
BEGIN
  INSERT OR IGNORE INTO coin_events (userId, kind, ref, amount, detail, createdAt)
    VALUES (NEW.userId, 'invite', 'welcome', 10, 'welcome', unixepoch() * 1000);
END;

-- Those who have brought friends before get the same at once: 10 QCOIN for the first one, and three days of Premium for three.
-- The keys are those of rewardFriends(), so nobody gets anything twice
INSERT OR IGNORE INTO coin_events (userId, kind, ref, amount, detail, createdAt)
  SELECT u.id, 'invite', 'friend', 10, 'friend', unixepoch() * 1000 FROM users u
  WHERE u.status = 'active' AND EXISTS (SELECT 1 FROM referrals r JOIN users f ON f.id = r.userId AND f.status = 'active' WHERE r.inviterId = u.id);

INSERT OR IGNORE INTO premium_gifts (id, userId, giver, message, adminId, createdAt, expiresAt)
  SELECT 'referrals-' || u.id || '-early', u.id, 'Qooduq', '3 ta do''stingizni olib keldingiz. Rahmat!', 'referrals', unixepoch() * 1000,
         strftime('%Y-%m-%dT%H:%M:%fZ', max(coalesce((SELECT max(expiresAt) FROM premium WHERE userId = u.id), ''), strftime('%Y-%m-%dT%H:%M:%fZ', 'now')), '+3 days')
  FROM users u
  WHERE u.status = 'active' AND (SELECT count(*) FROM referrals r JOIN users f ON f.id = r.userId AND f.status = 'active' WHERE r.inviterId = u.id) >= 3;
