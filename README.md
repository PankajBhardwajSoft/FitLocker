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

## Security checks (tampering tests)
Run with `node --env-file=.env.local tests/security-tamper.mjs`. It signs up two throwaway shoppers and attacks the real database API with only the public key, the same way someone in the browser console could. 16 Dec, after migration `0005_hardening.sql`:

| What I tried as a shopper | Result |
|---------------------------|--------|
| Read another user's order, order items, cart or profile (by URL and by direct API) | Blocked: Pass |
| Change, delete or add to another user's cart | Blocked: Pass |
| Insert an order with my own total, or edit my order's total or status | Blocked: Pass |
| Change a product's price or stock, add a product, upload a product photo | Blocked: Pass |
| Make myself admin by editing my profile role | Blocked: Pass |
| Open /admin/products, /admin/orders, /admin/products/new by typing the URL | 404: Pass |
| Type -5, 999 or 1.5 into the quantity box | Refused by the server: Pass |
| Call checkout directly with more than the stock, or logged out | Blocked: Pass |
| Call checkout directly with 200,000-character address text | Was accepted (Fail), now blocked by a database limit: Pass |
| Write a review without buying | Was accepted (Fail), write rules removed (reviews not built): Pass |

## Product photos
All 28 product photos in `public/products/` are AI-generated (made with Figma AI), so no real brand or copyrighted photo is used. Each product row stores `image_credit = 'AI-generated product image'`.

## Run locally
```bash
npm install
cp .env.example .env.local   # fill in your own values
npm run dev
```
