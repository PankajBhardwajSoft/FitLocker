# FitLocker

Online store for home and gym fitness equipment. LEAP AI Residency, Evaluation 1.

- **Live URL:** https://fit-locker-xi.vercel.app/
- **Tech stack:** Next.js (App Router, TypeScript), Tailwind CSS, Vercel
- **Database:** Supabase (Postgres + Auth)
- **Plan:** [PLAN.md](PLAN.md) · **Rules for Claude:** [CLAUDE.md](CLAUDE.md) · **Tables:** [SCHEMA.md](SCHEMA.md) · **Logs:** [logs/](logs/)

## Beyond the minimum
_To be filled in as features land._

## Test list
| # | What I checked | Result |
|---|----------------|--------|
| 1 | Sign up, log out, log back in; wrong password shows an error | Pass |
| 2 | Logged-out visitor opening /cart, /checkout or /orders is sent to /login | Pass |
| 3 | Shop lists all 28 products from the database; search and category/price filters narrow the list | Pass |
| 4 | Picking a weight changes the price (Hex dumbbell 2 kg Rs 499 to 10 kg Rs 1,999) | Pass |
| 5 | Cart is saved in the database per user (items stay across pages; another user sees an empty cart) | Pass |
| 6 | A heavy item (25 kg bumper plate) adds Rs 199 delivery in the cart and at checkout | Pass |
| 7 | Checkout is blocked on an empty cart and on a bad PIN code | Pass |
| 8 | Placing an order drops stock for that variant only (10 kg hex 20 to 19, 25 kg bumper 10 to 9) and empties the cart | Pass |
| 9 | Order history shows the shopper's own orders; another user gets "not found" for them | Pass |
| 10 | Admin adds a product (with an uploaded photo and a 22 kg weight) and it appears in the store; a non-admin gets 404 on /admin and their save is refused | Pass |

## Product photos
All 28 product photos in `public/products/` are AI-generated (made with Figma AI), so no real brand or copyrighted photo is used. Each product row stores `image_credit = 'AI-generated product image'`.

## Run locally
```bash
npm install
cp .env.example .env.local   # fill in your own values
npm run dev
```
