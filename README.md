# Inflora — Where Influence Grows

Micro-influencer campaign platform for Kuwait (Arabic / English). Next.js + Supabase, hosted on Netlify.

## Phase 1 (done)
- Sign up as blogger or business, email + password
- Blogger profile: personal info, social accounts, performance, niches, services and prices, participation types
- Business account with several brands
- Admin review: approve, reject with a note, suspend, reactivate
- Approved businesses can browse approved bloggers with filters

## Set up
1. Create a Supabase project and run `supabase/migrations/0001_phase1.sql` in its SQL editor.
2. Copy `.env.example` to `.env.local` and fill in the project URL and anon key.
3. `npm install && npm run dev`
4. Make yourself admin after signing up (SQL editor):
   `update profiles set role = 'admin', status = 'approved' where email = 'you@example.com';`

## Next phases
2. Campaigns, matching, applications, selection
3. Cart, KNET payment (MyFatoorah / Tap), invoices
4. Proof of posts, ratings, payouts, dashboards
5. Notifications, discount codes, reports
