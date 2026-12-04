# SymptomBrief

Next.js 14 + Supabase + Claude API + Stripe.

## Run it
1. `npm install`
2. Create a Supabase project. In the SQL editor, run `supabase/schema.sql`.
   (Optional for testing: Auth > Providers > Email > turn off "Confirm email".)
3. `cp .env.example .env.local` and fill in every value.
4. `npm run dev` then open http://localhost:3000

## Stripe
- Create two Prices: $7 recurring monthly, and $29 one-time. Put their IDs in `.env.local`.
- Local webhooks: `stripe listen --forward-to localhost:3000/api/webhook` and copy the signing secret into `STRIPE_WEBHOOK_SECRET`.
- Production webhook endpoint: `https://YOUR-DOMAIN/api/webhook` with events `checkout.session.completed` and `customer.subscription.deleted`.

## Deploy
Push to GitHub, import into Vercel, add the same env vars, set `NEXT_PUBLIC_SITE_URL` to your domain.

## Before charging real users
- Add a privacy policy and terms page (this app handles health data).
- Add rate limiting on `/api/brief` for guests.
