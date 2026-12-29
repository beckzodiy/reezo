-- Talks with native speakers in the tab "Native", see src/lib/talkStore.ts

-- Whoever talks there. Men talk with men and women with women, because most students are children. Students say once which it
-- is, and only an admin can change it. Speakers are appointed by the owner
CREATE TABLE talkers (
  userId TEXT PRIMARY KEY,
  voice TEXT NOT NULL CHECK (voice IN ('men', 'women')),
  isSpeaker INTEGER NOT NULL DEFAULT 0,
  about TEXT NOT NULL DEFAULT '',          -- where a speaker is from, and what they do
  createdAt INTEGER NOT NULL
);

CREATE INDEX talkers_speaker ON talkers (voice, createdAt) WHERE isSpeaker = 1;

CREATE TABLE talks (
  id TEXT PRIMARY KEY,
  studentId TEXT NOT NULL,
  speakerId TEXT NOT NULL,
  createdAt INTEGER NOT NULL,
  -- The last message, so that the lists need no other table
  lastId INTEGER NOT NULL DEFAULT 0,
  lastAt INTEGER NOT NULL,
  lastText TEXT NOT NULL DEFAULT '',       -- empty if it is a recording
  -- The last message that each of them has seen
  studentSeen INTEGER NOT NULL DEFAULT 0,
  speakerSeen INTEGER NOT NULL DEFAULT 0,
  closedAt INTEGER,
  closedBy TEXT,                           -- who has reported it, or the admin who has closed it
  UNIQUE (studentId, speakerId)
);
CREATE INDEX talks_speaker ON talks (speakerId, lastAt);
CREATE INDEX talks_last ON talks (lastAt);

CREATE TABLE talk_messages (
  id INTEGER PRIMARY KEY AUTOINCREMENT,    -- never used twice, because `seen` counts with it
  talkId TEXT NOT NULL,
  senderId TEXT NOT NULL,
  text TEXT NOT NULL,
  seconds INTEGER,                         -- only of a recording
  requestId TEXT NOT NULL,                 -- the same message sent twice is saved once
  createdAt INTEGER NOT NULL,
  UNIQUE (talkId, requestId)
);
CREATE INDEX talk_messages_talk ON talk_messages (talkId, id);

-- Deleted after a month
CREATE TABLE talk_voices (
  messageId INTEGER PRIMARY KEY,
  type TEXT NOT NULL,
  data TEXT NOT NULL,                      -- base64
  createdAt INTEGER NOT NULL
);
CREATE INDEX talk_voices_created ON talk_voices (createdAt);
