-- When each account agreed to the Terms and Conditions (set by the server only).
alter table public.profiles add column if not exists terms_accepted_at timestamptz;
alter table public.profiles add column if not exists terms_version text;
