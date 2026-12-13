-- Monster Mash was free with an account until it became a paid pack in
-- December 2026. Every account that exists when this runs keeps it, as
-- a grant (refunds only take back purchases). Accounts made later have
-- to buy it.
INSERT INTO "owned_pack" ("user_id", "pack_id", "source")
SELECT "id", 'monster-mash', 'grant' FROM "user"
ON CONFLICT ("user_id", "pack_id") DO NOTHING;
