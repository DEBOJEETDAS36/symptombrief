# SymptomBrief

Next.js 14 + MongoDB + Groq API + Stripe.

## Run it
1. `npm install`
2. Start MongoDB locally (or create a MongoDB Atlas cluster). No SQL schema step is needed: collections and indexes are created automatically on first use.
3. `cp .env.example .env.local` and fill in every value. Generate `AUTH_SECRET` with:
   `node -e "console.log(require('crypto').randomBytes(32).toString('hex'))"`
4. `npm run dev` then open http://localhost:3000

## Data model
MongoDB database from `MONGODB_DB` (default `symptombrief`) with four collections:
- `users` — `email` (unique), `passwordHash`, `isPro`, `stripeCustomer`
- `logs` — `userId`, `logDate`, `text`, `severity`, `triggers`, `meds`
- `briefs` — `userId`, `kind` (`brief` or `overview`), `content`
- `waitlist` — `email` (unique), `createdAt`

Indexes are created on first request: `users.email` unique, `logs(userId, logDate)`, `briefs(userId, createdAt)`, `waitlist.email` unique.

## Auth
Accounts are email + password. Passwords are hashed with scrypt, and sessions use a signed HTTP-only cookie (JWT, 30 days) via `jose`. API routes accept either the cookie or an `Authorization: Bearer <token>` header.

## Groq
Create an API key at https://console.groq.com/keys and set `GROQ_API_KEY`. `GROQ_MODEL` defaults to `openai/gpt-oss-20b`; any Groq chat model that supports JSON mode works.

## Stripe (not live yet)
Pricing is hidden while the product is in early access; visitors join the waitlist on the home page instead. The checkout API and env vars are kept for when plans go live.
- Create two Prices: $7 recurring monthly, and $29 one-time. Put their IDs in `.env.local`.
- Local webhooks: `stripe listen --forward-to localhost:3000/api/webhook` and copy the signing secret into `STRIPE_WEBHOOK_SECRET`.
- Production webhook endpoint: `https://YOUR-DOMAIN/api/webhook` with events `checkout.session.completed` and `customer.subscription.deleted`.

## Waitlist admin
- Set `ADMIN_EMAILS` to a comma-separated list of the accounts allowed to manage the waitlist.
- Sign in with one of those emails, then open `/admin/waitlist` (a **Waitlist** link appears in the nav).
- The dashboard shows every signup, supports search and status filters, and lets you mark entries **New → Invited → Demo sent → Converted**, delete entries, copy all emails, or export the current view as CSV.
- Waitlist API: `GET /api/admin/waitlist` (list), `PATCH` (`{ id, status }`), `DELETE ?id=...`, and `GET ...?format=csv`. All require an admin session.

## Deploy
Push to GitHub, import into Vercel, add the same env vars, set `NEXT_PUBLIC_SITE_URL` to your domain, and allow Vercel's IPs in MongoDB Atlas (or use a connection string that permits your deployment).

## Migrating existing Supabase data
The app no longer depends on Supabase. Supabase Auth password hashes cannot be exported, so existing users must create an account again (or you can add a password-reset flow). Row-level security is replaced by server-side ownership checks: every logs/briefs query is filtered by the signed-in user's `userId`, while shared brief links remain readable by id.

## Before charging real users
- Add a privacy policy and terms page (this app handles health data).
- Add rate limiting on `/api/brief` for guests.
- Add password reset and email verification if you need them.
