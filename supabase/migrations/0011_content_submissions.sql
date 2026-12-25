-- Influencers send the content they posted for a campaign; the brand owner reviews it.
create table public.campaign_submissions (
  id uuid primary key default gen_random_uuid(),
  invite_id uuid not null references public.campaign_invites(id) on delete cascade,
  campaign_id uuid not null references public.campaigns(id) on delete cascade,
  influencer_id uuid not null references public.profiles(id) on delete cascade,
  owner_id uuid not null references public.profiles(id) on delete cascade,
  links text[] not null default '{}',
  files text[] not null default '{}',
  note text,
  status text not null default 'submitted' check (status in ('submitted', 'approved', 'changes_requested')),
  feedback text,
  reviewed_at timestamptz,
  created_at timestamptz not null default now(),
  check (cardinality(links) + cardinality(files) between 1 and 20)
);
create index on public.campaign_submissions(campaign_id);
create index on public.campaign_submissions(influencer_id);
create index on public.campaign_submissions(owner_id);

-- Fill campaign/owner from the invite; only an accepted invite of the signed-in influencer can submit.
create or replace function public.prepare_submission() returns trigger
language plpgsql security definer set search_path = public as $$
declare inv record;
begin
  select * into inv from campaign_invites where id = new.invite_id;
  if inv is null or inv.influencer_id <> auth.uid() or inv.status <> 'accepted' then raise exception 'not allowed'; end if;
  new.campaign_id := inv.campaign_id;
  new.owner_id := inv.owner_id;
  new.influencer_id := inv.influencer_id;
  new.status := 'submitted';
  new.feedback := null;
  new.reviewed_at := null;
  return new;
end $$;
create trigger submissions_prepare before insert on public.campaign_submissions
  for each row execute function public.prepare_submission();

-- Only the brand owner (or an admin) reviews, and only the review fields change.
create or replace function public.guard_submission_update() returns trigger
language plpgsql security definer set search_path = public as $$
begin
  if not (auth.uid() = old.owner_id or public.is_admin()) then raise exception 'not allowed'; end if;
  if new.links is distinct from old.links or new.files is distinct from old.files or new.note is distinct from old.note
     or new.invite_id <> old.invite_id or new.campaign_id <> old.campaign_id or new.influencer_id <> old.influencer_id or new.owner_id <> old.owner_id
     or new.status not in ('approved', 'changes_requested') then
    raise exception 'not allowed';
  end if;
  new.reviewed_at := now();
  return new;
end $$;
create trigger submissions_guard before update on public.campaign_submissions
  for each row execute function public.guard_submission_update();

create or replace function public.notify_submission() returns trigger
language plpgsql security definer set search_path = public as $$
declare c record; who text;
begin
  select cp.id, cp.title, b.name brand into c from campaigns cp join brands b on b.id = cp.brand_id where cp.id = new.campaign_id;
  if tg_op = 'INSERT' then
    select coalesce(bp.display_name, p.full_name) into who from profiles p left join blogger_profiles bp on bp.user_id = p.id where p.id = new.influencer_id;
    insert into notifications (user_id, type, data)
    values (new.owner_id, 'content_submitted', jsonb_build_object('campaign_id', c.id, 'campaign', c.title, 'brand', c.brand, 'influencer', who));
  elsif new.status is distinct from old.status then
    insert into notifications (user_id, type, data)
    values (new.influencer_id, 'content_' || new.status, jsonb_build_object('campaign_id', c.id, 'campaign', c.title, 'brand', c.brand));
  end if;
  return new;
end $$;
create trigger submissions_notify after insert or update on public.campaign_submissions
  for each row execute function public.notify_submission();

alter table public.campaign_submissions enable row level security;
create policy submissions_read on public.campaign_submissions for select to authenticated
  using (influencer_id = auth.uid() or owner_id = auth.uid() or public.is_admin());
create policy submissions_insert on public.campaign_submissions for insert to authenticated
  with check (exists (select 1 from campaign_invites i where i.id = invite_id and i.influencer_id = auth.uid() and i.status = 'accepted'));
create policy submissions_update on public.campaign_submissions for update to authenticated
  using (owner_id = auth.uid() or public.is_admin());

grant select, insert, update on public.campaign_submissions to authenticated;
alter publication supabase_realtime add table public.campaign_submissions;
