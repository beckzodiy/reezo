-- How often a student has talked with Bo'ta AI in the tab "Native", see src/lib/botaAiStore.ts. What was said is not kept

CREATE TABLE bota_turns (
  userId TEXT PRIMARY KEY,
  day TEXT NOT NULL,                       -- YYYY-MM-DD in UTC, because the free AI begins anew then
  turns INTEGER NOT NULL
);
