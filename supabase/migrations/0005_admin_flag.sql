-- Admin is a permission on top of any account, so the owner can be a business and an admin at once.
alter table public.profiles add column if not exists is_admin boolean not null default false;

create or replace function public.is_admin() returns boolean
language sql stable security definer set search_path = public as $$
  select exists (select 1 from profiles where id = auth.uid() and status = 'approved' and (role = 'admin' or is_admin));
$$;

create or replace function public.guard_profile_update() returns trigger
language plpgsql security definer set search_path = public as $$
begin
  new.updated_at := now();
  if public.is_admin() or auth.uid() is null then return new; end if;
  if new.role <> old.role then raise exception 'role cannot be changed'; end if;
  if new.is_admin <> old.is_admin then raise exception 'admin cannot be changed'; end if;
  if new.status <> old.status then
    if not (new.status = 'pending' and old.status in ('incomplete', 'rejected')) then
      raise exception 'status cannot be changed';
    end if;
  end if;
  new.review_note := old.review_note; new.reviewed_at := old.reviewed_at; new.reviewed_by := old.reviewed_by;
  return new;
end $$;
