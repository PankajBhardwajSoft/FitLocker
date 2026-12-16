import Link from "next/link";
import type { Metadata } from "next";
import { requireAdmin } from "@/lib/admin";
import { formatRs } from "@/lib/format";
import { statusLabel } from "@/lib/orderStatus";

export const metadata: Metadata = { title: "Admin orders — FitLocker" };

const date = new Intl.DateTimeFormat("en-IN", { dateStyle: "medium", timeStyle: "short", timeZone: "Asia/Kolkata" });

type Row = {
  id: number; created_at: string; status: string; total: number; delivery_charge: number; ship_name: string; city: string; pincode: string;
  profiles: { full_name: string | null } | null;
  order_items: { product_name: string; variant_label: string; quantity: number }[];
};

export default async function AdminOrders() {
  const { supabase } = await requireAdmin("/admin/orders");
  // Admins can read every order (RLS: own orders or is_admin()).
  const { data } = await supabase
    .from("orders")
    .select("id, created_at, status, total, delivery_charge, ship_name, city, pincode, profiles(full_name), order_items(product_name, variant_label, quantity)")
    .order("created_at", { ascending: false })
    .limit(200);
  const orders = (data ?? []) as unknown as Row[];

  return (
    <div>
      <h1 className="font-display text-6xl font-black uppercase leading-[0.9]">All orders</h1>
      {orders.length === 0 ? (
        <p className="mt-8 text-graphite/60">No orders yet.</p>
      ) : (
        <table className="mt-8 w-full text-sm">
          <thead className="border-b border-graphite/15 text-left text-xs uppercase tracking-widest text-graphite/50">
            <tr><th className="py-2 font-medium">Order</th><th className="font-medium">Customer</th><th className="font-medium">Items</th><th className="font-medium">Status</th><th className="font-medium">Delivery</th><th className="text-right font-medium">Total</th><th></th></tr>
          </thead>
          <tbody className="divide-y divide-graphite/10 align-top">
            {orders.map((o) => (
              <tr key={o.id}>
                <td className="py-3"><p className="font-semibold">#{o.id}</p><p className="text-graphite/55">{date.format(new Date(o.created_at))}</p></td>
                <td className="py-3"><p>{o.profiles?.full_name || o.ship_name}</p><p className="text-graphite/55">{o.city} {o.pincode}</p></td>
                <td className="py-3">{o.order_items.map((i, k) => <p key={k}>{i.product_name} ({i.variant_label}) × {i.quantity}</p>)}</td>
                <td className="py-3 font-semibold">{statusLabel(o.status)}</td>
                <td className="py-3">{o.delivery_charge ? formatRs(o.delivery_charge) : "Free"}</td>
                <td className="py-3 text-right font-semibold">{formatRs(o.total)}</td>
                <td className="py-3 pl-4 text-right"><Link href={`/admin/orders/${o.id}`} className="font-semibold underline">View</Link></td>
              </tr>
            ))}
          </tbody>
        </table>
      )}
    </div>
  );
}
