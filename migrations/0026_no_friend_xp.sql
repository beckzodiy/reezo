-- Whoever has invited friends does not get a part of their XP any more (0019_friend_xp.sql, 0022_growing_bonus.sql). After every
-- lesson of an invited student the database had to read what all students had done on that day. What has been earned stays.
DROP TRIGGER friend_xp;
