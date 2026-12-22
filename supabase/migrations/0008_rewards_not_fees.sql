-- Influencers are not paid: each campaign says what the brand gives them (voucher, gift card, product, ...).
-- fee_kwd now means the optional value of that reward per influencer.
alter table public.campaigns drop constraint if exists campaigns_reward_type_check;
update public.campaigns set reward_type = case reward_type when 'gift' then 'product' when 'experience' then 'experience' else 'other' end
  where reward_type not in ('voucher', 'gift_card', 'product', 'experience', 'service', 'other');
alter table public.campaigns alter column reward_type set default 'voucher';
alter table public.campaigns add constraint campaigns_reward_type_check
  check (reward_type in ('voucher', 'gift_card', 'product', 'experience', 'service', 'other'));
comment on column public.campaigns.fee_kwd is 'Optional value of the reward per influencer, in KWD';
