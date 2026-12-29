-- The simple Qooduq: no tree, no QCOIN, no shop and no class battle. All their tables stay as they are, so that nothing is lost.
-- Shields for the streak take the place of QCOIN, see src/lib/shieldStore.ts. Nobody can buy them any more.

-- Whoever has come through an invitation gets a shield after the first thing that they learn, and not again if there were QCOIN
-- for it before
DROP TRIGGER IF EXISTS welcome_coins;
CREATE TRIGGER welcome_shield AFTER INSERT ON xp_events
WHEN NEW.xp > 0 AND NEW.kind NOT IN ('bonus', 'story', 'channel', 'friends') AND EXISTS (SELECT 1 FROM referrals WHERE userId = NEW.userId)
  AND NOT EXISTS (SELECT 1 FROM coin_events WHERE userId = NEW.userId AND kind = 'invite' AND ref = 'welcome')
BEGIN
  INSERT OR IGNORE INTO shields (userId, id, day) VALUES (NEW.userId, 'welcome', NEW.day);
END;

DROP TRIGGER IF EXISTS class_points;

-- One shield for every 10 QCOIN of a student, which was its price. What is left counts as a whole one. The two admins have
-- 100 000 for trying things out, and keep them
INSERT OR IGNORE INTO shields (userId, id, day)
  WITH RECURSIVE
    balances AS (
      SELECT c.userId, sum(c.amount) AS coins FROM coin_events c JOIN users u ON u.id = c.userId AND u.role <> 'admin'
      GROUP BY c.userId HAVING coins > 0
    ),
    pieces (userId, n, coins) AS (
      SELECT userId, 1, coins FROM balances
      UNION ALL SELECT userId, n + 1, coins FROM pieces WHERE n * 10 < coins
    )
  SELECT userId, 'coins-' || n, date('now', '+5 hours') FROM pieces;
INSERT OR IGNORE INTO coin_events (userId, kind, ref, amount, detail, createdAt)
  SELECT c.userId, 'exchange', 'shields', -sum(c.amount), '', unixepoch() * 1000
  FROM coin_events c JOIN users u ON u.id = c.userId AND u.role <> 'admin'
  GROUP BY c.userId HAVING sum(c.amount) > 0;
