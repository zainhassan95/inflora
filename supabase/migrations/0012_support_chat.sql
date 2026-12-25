-- "Talk to us" chat: visitors (signed in or not) write to the Inflora team; admins answer from /admin/messages.
-- Visitors never touch these tables directly: the website's server reads and writes them with the service key,
-- after checking the visitor's session or private chat cookie. Admins may read them (live updates in the admin portal).
create table if not exists public.support_threads (
  id uuid primary key default gen_random_uuid(),
  user_id uuid references auth.users(id) on delete set null,
  guest_token uuid,
  name text not null check (char_length(name) between 1 and 120),
  email text check (email is null or char_length(email) <= 200),
  status text not null default 'open' check (status in ('open', 'closed')),
  last_message_at timestamptz not null default now(),
  visitor_seen_at timestamptz,
  admin_seen_at timestamptz,
  created_at timestamptz not null default now()
);
create index if not exists support_threads_user on public.support_threads(user_id);
create index if not exists support_threads_guest on public.support_threads(guest_token);
create index if not exists support_threads_last on public.support_threads(last_message_at desc);

create table if not exists public.support_messages (
  id uuid primary key default gen_random_uuid(),
  thread_id uuid not null references public.support_threads(id) on delete cascade,
  sender text not null check (sender in ('visitor', 'admin')),
  admin_id uuid references auth.users(id) on delete set null,
  body text not null check (char_length(body) between 1 and 2000),
  created_at timestamptz not null default now()
);
create index if not exists support_messages_thread on public.support_messages(thread_id, created_at);

alter table public.support_threads enable row level security;
alter table public.support_messages enable row level security;
revoke all on public.support_threads, public.support_messages from anon, authenticated;
grant select on public.support_threads, public.support_messages to authenticated;
drop policy if exists st_admin_read on public.support_threads;
create policy st_admin_read on public.support_threads for select to authenticated using (public.is_admin());
drop policy if exists sm_admin_read on public.support_messages;
create policy sm_admin_read on public.support_messages for select to authenticated using (public.is_admin());

do $$ begin
  alter publication supabase_realtime add table public.support_messages;
exception when duplicate_object then null; end $$;
do $$ begin
  alter publication supabase_realtime add table public.support_threads;
exception when duplicate_object then null; end $$;
