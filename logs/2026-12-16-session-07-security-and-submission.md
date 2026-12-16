# Session 07 — 16 Dec 2026 — Security tests and submission prep

How this log was made: this build runs in a Claude Code session inside a claude.ai project thread,
which has no `/export` command (see session 01). Pankaj's prompts are copied word for word; Claude's
replies are summarised. Times are IST. Checked for keys, passwords and tokens before committing.

## Prompts 1–3 (22:07–22:10)
> next steps

> ok

> why ?? "ANTHROPIC_API_KEY in Vercel."

**Claude:** Planned security tests, Buy again and reviews with an AI summary. Explained that the API key
lives only in Vercel's server settings, never in the repo, the chat or the browser.

## Prompts 4–5 (22:13–22:14)
> skip extras and only crate which are present show only

> skip

**Claude:** Cancelled all extras. Kept the security tests because they only check what exists.

**Security tests:** 26 checks as throwaway shoppers, against the live database API and the local site.
24 passed. Two holes: calling checkout directly accepted 400,000 characters of address text, and any
logged-in user could insert a review. Test accounts and orders were deleted and stock restored afterwards.

## Prompts 6–7 (22:14–22:16)
> Check the new file and give me which are the pending things for the payment.

> now check   (attached the Evaluation 1 brief PDF)

**Claude:** The fake payment is done. Listed the submission must-dos from the brief, and pushed back on
skipping every extra (the brief rewards going beyond the minimum).

## Prompts 8–10 (22:18–22:20)
> ok start must do

> ok

> no only  start must do

**Claude:** Migration 0005 sets database length limits on shipping text and removes the review write rules.
It is applied to Supabase, and all 21 API attacks are now blocked (PR 11). Then the must-dos: README,
these logs, a secret scan and a click-through.

## Prompt 11 (22:58)
> Uh, I have processed the first and the second steps, and after that, everything looks good. But there is a one issue. After clicking on orders, it's not showing me complete details of the person and the order list, and there should be a option to accept or reject the order or status update.

**Claude:** Planned an admin order detail page and a status flow (Placed, then Accept or Reject, then Shipped,
then Delivered, with Reject putting the stock back) and waited for an ok. Pushed back on scope: no customer
emails and no status history.

## Prompt 12 (23:00)
> ok

**Claude:** Migration 0006 adds two admin-only database functions, one to change the status and one to read
the customer's email. Built the detail page and the buttons. 13 of 14 checks passed with throwaway accounts (the 14th, Shipped to Delivered, failed only on screen timing; the database showed Delivered), which were
then deleted. Shoppers calling the functions are refused, and an invalid jump (accepted to delivered) is
refused. Rejecting restored the stock (8 back to 10), and the shopper sees "Rejected, refunded (demo)".

## What I decided vs what the AI did
- Pankaj: cut the extras, approved the fixes and the must-do list.
- Claude: wrote and ran the attack tests, found and fixed two real holes, and cleaned up its own test data.
