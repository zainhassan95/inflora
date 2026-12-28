-- Errors that visitors' browsers hit, so a crash on someone's phone can be found. Only the server key reads or writes it.
create table if not exists public.client_errors (
  id bigint generated always as identity primary key,
  created_at timestamptz not null default now(),
  message text, stack text, url text, ua text, user_id uuid
);
alter table public.client_errors enable row level security;
revoke all on public.client_errors from anon, authenticated;
