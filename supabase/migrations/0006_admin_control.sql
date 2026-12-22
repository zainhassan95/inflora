-- Full admin control: site settings (social links, contact, announcement), admin access to files, and an audit log.

create table if not exists public.site_settings (
  key text primary key,
  value text not null default '',
  updated_at timestamptz not null default now(),
  updated_by uuid references auth.users on delete set null
);
alter table public.site_settings enable row level security;
drop policy if exists settings_read on public.site_settings;
create policy settings_read on public.site_settings for select using (true);
drop policy if exists settings_write on public.site_settings;
create policy settings_write on public.site_settings for all using (public.is_admin()) with check (public.is_admin());

-- Every change an admin makes from the admin pages is written here.
create table if not exists public.admin_log (
  id bigint generated always as identity primary key,
  admin_id uuid references auth.users on delete set null,
  action text not null,
  target_type text,
  target_id text,
  details jsonb not null default '{}'::jsonb,
  created_at timestamptz not null default now()
);
alter table public.admin_log enable row level security;
drop policy if exists log_read on public.admin_log;
create policy log_read on public.admin_log for select using (public.is_admin());
drop policy if exists log_insert on public.admin_log;
create policy log_insert on public.admin_log for insert with check (public.is_admin() and admin_id = auth.uid());

-- Campaign files: admins can add and remove them too.
drop policy if exists files_write on public.campaign_files;
create policy files_write on public.campaign_files for all
  using (public.owns_campaign(campaign_id) or public.is_admin())
  with check (public.owns_campaign(campaign_id) or public.is_admin());

-- Storage: admins can upload photos and logos into anyone's folder, and manage campaign files.
drop policy if exists media_insert on storage.objects;
create policy media_insert on storage.objects for insert to authenticated
  with check (bucket_id = 'media' and ((storage.foldername(name))[1] = auth.uid()::text or public.is_admin()));
drop policy if exists media_update on storage.objects;
create policy media_update on storage.objects for update to authenticated
  using (bucket_id = 'media' and ((storage.foldername(name))[1] = auth.uid()::text or public.is_admin()));
drop policy if exists media_select on storage.objects;
create policy media_select on storage.objects for select to authenticated
  using (bucket_id = 'media' and ((storage.foldername(name))[1] = auth.uid()::text or public.is_admin()));
drop policy if exists cf_insert on storage.objects;
create policy cf_insert on storage.objects for insert to authenticated
  with check (bucket_id = 'campaign-files' and (public.owns_campaign(((storage.foldername(name))[1])::uuid) or public.is_admin()));
drop policy if exists cf_delete on storage.objects;
create policy cf_delete on storage.objects for delete to authenticated
  using (bucket_id = 'campaign-files' and (public.owns_campaign(((storage.foldername(name))[1])::uuid) or public.is_admin()));

-- Admins may invite on a business's behalf (the invite keeps the campaign owner as owner_id).
drop policy if exists invites_insert on public.campaign_invites;
create policy invites_insert on public.campaign_invites for insert
  with check ((public.owns_campaign(campaign_id) and public.is_approved()) or public.is_admin());

-- Admins can remove an invitation outright.
drop policy if exists invites_delete on public.campaign_invites;
create policy invites_delete on public.campaign_invites for delete using (public.is_admin());
