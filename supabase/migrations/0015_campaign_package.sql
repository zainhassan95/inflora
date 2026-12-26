-- The package a campaign uses: it must invite exactly this many influencers.
alter table public.campaigns add column if not exists package_size integer check (package_size is null or package_size > 0);
