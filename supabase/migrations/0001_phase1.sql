-- Chapter One Creators — Phase 1: accounts, profiles, admin approval

create type public.user_role as enum ('blogger', 'business', 'admin');
create type public.account_status as enum ('incomplete', 'pending', 'approved', 'rejected', 'suspended');

-- One row per auth user
create table public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  role public.user_role not null,
  full_name text,
  email text,
  phone text,
  status public.account_status not null default 'incomplete',
  review_note text,
  reviewed_at timestamptz,
  reviewed_by uuid references auth.users(id) on delete set null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- Blogger / content creator details
create table public.blogger_profiles (
  user_id uuid primary key references public.profiles(id) on delete cascade,
  display_name text not null,
  avatar_url text,
  bio text,
  birth_date date,
  gender text check (gender in ('female', 'male')),
  nationality text,
  country text default 'Kuwait',
  area text,
  niches text[] not null default '{}',
  accepts_paid boolean not null default true,
  accepts_gifts boolean not null default false,
  avg_views integer,
  engagement_rate numeric(5,2),
  portfolio_links text[] not null default '{}',
  updated_at timestamptz not null default now()
);

create table public.blogger_socials (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.blogger_profiles(user_id) on delete cascade,
  platform text not null check (platform in ('instagram', 'tiktok', 'snapchat', 'youtube', 'x')),
  handle text not null,
  url text,
  followers integer not null default 0,
  unique (user_id, platform)
);

create table public.blogger_services (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.blogger_profiles(user_id) on delete cascade,
  service text not null check (service in ('story', 'reel', 'tiktok_video', 'snapchat', 'ugc', 'field_coverage')),
  price_kwd numeric(10,3) not null check (price_kwd >= 0),
  unique (user_id, service)
);

-- Businesses: one owner account can run several brands
create table public.brands (
  id uuid primary key default gen_random_uuid(),
  owner_id uuid not null references public.profiles(id) on delete cascade,
  name text not null,
  logo_url text,
  business_type text,
  instagram text,
  website text,
  phone text,
  address text,
  branches text,
  created_at timestamptz not null default now()
);
create index on public.brands(owner_id);

-- Helpers (security definer so policies can read profiles without recursion)
create or replace function public.is_admin() returns boolean
language sql stable security definer set search_path = public as $$
  select exists (select 1 from profiles where id = auth.uid() and role = 'admin' and status = 'approved');
$$;

create or replace function public.my_role() returns public.user_role
language sql stable security definer set search_path = public as $$
  select role from profiles where id = auth.uid();
$$;

create or replace function public.is_approved() returns boolean
language sql stable security definer set search_path = public as $$
  select exists (select 1 from profiles where id = auth.uid() and status = 'approved');
$$;

-- Create a profile on sign-up; only blogger/business can be chosen
create or replace function public.handle_new_user() returns trigger
language plpgsql security definer set search_path = public as $$
declare r text := coalesce(new.raw_user_meta_data->>'role', 'blogger');
begin
  if r not in ('blogger', 'business') then r := 'blogger'; end if;
  insert into profiles (id, role, full_name, email, phone)
  values (new.id, r::user_role, new.raw_user_meta_data->>'full_name', new.email, new.raw_user_meta_data->>'phone');
  return new;
end $$;

create trigger on_auth_user_created after insert on auth.users
  for each row execute function public.handle_new_user();

-- Users may not change their own role, or set status other than incomplete -> pending
create or replace function public.guard_profile_update() returns trigger
language plpgsql security definer set search_path = public as $$
begin
  new.updated_at := now();
  if public.is_admin() or auth.uid() is null then return new; end if;
  if new.role <> old.role then raise exception 'role cannot be changed'; end if;
  if new.status <> old.status then
    if not (new.status = 'pending' and old.status in ('incomplete', 'rejected')) then
      raise exception 'status cannot be changed';
    end if;
  end if;
  new.review_note := old.review_note; new.reviewed_at := old.reviewed_at; new.reviewed_by := old.reviewed_by;
  return new;
end $$;

create trigger profiles_guard before update on public.profiles
  for each row execute function public.guard_profile_update();

-- Row level security
alter table public.profiles enable row level security;
alter table public.blogger_profiles enable row level security;
alter table public.blogger_socials enable row level security;
alter table public.blogger_services enable row level security;
alter table public.brands enable row level security;

create policy profiles_self_read on public.profiles for select to authenticated
  using (id = auth.uid() or public.is_admin());
create policy profiles_self_update on public.profiles for update to authenticated
  using (id = auth.uid() or public.is_admin()) with check (id = auth.uid() or public.is_admin());

-- A blogger profile is visible to its owner, admins, and approved businesses (only if the blogger is approved)
create or replace function public.blogger_visible(uid uuid) returns boolean
language sql stable security definer set search_path = public as $$
  select uid = auth.uid() or public.is_admin()
    or (public.is_approved() and public.my_role() = 'business'
        and exists (select 1 from profiles p where p.id = uid and p.status = 'approved'));
$$;

create policy bp_read on public.blogger_profiles for select to authenticated using (public.blogger_visible(user_id));
create policy bp_write on public.blogger_profiles for all to authenticated
  using (user_id = auth.uid() or public.is_admin())
  with check ((user_id = auth.uid() and public.my_role() = 'blogger') or public.is_admin());

create policy bs_read on public.blogger_socials for select to authenticated using (public.blogger_visible(user_id));
create policy bs_write on public.blogger_socials for all to authenticated
  using (user_id = auth.uid() or public.is_admin()) with check (user_id = auth.uid() or public.is_admin());

create policy bsv_read on public.blogger_services for select to authenticated using (public.blogger_visible(user_id));
create policy bsv_write on public.blogger_services for all to authenticated
  using (user_id = auth.uid() or public.is_admin()) with check (user_id = auth.uid() or public.is_admin());

create policy brands_read on public.brands for select to authenticated
  using (owner_id = auth.uid() or public.is_admin() or public.is_approved());
create policy brands_write on public.brands for all to authenticated
  using (owner_id = auth.uid() or public.is_admin())
  with check ((owner_id = auth.uid() and public.my_role() = 'business') or public.is_admin());

-- Storage for avatars and logos (public read, users write inside their own folder)
insert into storage.buckets (id, name, public) values ('media', 'media', true) on conflict do nothing;

create policy media_insert on storage.objects for insert to authenticated
  with check (bucket_id = 'media' and (storage.foldername(name))[1] = auth.uid()::text);
create policy media_update on storage.objects for update to authenticated
  using (bucket_id = 'media' and (storage.foldername(name))[1] = auth.uid()::text);
create policy media_delete on storage.objects for delete to authenticated
  using (bucket_id = 'media' and ((storage.foldername(name))[1] = auth.uid()::text or public.is_admin()));
create policy media_select on storage.objects for select to authenticated
  using (bucket_id = 'media' and (storage.foldername(name))[1] = auth.uid()::text);
