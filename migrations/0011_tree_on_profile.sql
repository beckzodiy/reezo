-- 1 if other students can see the life tree on the profile
ALTER TABLE profiles ADD COLUMN showTree INTEGER NOT NULL DEFAULT 1;
