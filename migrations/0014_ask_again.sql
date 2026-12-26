-- 2 (B1) was the highest level of English when the students were asked first. With B2 and C1 there are five levels, so
-- that 3 is B2 and 4 is C1, and whoever has chosen the old highest one is asked once more. The place in the course and
-- everything else stays as it is.
UPDATE users SET englishLevel = NULL WHERE englishLevel = 2;
