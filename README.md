# FitLocker

Online store for home and gym fitness equipment. LEAP AI Residency, Evaluation 1.

- **Live URL:** https://fit-locker-xi.vercel.app/
- **Tech stack:** Next.js (App Router, TypeScript), Tailwind CSS, Vercel
- **Database:** Supabase (Postgres + Auth + Storage), with row-level security on every table
- **Plan:** [PLAN.md](PLAN.md) · **Rules for Claude:** [CLAUDE.md](CLAUDE.md) · **Tables:** [SCHEMA.md](SCHEMA.md) · **Logs:** [logs/](logs/)

## Beyond the minimum
- **Roles and private pages** (an idea from the brief). Every user has a role, `user` or `admin`, in the `profiles` table. Every admin page and admin save checks that role on the server, so typing `/admin/products` as a shopper gives a 404. Cart, checkout and orders send logged-out visitors to the login page. A user can't open another user's order by changing the id in the URL: the database itself (row-level security) only returns your own rows. See the security checks below.
- **3D walk-through homepage** (my own idea). On a laptop, scrolling walks you through the glass doors of a FitLocker shop into a gym with four stations: treadmill, dumbbells, power rack and cool-down mats. Animated figures are working out, and each station shows its real products and live prices with a Browse link. It is built in code with three.js, with no downloaded 3D models. Phones, browsers without 3D, and computers set to reduce motion get a lighter scroll story instead, which explains why it was shown. `/?3d=1` forces the 3D.
- **Checkout the browser can't cheat.** Prices, the total and the Rs 199 charge are worked out in one database function (`place_order`). It locks the stock rows, checks stock, creates the order and lowers stock in one transaction, so two shoppers can't buy the last item twice.
- **Admin order handling.** Each order has a detail page for the admin with the customer's name, email and address, and every item with its weight, quantity and price. The admin can Accept or Reject an order, then mark it Shipped and Delivered. Rejecting puts the stock back in the same database step, and shoppers see the status in their order history. Only admins can do this, and the database checks it too (`admin_set_order_status`).
- **Admin photo upload.** Admins upload a product photo (JPG, PNG or WebP, up to 3 MB) to Supabase Storage, or paste an image link. Only admins can write to the photo bucket.
- **AI-made product photos.** All 28 photos were generated for this store (see below), so no copyrighted images are used.
- **Security tests.** A script attacks the live database API as two throwaway shoppers (see "Security checks").
- **Extras built but not merged (my choice).** Buy again, workout videos, Use my location, buyer-only reviews, an AI review summary and an AI home gym builder were built and tested in PRs 16–21 on 18 Dec, then left unmerged so the submitted site stays the tested core. The branches are kept. See [session 10](logs/2026-12-18-session-10-extras-built-not-merged.md).

## Test list
Rows 2, 3 (filters), 4, 6, 7, 8 and 9 were re-checked on the live URL on 16 Dec at about 22:25 IST, in a fresh browser with no cookies and as a new shopper. All 21 of those checks passed. The other rows were checked when their features were built (PRs 6 and 7).

| # | What I checked | Result |
|---|----------------|--------|
| 1 | Sign up, log out, log back in; wrong password shows an error | Pass |
| 2 | Logged-out visitor opening /cart, /checkout or /orders is sent to /login | Pass |
| 3 | Shop lists all 29 products from the database; search and category/price filters narrow the list | Pass |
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
| Change an order's status or read customer emails through the admin database functions | Blocked: Pass |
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
