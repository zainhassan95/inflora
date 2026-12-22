-- Phase 2: campaigns with brief + files, direct invitations, notifications, live updates

create table public.campaigns (
  id uuid primary key default gen_random_uuid(),
  owner_id uuid not null references public.profiles(id) on delete cascade,
  brand_id uuid not null references public.brands(id) on delete cascade,
  title text not null,
  niches text[] not null default '{}',
  platforms text[] not null default '{}',
  content_types text[] not null default '{}',
  deliverables text,
  brief text,
  dos text,
  donts text,
  hashtags text,
  reward_type text not null default 'paid' check (reward_type in ('paid', 'gift', 'experience', 'mixed')),
  reward_details text,
  fee_kwd numeric(10,3) check (fee_kwd >= 0),
  location_type text not null default 'onsite' check (location_type in ('onsite', 'delivery', 'remote')),
  event_date date,
  event_time time,
  location_name text,
  location_address text,
  location_map_url text,
  status text not null default 'draft' check (status in ('draft', 'active', 'completed', 'cancelled')),
  created_at timestamptz not null default now()
);
create index on public.campaigns(owner_id);

create table public.campaign_files (
  id uuid primary key default gen_random_uuid(),
  campaign_id uuid not null references public.campaigns(id) on delete cascade,
  path text not null unique,
  name text not null,
  mime text,
  size_bytes bigint,
  created_at timestamptz not null default now()
);

create table public.campaign_invites (
  id uuid primary key default gen_random_uuid(),
  campaign_id uuid not null references public.campaigns(id) on delete cascade,
  owner_id uuid not null references public.profiles(id) on delete cascade,
  influencer_id uuid not null references public.profiles(id) on delete cascade,
  status text not null default 'pending' check (status in ('pending', 'accepted', 'declined', 'cancelled')),
  responded_at timestamptz,
  created_at timestamptz not null default now(),
  unique (campaign_id, influencer_id)
);
create index on public.campaign_invites(influencer_id);
create index on public.campaign_invites(owner_id);

create table public.notifications (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.profiles(id) on delete cascade,
  type text not null,
  data jsonb not null default '{}',
  read_at timestamptz,
  created_at timestamptz not null default now()
);
create index on public.notifications(user_id, created_at desc);

-- Helpers
create or replace function public.owns_campaign(cid uuid) returns boolean
language sql stable security definer set search_path = public as $$
  select exists (select 1 from campaigns where id = cid and owner_id = auth.uid());
$$;

create or replace function public.invited_to(cid uuid) returns boolean
language sql stable security definer set search_path = public as $$
  select exists (select 1 from campaign_invites where campaign_id = cid and influencer_id = auth.uid() and status <> 'cancelled');
$$;

-- Invites: fill owner_id; only approved bloggers can be invited, only to active campaigns of approved owners
create or replace function public.prepare_invite() returns trigger
language plpgsql security definer set search_path = public as $$
begin
  select owner_id into new.owner_id from campaigns where id = new.campaign_id;
  if not exists (select 1 from profiles where id = new.influencer_id and role = 'blogger' and status = 'approved') then
    raise exception 'influencer is not available';
  end if;
  new.status := 'pending'; new.responded_at := null;
  return new;
end $$;
create trigger invites_prepare before insert on public.campaign_invites
  for each row execute function public.prepare_invite();

-- Who may change an invite: the influencer answers a pending one; the owner can cancel
create or replace function public.guard_invite_update() returns trigger
language plpgsql security definer set search_path = public as $$
begin
  if public.is_admin() or auth.uid() is null then return new; end if;
  if new.campaign_id <> old.campaign_id or new.influencer_id <> old.influencer_id or new.owner_id <> old.owner_id then
    raise exception 'not allowed';
  end if;
  if auth.uid() = old.influencer_id then
    if old.status <> 'pending' or new.status not in ('accepted', 'declined') then raise exception 'not allowed'; end if;
    new.responded_at := now();
  elsif auth.uid() = old.owner_id then
    if new.status <> 'cancelled' then raise exception 'not allowed'; end if;
  else
    raise exception 'not allowed';
  end if;
  return new;
end $$;
create trigger invites_guard before update on public.campaign_invites
  for each row execute function public.guard_invite_update();

-- Notifications
create or replace function public.notify_invite() returns trigger
language plpgsql security definer set search_path = public as $$
declare c record; who text;
begin
  select cp.id, cp.title, b.name brand into c from campaigns cp join brands b on b.id = cp.brand_id where cp.id = new.campaign_id;
  if tg_op = 'INSERT' then
    insert into notifications (user_id, type, data)
    values (new.influencer_id, 'invite', jsonb_build_object('campaign_id', c.id, 'campaign', c.title, 'brand', c.brand, 'invite_id', new.id));
  elsif new.status is distinct from old.status and new.status in ('accepted', 'declined') then
    select coalesce(bp.display_name, p.full_name) into who from profiles p left join blogger_profiles bp on bp.user_id = p.id where p.id = new.influencer_id;
    insert into notifications (user_id, type, data)
    values (new.owner_id, 'invite_' || new.status, jsonb_build_object('campaign_id', c.id, 'campaign', c.title, 'brand', c.brand, 'influencer', who));
  elsif new.status is distinct from old.status and new.status = 'cancelled' then
    insert into notifications (user_id, type, data)
    values (new.influencer_id, 'invite_cancelled', jsonb_build_object('campaign_id', c.id, 'campaign', c.title, 'brand', c.brand));
  end if;
  return new;
end $$;
create trigger invites_notify after insert or update on public.campaign_invites
  for each row execute function public.notify_invite();

-- Row level security
alter table public.campaigns enable row level security;
alter table public.campaign_files enable row level security;
alter table public.campaign_invites enable row level security;
alter table public.notifications enable row level security;

create policy campaigns_read on public.campaigns for select to authenticated
  using (owner_id = auth.uid() or public.is_admin() or (status <> 'draft' and public.invited_to(id)));
create policy campaigns_insert on public.campaigns for insert to authenticated
  with check (owner_id = auth.uid() and public.my_role() = 'business' and public.is_approved()
              and exists (select 1 from brands where id = brand_id and owner_id = auth.uid()));
create policy campaigns_update on public.campaigns for update to authenticated
  using (owner_id = auth.uid() or public.is_admin()) with check (owner_id = auth.uid() or public.is_admin());
create policy campaigns_delete on public.campaigns for delete to authenticated
  using ((owner_id = auth.uid() and status = 'draft') or public.is_admin());

create policy files_read on public.campaign_files for select to authenticated
  using (public.owns_campaign(campaign_id) or public.invited_to(campaign_id) or public.is_admin());
create policy files_write on public.campaign_files for all to authenticated
  using (public.owns_campaign(campaign_id)) with check (public.owns_campaign(campaign_id));

create policy invites_read on public.campaign_invites for select to authenticated
  using (owner_id = auth.uid() or influencer_id = auth.uid() or public.is_admin());
create policy invites_insert on public.campaign_invites for insert to authenticated
  with check (public.owns_campaign(campaign_id) and public.is_approved());
create policy invites_update on public.campaign_invites for update to authenticated
  using (owner_id = auth.uid() or influencer_id = auth.uid() or public.is_admin());

create policy notif_read on public.notifications for select to authenticated using (user_id = auth.uid());
create policy notif_update on public.notifications for update to authenticated
  using (user_id = auth.uid()) with check (user_id = auth.uid());

-- Live updates for invites and notifications
alter publication supabase_realtime add table public.campaign_invites, public.notifications;

-- Private bucket for briefs: path is <campaign_id>/<file>; readable by the owner and invited influencers
insert into storage.buckets (id, name, public, file_size_limit)
values ('campaign-files', 'campaign-files', false, 52428800) on conflict (id) do nothing;

create policy cf_insert on storage.objects for insert to authenticated
  with check (bucket_id = 'campaign-files' and public.owns_campaign(((storage.foldername(name))[1])::uuid));
create policy cf_select on storage.objects for select to authenticated
  using (bucket_id = 'campaign-files' and (public.owns_campaign(((storage.foldername(name))[1])::uuid)
         or public.invited_to(((storage.foldername(name))[1])::uuid) or public.is_admin()));
create policy cf_delete on storage.objects for delete to authenticated
  using (bucket_id = 'campaign-files' and public.owns_campaign(((storage.foldername(name))[1])::uuid));
