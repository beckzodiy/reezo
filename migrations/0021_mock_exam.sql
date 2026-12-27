-- The IELTS mock exam, see src/lib/mock.ts. The tests are put in by scripts/mock.py and are not in the repository
CREATE TABLE mock_tests (
  id INTEGER PRIMARY KEY,
  secret TEXT NOT NULL,                    -- the key of the recordings in public/mock
  listening TEXT,                          -- JSON with the texts and the right answers, like the next ones
  reading TEXT,
  writing TEXT,
  speaking TEXT,
  isOpen INTEGER NOT NULL DEFAULT 1        -- 0 if nobody can start it any more
);

CREATE TABLE mock_attempts (
  id TEXT PRIMARY KEY,
  userId TEXT NOT NULL,
  testId INTEGER NOT NULL,
  number INTEGER NOT NULL,                 -- the candidate number: all that the examiners see of the student
  isTrial INTEGER NOT NULL DEFAULT 0,      -- 1 if a teacher or an admin only wants to see what it is like
  status TEXT NOT NULL,                    -- running, waiting (for Speaking), speaking, marking, done or left
  startedAt INTEGER NOT NULL,              -- in milliseconds, like all others. The clock runs from here
  pageId TEXT NOT NULL,                    -- the page that the exam is open on
  seenAt INTEGER NOT NULL,                 -- when that page was heard of
  awayMs INTEGER NOT NULL DEFAULT 0,       -- how long the student was out of the exam, all together
  answers TEXT NOT NULL DEFAULT '{}',      -- JSON: "L1" to "L40" and "R1" to "R40"
  task1 TEXT NOT NULL DEFAULT '',
  task2 TEXT NOT NULL DEFAULT '',
  rights TEXT,                             -- JSON: right answers in every part of Listening and Reading
  speakUntil INTEGER,                      -- so long Speaking can be taken
  speakAt INTEGER,                         -- when it was started
  spoken INTEGER NOT NULL DEFAULT 0,       -- answers that have arrived
  writingMarks TEXT,                       -- JSON, see WritingMarks and SpeakingMarks
  writingBy TEXT,
  speakingMarks TEXT,
  speakingBy TEXT,                         -- like writingBy: "ai", or the examiner who had to do it
  heard TEXT NOT NULL DEFAULT '[]',        -- JSON: what the AI has heard in every answer, see Heard in src/lib/examiner.ts
  tries INTEGER NOT NULL DEFAULT 0,        -- how often the AI has failed to mark it
  triedAt INTEGER,
  doneAt INTEGER,                          -- when the last mark was given
  leftAt INTEGER,                          -- when the student has gone out of the exam, which bans from the next one
  isForgiven INTEGER NOT NULL DEFAULT 0    -- 1 if an admin has lifted that ban
);
CREATE INDEX mock_attempts_user ON mock_attempts (userId);
CREATE INDEX mock_attempts_status ON mock_attempts (status);
-- Nobody takes two at once
CREATE UNIQUE INDEX mock_attempts_open ON mock_attempts (userId) WHERE status IN ('running', 'waiting', 'speaking');

-- What was said in Speaking. It is deleted a month after the marks
CREATE TABLE mock_voices (
  attemptId TEXT NOT NULL,
  question INTEGER NOT NULL,
  piece INTEGER NOT NULL,                  -- a row holds up to 2 MB, so a long recording is cut
  type TEXT NOT NULL,
  data TEXT NOT NULL,                      -- base64
  PRIMARY KEY (attemptId, question, piece)
);
