-- When each account agreed to the Terms and Conditions (set by the server only).
alter table public.profiles add column if not exists terms_accepted_at timestamptz;
alter table public.profiles add column if not exists terms_version text;

-- 2026-12-25: nationality and area values tidied to one spelling each (see src/lib/tidy.ts).
-- The original values are kept in public._backup_blogger_place_20261225 (server-only).
