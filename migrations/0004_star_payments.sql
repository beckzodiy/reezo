-- Telegram Stars payments. Premium is active while a payment that was not refunded has not expired.
CREATE TABLE IF NOT EXISTS star_payments (
  chargeId TEXT PRIMARY KEY,
  userId TEXT NOT NULL,
  stars INTEGER NOT NULL,
  expiresAt TEXT NOT NULL,
  createdAt TEXT NOT NULL,
  refunded INTEGER NOT NULL DEFAULT 0
);

CREATE INDEX IF NOT EXISTS idx_star_payments_user ON star_payments(userId);
