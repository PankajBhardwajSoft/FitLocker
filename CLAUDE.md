# CLAUDE.md — FitLocker

## What this is
FitLocker: online store for home/gym fitness equipment. LEAP AI Residency Evaluation 1.
Shopper browses, picks a weight variant, adds to cart, checks out with a FAKE payment.
Admin adds/edits products and sees orders. Deadline Fri 18 Dec 2026, 8 PM IST.

## Stack
Next.js (App Router, TypeScript), Tailwind, Supabase (Postgres + Auth + RLS), Vercel, Claude API (server-only).

## Rules for Claude
1. Plan first. Show the plan and wait for my OK before writing code.
2. Smallest change that works. Don't touch files I didn't ask about.
3. Fix the real cause, then tell me what changed and why it is safe.
4. One task = one git branch. Never pile new work on a finished branch.
5. Unsure? Stop and ask. Never invent APIs, columns or facts — read the real files first.
6. Big irreversible choices (stack, DB, hosting, schema changes): show options + your pick + why.
7. Push back on my ideas when they are weak; don't just agree.

## Security rules (non-negotiable)
- No keys, passwords or tokens in code, commits, logs or screenshots. Secrets live in `.env.local` (gitignored) and Vercel env vars.
- `SUPABASE_SERVICE_ROLE_KEY` and `ANTHROPIC_API_KEY` are server-only. Never prefix them with `NEXT_PUBLIC_`, never import them into client components.
- Every admin page AND admin action checks `profiles.role = 'admin'` on the server. Hiding a button is not security.
- Users can only read their own cart, orders, reviews (enforced by RLS, not just UI).
- Prices, stock and the Rs 199 charge are computed on the server; never trust amounts from the browser.
- Don't install a new package without saying why and checking it's the real, maintained one.
- Before pushing, scan for secrets (`git grep -iE "key|secret|password|token"`).

## Business rules
- Price and stock live on `product_variants`. Changing weight changes price.
- Rs 199 delivery if any item's variant weight_kg > 20.
- Checkout: blocked on empty cart or insufficient stock; stock decrements in one transaction.
- Every product shows weight and material. Categories: weights, mats, machines, bands.

## Conventions
- Money: integer rupees. Display as "Rs 1,299".
- DB changes go in `supabase/migrations/` as SQL files, committed.
- Keep README test list updated with Pass/Fail as features land.
