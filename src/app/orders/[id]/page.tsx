import Link from "next/link";
import { notFound } from "next/navigation";
import type { Metadata } from "next";
import { requireUser } from "@/lib/auth";
import { statusLabel } from "@/lib/orderStatus";
import { formatRs, formatWeight } from "@/lib/format";
import BuyAgainButton from "@/components/BuyAgainButton";

export const metadata: Metadata = { title: "Order — FitLocker" };

const date = new Intl.DateTimeFormat("en-IN", { dateStyle: "medium", timeStyle: "short", timeZone: "Asia/Kolkata" });

type Item = { id: number; product_name: string; variant_label: string; weight_kg: number; unit_price: number; quantity: number };

export default async function OrderPage({ params, searchParams }: PageProps<"/orders/[id]">) {
  const { id } = await params;
  const placed = (await searchParams).placed === "1";
  const orderId = Number(id);
  if (!Number.isInteger(orderId) || orderId < 1) notFound();

  const { supabase, user } = await requireUser(`/orders/${orderId}`);
  const { data: order } = await supabase
    .from("orders")
    .select("id, created_at, status, subtotal, delivery_charge, total, ship_name, ship_address, city, pincode, payment_ref, order_items(id, product_name, variant_label, weight_kg, unit_price, quantity)")
    .eq("id", orderId)
    .eq("user_id", user.id)
    .maybeSingle();
  if (!order) notFound();
  const items = order.order_items as Item[];

  return (
    <div className="mx-auto max-w-4xl px-5 py-10 lg:px-8">
      {placed && (
        <p role="status" className="mb-8 border-l-4 border-signal bg-signal/10 p-4">
          Thank you. Your order is placed and the demo payment went through.
        </p>
      )}
      <Link href="/orders" className="text-sm text-graphite/60 hover:text-graphite">← All orders</Link>
      <h1 className="mt-2 font-display text-6xl font-black uppercase leading-[0.9]">Order #{order.id}</h1>
      <p className="mt-2 text-sm text-graphite/60">
        {date.format(new Date(order.created_at))} · {statusLabel(order.status)} · Payment ref {order.payment_ref}
      </p>

      <ul className="mt-8 divide-y divide-graphite/10 border-y border-graphite/10 text-sm">
        {items.map((i) => (
          <li key={i.id} className="flex justify-between gap-4 py-4">
            <span>
              <span className="font-semibold">{i.product_name}</span> ({i.variant_label === formatWeight(Number(i.weight_kg)) ? i.variant_label : `${i.variant_label}, ${formatWeight(Number(i.weight_kg))}`}) × {i.quantity}
            </span>
            <span>{formatRs(i.unit_price * i.quantity)}</span>
          </li>
        ))}
      </ul>

      <div className="mt-6 grid gap-8 sm:grid-cols-2">
        <div className="text-sm">
          <h2 className="mb-2 font-semibold uppercase tracking-widest text-graphite/50">Delivering to</h2>
          <p>{order.ship_name}</p>
          <p className="whitespace-pre-line">{order.ship_address}</p>
          <p>{order.city} {order.pincode}</p>
        </div>
        <dl className="space-y-2 text-sm">
          <div className="flex justify-between"><dt>Subtotal</dt><dd>{formatRs(order.subtotal)}</dd></div>
          <div className="flex justify-between"><dt>Delivery</dt><dd>{order.delivery_charge ? formatRs(order.delivery_charge) : "Free"}</dd></div>
          <div className="flex justify-between border-t border-graphite/10 pt-2 text-base font-bold"><dt>Total paid</dt><dd>{formatRs(order.total)}</dd></div>
        </dl>
      </div>

      <div className="mt-10">
        <BuyAgainButton orderId={order.id} />
      </div>
    </div>
  );
}
