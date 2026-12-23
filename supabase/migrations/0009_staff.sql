-- Back-office staff. A staff account is made only by the server (app_metadata.staff, which users can't set).
-- staff_level: 'super' manages staff and site settings; 'staff' runs the day-to-day admin work.
alter table public.profiles add column if not exists staff_level text check (staff_level in ('super', 'staff'));
update public.profiles set staff_level = 'super' where is_admin and staff_level is null;

create or replace function public.is_super_admin() returns boolean
language sql stable security definer set search_path = public as $$
  select exists (select 1 from profiles where id = auth.uid() and status = 'approved'
                 and (role = 'admin' or is_admin) and staff_level = 'super');
$$;

-- Only a super admin (or the server) may give or take admin rights.
create or replace function public.guard_profile_update() returns trigger
language plpgsql security definer set search_path = public as $$
begin
  new.updated_at := now();
  if auth.uid() is null or public.is_super_admin() then return new; end if;
  if new.is_admin <> old.is_admin or new.staff_level is distinct from old.staff_level or new.role <> old.role then
    raise exception 'Only the super admin can change staff access';
  end if;
  if public.is_admin() then return new; end if;
  if new.status <> old.status then
    if not (new.status = 'pending' and old.status in ('incomplete', 'rejected')) then
      raise exception 'status cannot be changed';
    end if;
  end if;
  new.review_note := old.review_note; new.reviewed_at := old.reviewed_at; new.reviewed_by := old.reviewed_by;
  return new;
end $$;

-- Staff accounts created by the server get role admin, approved, with their level.
create or replace function public.handle_staff_user() returns trigger
language plpgsql security definer set search_path = public as $$
declare lvl text := new.raw_app_meta_data->>'staff';
begin
  if lvl in ('super', 'staff') and (tg_op = 'INSERT' or lvl is distinct from old.raw_app_meta_data->>'staff') then
    update profiles set role = 'admin', is_admin = true, staff_level = lvl, status = 'approved', reviewed_at = now()
    where id = new.id;
    delete from blogger_profiles where user_id = new.id;
    -- Staff aren't sign-ups to review: drop the 'new account' notice sent to admins.
    delete from notifications where type = 'new_account' and data->>'user_id' = new.id::text;
  end if;
  return new;
end $$;
drop trigger if exists zz_on_auth_staff_created on auth.users;
-- The auth server saves app_metadata in a second step, so react to the update as well.
create trigger zz_on_auth_staff_created after insert or update of raw_app_meta_data on auth.users for each row execute function public.handle_staff_user();
drop trigger if exists on_auth_staff_created on auth.users;

-- Private settings (API tokens): only super admins can read or write; never sent to the public site.
create table if not exists public.secret_settings (
  key text primary key, value text not null, updated_at timestamptz not null default now(), updated_by uuid references profiles(id) on delete set null
);
alter table public.secret_settings enable row level security;
drop policy if exists secret_all on public.secret_settings;
create policy secret_all on public.secret_settings for all using (public.is_super_admin()) with check (public.is_super_admin());
