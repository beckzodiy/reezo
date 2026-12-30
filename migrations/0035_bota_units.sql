-- What the answers of Bo'ta AI have cost today: one with a voice costs much more than one that is only written, see src/lib/botaAi.ts

ALTER TABLE bota_turns ADD COLUMN units INTEGER NOT NULL DEFAULT 0;
CREATE INDEX bota_turns_day ON bota_turns (day);
