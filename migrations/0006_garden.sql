-- The garden of the life tree. The numbers are explained in src/lib/garden.ts.
CREATE TABLE IF NOT EXISTS gardens (
  userId TEXT PRIMARY KEY,
  species TEXT NOT NULL,       -- the chosen tree; without Premium the island shows the apple tree
  growth REAL NOT NULL,        -- points from lessons
  hydration REAL NOT NULL,     -- this and the next three go from 0 to 100
  nutrition REAL NOT NULL,
  health REAL NOT NULL,
  fruit REAL NOT NULL,
  basket REAL NOT NULL,        -- share of the harvest in the basket, from 0 to 1
  harvests INTEGER NOT NULL,   -- baskets sold so far
  water INTEGER NOT NULL,      -- products in the warehouse
  food INTEGER NOT NULL,
  medicine INTEGER NOT NULL,
  counted INTEGER NOT NULL,    -- how many finished lessons the tree has already got its points for
  day TEXT,                    -- day of the last one of them, and the points of that day
  dayPoints REAL NOT NULL,
  requestId TEXT,              -- the last change, so that the same request never counts twice
  version INTEGER NOT NULL,    -- goes up with every change
  updatedAt INTEGER NOT NULL   -- the moment to which the numbers belong, in milliseconds
);

-- One chest at most for each finished lesson. It is empty until it is opened.
CREATE TABLE IF NOT EXISTS chests (
  userId TEXT NOT NULL,
  source TEXT NOT NULL,        -- the lesson it was given for
  day TEXT NOT NULL,           -- YYYY-MM-DD, Tashkent time
  item TEXT,                   -- 'water', 'food' or 'medicine'
  openedAt INTEGER,
  PRIMARY KEY (userId, source)
);

-- Every change of a QCOIN balance. The balance is the sum of the amounts.
CREATE TABLE IF NOT EXISTS coin_events (
  userId TEXT NOT NULL,
  kind TEXT NOT NULL,          -- 'harvest' or 'purchase'
  ref TEXT NOT NULL,           -- number of the harvest, or id of the bought item
  amount INTEGER NOT NULL,
  detail TEXT NOT NULL,        -- the kind of tree, or the item of the catalog
  createdAt INTEGER NOT NULL,  -- in milliseconds
  PRIMARY KEY (userId, kind, ref)
);
