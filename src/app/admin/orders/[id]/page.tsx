import Link from "next/link";
import { notFound } from "next/navigation";
import type { Metadata } from "next";
import { requireAdmin } from "@/lib/admin";
import { formatRs, formatWeight } from "@/lib/format";
import { NEXT_STATUS, statusLabel } from "@/lib/orderStatus";
import OrderStatusButtons from "@/components/OrderStatusButtons";

export const metadata: Metadata = { title: "Admin order — FitLocker" };

const date = new Intl.DateTimeFormat("en-IN", { dateStyle: "medium", timeStyle: "short", timeZone: "Asia/Kolkata" });

type Item = { id: number; product_name: string; variant_label: string; weight_kg: number; unit_price: number; quantity: number };

export default async function AdminOrder({ params }: PageProps<"/admin/orders/[id]">) {
  const { id } = await params;
  const orderId = Number(id);
  if (!Number.isInteger(orderId) || orderId < 1) notFound();

  const { supabase } = await requireAdmin(`/admin/orders/${orderId}`);
  const [{ data: order }, { data: customer }] = await Promise.all([
    supabase
      .from("orders")
      .select("id, created_at, status, status_updated_at, subtotal, delivery_charge, total, ship_name, ship_address, city, pincode, payment_ref, order_items(id, product_name, variant_label, weight_kg, unit_price, quantity)")
      .eq("id", orderId)
      .maybeSingle(),
    supabase.rpc("admin_order_customer", { p_order: orderId }).maybeSingle(),
  ]);
  if (!order) notFound();
  const items = order.order_items as Item[];
  const who = customer as { full_name: string | null; email: string } | null;
  const moves = NEXT_STATUS[order.status] ?? [];

  return (
    <div className="max-w-4xl">
      <Link href="/admin/orders" className="text-sm text-graphite/60 hover:text-graphite">← All orders</Link>
      <h1 className="mt-2 font-display text-6xl font-black uppercase leading-[0.9]">Order #{order.id}</h1>
      <p className="mt-2 text-sm text-graphite/60">
        {date.format(new Date(order.created_at))} · Payment ref {order.payment_ref}
      </p>

      <section className="mt-8 flex flex-wrap items-center justify-between gap-4 border-l-4 border-signal bg-bone/60 p-5">
        <div>
          <p className="text-xs uppercase tracking-widest text-graphite/50">Status</p>
          <p className="font-display text-3xl font-extrabold uppercase">{statusLabel(order.status)}</p>
          {order.status_updated_at && <p className="text-xs text-graphite/55">Updated {date.format(new Date(order.status_updated_at))}</p>}
        </div>
        {moves.length > 0 ? <OrderStatusButtons orderId={order.id} moves={moves} /> : <p className="text-sm text-graphite/60">No further changes.</p>}
      </section>

      <div className="mt-8 grid gap-6 sm:grid-cols-2">
        <section>
          <h2 className="text-xs font-semibold uppercase tracking-widest text-graphite/50">Customer</h2>
          <p className="mt-2 font-semibold">{who?.full_name || order.ship_name}</p>
          <p className="text-sm">{who?.email ?? "Email not available"}</p>
        </section>
        <section>
          <h2 className="text-xs font-semibold uppercase tracking-widest text-graphite/50">Ship to</h2>
          <p className="mt-2 font-semibold">{order.ship_name}</p>
          <p className="whitespace-pre-line text-sm">{order.ship_address}</p>
          <p className="text-sm">{order.city} {order.pincode}</p>
        </section>
      </div>

      <table className="mt-8 w-full text-sm">
        <thead className="border-b border-graphite/15 text-left text-xs uppercase tracking-widest text-graphite/50">
          <tr><th className="py-2 font-medium">Item</th><th className="font-medium">Weight</th><th className="text-right font-medium">Qty</th><th className="text-right font-medium">Price</th><th className="text-right font-medium">Line total</th></tr>
        </thead>
        <tbody className="divide-y divide-graphite/10">
          {items.map((i) => (
            <tr key={i.id}>
              <td className="py-3"><span className="font-semibold">{i.product_name}</span> <span className="text-graphite/55">({i.variant_label})</span></td>
              <td>{formatWeight(Number(i.weight_kg))}</td>
              <td className="text-right">{i.quantity}</td>
              <td className="text-right">{formatRs(i.unit_price)}</td>
              <td className="text-right">{formatRs(i.unit_price * i.quantity)}</td>
            </tr>
          ))}
        </tbody>
      </table>

      <dl className="ml-auto mt-6 max-w-xs space-y-1 text-sm">
        <div className="flex justify-between"><dt>Subtotal</dt><dd>{formatRs(order.subtotal)}</dd></div>
        <div className="flex justify-between"><dt>Delivery</dt><dd>{order.delivery_charge ? formatRs(order.delivery_charge) : "Free"}</dd></div>
        <div className="flex justify-between border-t border-graphite/15 pt-2 text-base font-semibold"><dt>Total</dt><dd>{formatRs(order.total)}</dd></div>
      </dl>
    </div>
  );
}
