-- Pictures with a result that students share, see src/lib/cardStore.ts. Telegram fetches them from here, so they only stay for a day
CREATE TABLE cards (
  id TEXT PRIMARY KEY,          -- random, because everybody with the address can see the picture
  userId TEXT NOT NULL UNIQUE,  -- a new one takes the place of the last one
  picture TEXT NOT NULL,        -- a JPEG as Base64, because D1 takes and gives bytes as long lists of numbers, which costs time
  createdAt INTEGER NOT NULL
);
CREATE INDEX idx_cards_created ON cards(createdAt);
