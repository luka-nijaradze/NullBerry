-- Cosmetics: what each learner has equipped (hat, eyewear, skin, frame, banner, title).
--
-- Stored as one small JSON object, e.g. {"hat": "hat-party", "skin": "skin-lime"}.
-- Which items EXIST and which LEVEL unlocks them lives in the app (src/lib/cosmetics),
-- next to the lessons, so adding an item never needs a migration.
--
-- Users get NO direct write access to this column: equipping goes through a server action
-- that checks the learner's level first, then saves with the service role. Otherwise anyone
-- could call the API directly and equip a level-8 crown on day one.
alter table public.profiles
  add column cosmetics jsonb not null default '{}'::jsonb
    check (jsonb_typeof(cosmetics) = 'object' and pg_column_size(cosmetics) <= 2048);

comment on column public.profiles.cosmetics is
  'Equipped cosmetic item ids by slot. Written only by the server after a level check.';
