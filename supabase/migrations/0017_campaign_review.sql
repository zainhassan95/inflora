-- New campaigns wait for the Inflora team: invitations go out only after an admin approves.
alter table public.campaigns drop constraint if exists campaigns_status_check;
alter table public.campaigns add constraint campaigns_status_check
  check (status in ('draft', 'pending_review', 'active', 'rejected', 'completed', 'cancelled'));
alter table public.campaigns
  add column if not exists selected_influencers uuid[] not null default '{}',
  add column if not exists review_note text,
  add column if not exists reviewed_at timestamptz;

-- Owners can't approve their own campaign: only these status moves are theirs.
create or replace function public.guard_campaign_update() returns trigger language plpgsql security definer set search_path = public as $$
begin
  if public.is_admin() or auth.uid() is null then return new; end if;
  if new.status is distinct from old.status and not (
       (old.status = 'draft' and new.status = 'pending_review')
    or (old.status in ('draft', 'pending_review', 'rejected') and new.status = 'cancelled')
    or (old.status = 'active' and new.status in ('completed', 'cancelled'))
  ) then raise exception 'not allowed'; end if;
  if new.review_note is distinct from old.review_note or new.reviewed_at is distinct from old.reviewed_at then raise exception 'not allowed'; end if;
  if old.status not in ('draft', 'pending_review') and new.selected_influencers is distinct from old.selected_influencers then raise exception 'not allowed'; end if;
  return new;
end $$;
drop trigger if exists campaigns_guard on public.campaigns;
create trigger campaigns_guard before update on public.campaigns for each row execute function public.guard_campaign_update();

-- Owners invite only on approved (active) campaigns.
drop policy if exists invites_insert on public.campaign_invites;
create policy invites_insert on public.campaign_invites for insert with check (
  (owns_campaign(campaign_id) and is_approved() and exists (select 1 from campaigns c where c.id = campaign_id and c.status = 'active')) or is_admin()
);
