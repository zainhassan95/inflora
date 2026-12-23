-- Businesses must book influencers through Inflora, not contact them directly.
-- Signed-in users and visitors can read only safe columns; handles, links, bio and birth date
-- are read on the server with the service key (the influencer's own page and the admin portal).
revoke select on public.blogger_socials from anon, authenticated;
grant select (user_id, platform, followers) on public.blogger_socials to anon, authenticated;

revoke select on public.blogger_profiles from anon, authenticated;
grant select (user_id, display_name, avatar_url, gender, nationality, country, area, niches, age,
              accepts_paid, accepts_gifts, avg_views, engagement_rate, updated_at)
  on public.blogger_profiles to anon, authenticated;
