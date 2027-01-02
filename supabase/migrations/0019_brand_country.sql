-- Owners (brands) get a country, like influencers have.
alter table brands add column if not exists country text not null default 'Kuwait';

-- Save the owner's country chosen at sign-up.
create or replace function public.handle_new_user()
 returns trigger language plpgsql security definer set search_path to 'public'
as $function$
declare
  m jsonb := coalesce(new.raw_user_meta_data, '{}'::jsonb);
  r text := coalesce(m->>'role', 'blogger');
  nm text := nullif(trim(m->>'full_name'), '');
  allowed text[] := array['food','beauty','perfume','fashion','lifestyle','family','fitness','sports','travel','tech',
                          'gaming','cars','home','entertainment','art','business','education','pets','events'];
  picked text[] := '{}';
  h text;
  p text;
  a integer;
begin
  if r not in ('blogger', 'business') then r := 'blogger'; end if;
  insert into profiles (id, role, full_name, email, phone)
  values (new.id, r::user_role, nm, new.email, nullif(trim(m->>'phone'), ''));

  if r = 'business' then
    if nullif(trim(m->>'company_name'), '') is not null then
      insert into brands (owner_id, name, instagram, phone, country)
      values (new.id, trim(m->>'company_name'),
              nullif(ltrim(trim(m->>'instagram'), '@'), ''), nullif(trim(m->>'phone'), ''),
              coalesce(nullif(trim(m->>'country'), ''), 'Kuwait'));
    end if;
  else
    a := case when (m->>'age') ~ '^\d{1,2}$' and (m->>'age')::int between 13 and 99 then (m->>'age')::int end;
    if jsonb_typeof(m->'niches') = 'array' then
      select coalesce(array_agg(distinct v), '{}') into picked
      from jsonb_array_elements_text(m->'niches') as v where v = any(allowed);
    end if;
    insert into blogger_profiles (user_id, display_name, age, gender, nationality, country, area, niches)
    values (new.id, coalesce(nm, split_part(new.email, '@', 1)), a,
            case when m->>'gender' in ('female', 'male') then m->>'gender' end,
            nullif(trim(m->>'nationality'), ''),
            coalesce(nullif(trim(m->>'country'), ''), 'Kuwait'),
            nullif(trim(m->>'area'), ''), picked);
    foreach p in array array['instagram', 'tiktok', 'snapchat'] loop
      h := nullif(ltrim(trim(coalesce(m->>p, '')), '@'), '');
      if h is not null then
        insert into blogger_socials (user_id, platform, handle, url)
        values (new.id, p, left(h, 100),
                case p when 'instagram' then 'https://instagram.com/' || h
                       when 'tiktok' then 'https://www.tiktok.com/@' || h
                       else 'https://www.snapchat.com/add/' || h end);
      end if;
    end loop;
  end if;
  return new;
end $function$;
