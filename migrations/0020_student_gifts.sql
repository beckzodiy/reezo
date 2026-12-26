-- Premium that a student pays for and gives to one of the best, see src/lib/gifts.ts. The id of such a gift is the one of
-- the payment
ALTER TABLE premium_gifts ADD COLUMN giverId TEXT;                    -- who has paid, NULL if it is from an admin or for friends
ALTER TABLE premium_gifts ADD COLUMN stars INTEGER NOT NULL DEFAULT 0;  -- 0 again after the money has gone back
ALTER TABLE premium_gifts ADD COLUMN shownUntil INTEGER;              -- so long the giver stands on the profile, in milliseconds
