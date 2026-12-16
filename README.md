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
| _to be filled in_ | | |

## Product photos
All 28 product photos in `public/products/` are AI-generated (made with Figma AI), so no real brand or copyrighted photo is used. Each product row stores `image_credit = 'AI-generated product image'`.

## Run locally
```bash
npm install
cp .env.example .env.local   # fill in your own values
npm run dev
```
