import Link from "next/link";
import type { Metadata } from "next";
import { requireUser } from "@/lib/auth";
import { statusLabel } from "@/lib/orderStatus";
import { formatRs } from "@/lib/format";
import BuyAgainButton from "@/components/BuyAgainButton";

export const metadata: Metadata = { title: "Your orders — FitLocker" };

const date = new Intl.DateTimeFormat("en-IN", { dateStyle: "medium", timeZone: "Asia/Kolkata" });

export default async function OrdersPage() {
  const { supabase, user } = await requireUser("/orders");
  // RLS already limits this to the user's own orders; the filter makes it explicit
  // (admins can read every order, but this page is "my orders" for them too).
  const { data: orders } = await supabase
    .from("orders")
    .select("id, created_at, total, status, order_items(quantity)")
    .eq("user_id", user.id)
    .order("created_at", { ascending: false });

  return (
    <div className="mx-auto max-w-4xl px-5 py-10 lg:px-8">
      <p className="text-xs font-semibold uppercase tracking-[0.25em] text-graphite/50">Your</p>
      <h1 className="font-display text-7xl font-black uppercase leading-[0.9]">Orders</h1>
      {!orders?.length ? (
        <div className="mt-10 border border-graphite/10 bg-white/50 p-10 text-center">
          <p className="text-lg">You haven&apos;t placed any orders yet.</p>
          <Link href="/shop" className="mt-6 inline-block bg-graphite px-6 py-3 text-sm font-semibold uppercase tracking-widest text-chalk">Start shopping</Link>
        </div>
      ) : (
        <ul className="mt-10 divide-y divide-graphite/10 border-y border-graphite/10">
          {orders.map((o) => {
            const items = (o.order_items as { quantity: number }[]).reduce((s, i) => s + i.quantity, 0);
            return (
              <li key={o.id} className="flex items-start gap-4">
                <Link href={`/orders/${o.id}`} className="flex flex-1 items-center justify-between gap-4 py-5 hover:bg-white/50">
                  <div>
                    <p className="font-semibold">Order #{o.id}</p>
                    <p className="text-sm text-graphite/60">{date.format(new Date(o.created_at))} · {items} item{items === 1 ? "" : "s"} · {statusLabel(o.status)}</p>
                  </div>
                  <p className="font-semibold">{formatRs(o.total)}</p>
                </Link>
                <div className="max-w-56 py-5">
                  <BuyAgainButton orderId={o.id} compact />
                </div>
              </li>
            );
          })}
        </ul>
      )}
    </div>
  );
}
