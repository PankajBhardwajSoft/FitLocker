# FitLocker — Build Plan (approved by Pankaj 15 Dec 2026)

Written 15 Dec 2026, before any app code. Deadline: Fri 18 Dec, 8:00 PM IST (aim to be "done" by Thu night, Fri = buffer).

## Stack (recommended, see options in the reply)
- Next.js (App Router, TypeScript) + Tailwind — one codebase for pages and server routes
- Supabase — Postgres database + email/password auth + row-level security (RLS)
- Vercel (Hobby) — hosting, auto-deploy from GitHub `main`
- Claude API, called ONLY from server routes; key lives in Vercel env vars, never in the browser or repo

## Order of work (one git branch per step, merged to main, deployed)
Day 1 — Tue 15 Dec
1. Repo skeleton: Next.js app, .gitignore (incl. .env*), CLAUDE.md, PLAN.md, README stub, logs/
2. **Deploy "hello world" to Vercel on day 1** (riskiest step, do it first, not last)
3. Supabase project + schema (tables below) + RLS policies
4. Seed 25+ products across 4 categories, weight variants, images

Day 2 — Wed 16 Dec (core 8)
5. Sign up / log in / log out; `profiles.role` = user | admin
6. Product list from DB + search + filter (category, price range)
7. Product page: weight, material, variant picker that changes price and shows stock
8. Cart in DB per user (add, change qty, remove), Rs 199 heavy-item charge shown
9. Checkout with fake payment → order + order_items; stock drops for that variant in ONE database transaction (Postgres function), blocked if stock is short or cart empty
10. Order history + order detail (only your own)
11. Admin: add / edit products and variants, see all orders

Day 3 — Thu 17 Dec (extras, in priority order)
12. Roles & private pages hardening (middleware + RLS; test URL tampering)
13. Buy again (skip out-of-stock with message)
14. Workout video link on product page
15. Use my location (browser geolocation → reverse geocode → city + pincode)
16. Reviews + ratings + AI "Customers say" summary (3+ reviews, regenerated on new review)
17. AI home gym builder (budget, space, goal → products from OUR catalog only + total)
18. Design polish pass (looks like a real store)

Day 4 — Fri 18 Dec (until 6 PM, hard stop 7 PM)
19. Test list in README (8–10 checks incl. wrong use), fix fails
20. README final, logs/ exported and scrubbed for secrets, repo secret scan
21. Incognito click-through on live URL; create demo shopper + admin logins

Sat 19 Dec morning: rehearse 6-minute demo with a timer.

## Pricing rules
- Price lives on the **variant** (every product has ≥1 variant; weights have 2/5/10 kg etc.)
- Delivery: Rs 199 if ANY cart item's variant weight > 20 kg (flat once per order — to confirm)
- Prices in whole rupees (integer), computed on the server at checkout, never trusted from the browser

## Cut line if behind
Drop in this order: AI gym builder → location → video → design polish. Never drop: the 8 core, the 4 "done when" checks, deploy, README tests, logs.
