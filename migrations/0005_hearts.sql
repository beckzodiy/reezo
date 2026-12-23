-- Hearts of the course. A student without a row has all five.
CREATE TABLE IF NOT EXISTS hearts (
  userId TEXT PRIMARY KEY,
  count INTEGER NOT NULL,
  since INTEGER NOT NULL   -- when the next heart started to grow back, in milliseconds
);
