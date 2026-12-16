# FitLocker demo script (6 minutes + 6 minutes of questions)

Demo: Sat 19 Dec, 2 to 4 PM IST, on Zoom. The demo stops at 6:00 sharp, so practise it with a timer at least twice.

## Before the call (do this 30 minutes before)
- **Turn animations on.** Windows Settings > Accessibility > Visual effects > Animation effects = On. Refresh the page after. If you forget, open `https://fit-locker-xi.vercel.app/?3d=1` instead.
- **Use the live URL in a private (incognito) window.** Don't use your laptop's local copy.
- **Two logins ready:** your demo shopper account in the private window, and your admin (hotmail) account in a normal window. Type the passwords yourself. Never show them on screen.
- **Place one order as the shopper beforehand**, so the order history and the admin list aren't empty.
- **Know the starting stock** of the item you'll buy live. Use the **25 kg Bumper Plate**: it is heavy, so it also shows the Rs 199 charge.
- **Test Zoom screen sharing** and close any notifications.

### Tabs to open, in this order
1. Live site, private window: `https://fit-locker-xi.vercel.app/?3d=1`
2. Live site, admin window: `https://fit-locker-xi.vercel.app/admin/orders`
3. Supabase, Table Editor: `product_variants` (filter on Bumper Plate) and `orders`
4. GitHub repo: README.md, PLAN.md, CLAUDE.md, logs/
5. Vercel dashboard: Deployments list

## The 6 minutes

**0:00 to 0:45 · Lead with what's special: the 3D homepage**
- Scroll slowly from the shop front, through the glass doors and past the four stations.
- Say: "This is my own idea. You walk into a FitLocker gym. Each station shows real products and live prices from my database, with a Browse link. It's built in code with three.js, with no downloaded models. On a phone, or if a computer asks for less motion, it switches to a lighter version by itself."

**0:45 to 2:15 · Shopper journey**
- Click Browse at the dumbbell station, or Shop all. Use the **Weights** filter and a price filter.
- Open Hex Rubber Dumbbell. Click **2 kg**, then **10 kg**. Say: "The price changes from Rs 499 to Rs 1,999, because every weight has its own price and stock."
- Open **Bumper Plate**, pick **25 kg** and add it to the cart. Open the Cart. Say: "Anything over 20 kg adds Rs 199 delivery. The server works that out, not the browser."
- Click Checkout, fill in the address and press **Pay (demo)**. You land on the order page.

**2:15 to 3:15 · Behind the click (show the database)**
- Switch to Supabase, `product_variants`, Bumper Plate 25 kg. Say: "Stock was 10 and now it's 9."
- Open `orders`: "Here's the new row, with my user id, the total and a fake payment reference."
- Say: "When I press Pay, my server calls one database function, `place_order`. It locks the stock, checks there's enough, writes the order and its items, lowers the stock and empties my cart, all in one step. If any part fails, nothing changes. So two people can't buy the last plate."

**3:15 to 4:30 · Admin journey**
- Admin window: Admin > **Add product**. Fill in a name, a category, material, one 22 kg weight with a price and stock, and upload a photo. Save it, then open the shop and show that it appears.
- Admin > **Orders** > **View** on the order you just placed. Show the customer, address and items, then press **Accept** and **Mark shipped**.
- Say: "Only an admin can do this. The server checks my role on every admin page and action, and the database checks it again."

**4:30 to 5:15 · Security in one breath**
- In the shopper window, type `/admin/products`: you get a 404. Change the order number in `/orders/<id>` to someone else's: "not found".
- Say: "I wrote a script that attacks my own database as two fake shoppers: reading other people's orders, faking totals, making themselves admin. All of those attacks are blocked, and the results are in the README."

**5:15 to 6:00 · How I built it with AI**
- GitHub > **PLAN.md**: "I wrote the plan before any code, and Claude worked through it step by step, one branch and one PR each."
- **CLAUDE.md**: "These are my rules for Claude: plan first, no secrets in code, prices computed on the server, admin checked on the server."
- **logs/**, one prompt that worked and one that didn't (see below).
- Close with: "Live site, database and code are all public, and no key is in the repo."

## Prompts to show from logs/
- **Worked:** Session 05: *"Can we make a homepage that drives from opening the gate of a home and then it will goes from treadmill to dumpling…"* turned into the walk-through with products at each stop.
- **Pushed back, and I agreed:** Session 03: I asked for photos from Google. Claude refused because of copyright and made AI photos instead.
- **Didn't work the first time:** Session 02: I rejected the first design as "AI-looking". Also, the Unsplash key never worked, so we switched to Figma AI.
- **AI estimate was wrong:** Claude estimated 1.5 to 2 days for the 3D, and the first version took about 10 minutes. I then spent the time on making it look like a real gym.

## Likely questions, with plain answers

**"Name your tables and how they connect."**
- `profiles`: one row per user, with their name and role (user or admin).
- `categories`: weights, mats, machines and bands.
- `products`: name, material, photo, category.
- `product_variants`: each weight of a product, with its own price and stock. **The cart and orders point at a variant, not a product.** That's why picking 5 kg carries its own price.
- `cart_items`: user, variant, quantity. Saved in the database, one list per user.
- `orders`: user, totals, delivery charge, address, fake payment ref, status.
- `order_items`: what was bought, with name and price copied in, so old orders don't change if the admin edits a product later.
- `reviews` and `review_summaries`: there but empty. I cut the reviews feature.

**"Where are your secrets kept?"**
The database keys are in Vercel's environment settings and in a local `.env.local` that git ignores. Only the public browser key goes to the browser, and it can only do what the database rules allow. I scanned the repo, the git history and the logs, and no key is there.

**"How do you stop me seeing someone else's order?"**
The database has row-level security: a rule on each table that only returns your own rows. Even with my public key and a direct database call, you get nothing back. The page also checks, but the database is the real lock.

**"Why is Rs 199 charged once per order, not per item?"**
The brief says items over 20 kg "add a Rs 199 delivery charge". I read that as one heavy-delivery charge per order, the way real shops charge for a delivery trip. It's one line in the checkout function if you want it per item.

**"Why aren't your logs /export files?"**
I built in Claude Code sessions inside a claude.ai project chat, and that has no /export command. So each session is saved as markdown, with my prompts word for word and keys and emails removed. Each log file says this at the top.

**"What's the FIT FOCUS product?"**
I added it through my own admin page to test that adding a product works end to end.

**"What happens if two people buy the last item at once?"**
The checkout function locks that stock row first. The second buyer waits, then sees "Not enough stock".

**"What would you add next?"**
Buy again, reviews with an AI summary, and Use my location. I chose to spend the time on the 3D homepage, the admin order handling and the security tests instead.

**"What does RLS / server action / transaction mean?"**
- **RLS:** a rule inside the database that decides which rows each user can see or change.
- **Server action:** code that runs on my server when you press a button, never in your browser.
- **Transaction:** a group of database changes that all happen, or none do.
