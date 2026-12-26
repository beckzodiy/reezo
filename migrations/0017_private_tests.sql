-- Tests of teachers. Nobody finds them in the app, they open only with their link. A teacher is an account with the role 'teacher'.
CREATE TABLE tests (
  id TEXT PRIMARY KEY,                     -- random, because it is the end of the link
  teacherId TEXT NOT NULL,
  title TEXT NOT NULL,
  questions TEXT NOT NULL,                 -- JSON, see TestQuestion in src/lib/tests.ts
  showAnswers INTEGER NOT NULL DEFAULT 1,  -- 1 if students see the right answers when they have finished
  isOpen INTEGER NOT NULL DEFAULT 1,       -- 0 if nobody can start any more
  createdAt INTEGER NOT NULL               -- in milliseconds, like the next ones
);
CREATE INDEX tests_teacher ON tests (teacherId);

-- One try for every student. How many answers are right is counted when somebody looks, so a corrected test corrects the results
CREATE TABLE test_results (
  testId TEXT NOT NULL,
  userId TEXT NOT NULL,
  name TEXT NOT NULL,                      -- what the student has written for the teacher
  startedAt INTEGER NOT NULL,
  finishedAt INTEGER,                      -- NULL until it is finished
  answers TEXT NOT NULL DEFAULT '[]',      -- JSON: the number of the chosen option for every question, or null
  PRIMARY KEY (testId, userId)
);
CREATE INDEX test_results_user ON test_results (userId);
