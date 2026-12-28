-- The IELTS app (/ielts) with its own bot. It shares accounts, Premium and the mock exam with Qooduq, see src/lib/ielts

-- 1 for somebody who has only ever opened the IELTS app, and so must not appear among the students of Qooduq
ALTER TABLE users ADD COLUMN onlyIelts INTEGER NOT NULL DEFAULT 0;

CREATE TABLE ielts_students (
  userId TEXT PRIMARY KEY,
  target REAL,                         -- the band that the student wants, or null before the first question is answered
  examDay TEXT,                        -- YYYY-MM-DD, or null if there is no date yet
  hasChat INTEGER NOT NULL DEFAULT 0,  -- 1 if the IELTS bot can write to the student
  createdAt INTEGER NOT NULL           -- in milliseconds, like the next ones
);

-- What came out of practice. The results of the mock exam are in mock_attempts
CREATE TABLE ielts_results (
  id TEXT PRIMARY KEY,
  userId TEXT NOT NULL,
  skill TEXT NOT NULL,                 -- listening, reading, writing or speaking
  item TEXT NOT NULL,                  -- which text, recording, task or talk
  status TEXT NOT NULL,                -- "open" while Speaking is recorded, "marking" while the AI works, or "done"
  band REAL,
  detail TEXT NOT NULL DEFAULT '{}',   -- JSON: right answers, or the marks with the feedback and what was written or said
  createdAt INTEGER NOT NULL
);
CREATE INDEX idx_ielts_results_user ON ielts_results(userId, createdAt);
-- How many papers the AI has marked today
CREATE INDEX idx_ielts_results_time ON ielts_results(createdAt);
