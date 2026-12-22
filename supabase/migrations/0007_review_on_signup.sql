-- New accounts go straight to review (no long profile form first), and admins are notified inside the site.

-- 1) Sign-ups start as "pending" instead of "incomplete".
create or replace function public.signup_pending() returns trigger
language plpgsql security definer set search_path = public as $$
begin
  if new.role in ('blogger', 'business') and new.status = 'incomplete' then new.status := 'pending'; end if;
  return new;
end $$;
drop trigger if exists signup_pending on public.profiles;
create trigger signup_pending before insert on public.profiles for each row execute function public.signup_pending();

-- 2) Tell every admin about a new account (and about a re-submitted one).
create or replace function public.notify_admins_account() returns trigger
language plpgsql security definer set search_path = public as $$
begin
  if new.role in ('blogger', 'business') and new.status = 'pending'
     and (tg_op = 'INSERT' or old.status is distinct from 'pending') then
    insert into notifications (user_id, type, data)
    select a.id, 'new_account', jsonb_build_object('user_id', new.id, 'name', coalesce(new.full_name, new.email), 'role', new.role::text, 'email', new.email)
    from profiles a where a.status = 'approved' and (a.role = 'admin' or a.is_admin) and a.id <> new.id;
  end if;
  return new;
end $$;
drop trigger if exists notify_admins_account on public.profiles;
create trigger notify_admins_account after insert or update of status on public.profiles for each row execute function public.notify_admins_account();

-- 3) Tell the person when their account is approved or rejected.
create or replace function public.notify_account_decision() returns trigger
language plpgsql security definer set search_path = public as $$
begin
  if new.status is distinct from old.status and new.status in ('approved', 'rejected') then
    insert into notifications (user_id, type, data)
    values (new.id, 'account_' || new.status::text, jsonb_build_object('note', new.review_note));
  end if;
  return new;
end $$;
drop trigger if exists notify_account_decision on public.profiles;
create trigger notify_account_decision after update of status on public.profiles for each row execute function public.notify_account_decision();

-- 4) Accounts already stuck at "incomplete" move to review now (this also notifies the admins).
update public.profiles set status = 'pending' where status = 'incomplete' and role in ('blogger', 'business');
