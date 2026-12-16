import Link from "next/link";
import { redirect } from "next/navigation";
import type { Metadata } from "next";
import { requireUser } from "@/lib/auth";
import { getCart } from "@/lib/cart";
import { formatRs, HEAVY_KG } from "@/lib/format";
import CheckoutForm from "@/components/CheckoutForm";

export const metadata: Metadata = { title: "Checkout — FitLocker" };

export default async function CheckoutPage() {
  const { supabase, user } = await requireUser("/checkout");
  const cart = await getCart(supabase);
  if (cart.lines.length === 0 || cart.problems.length > 0) redirect("/cart");

  return (
    <div className="mx-auto max-w-7xl px-5 py-10 lg:px-8">
      <h1 className="font-display text-7xl font-black uppercase leading-[0.9]">Checkout</h1>
      <div className="mt-10 grid gap-10 lg:grid-cols-12">
        <div className="lg:col-span-7">
          <h2 className="mb-6 font-display text-2xl font-extrabold uppercase">Delivery address</h2>
          <CheckoutForm totalLabel={formatRs(cart.total)} defaultName={String(user.user_metadata?.full_name ?? "")} />
        </div>
        <aside className="h-fit border border-graphite/10 bg-white/60 p-6 lg:col-span-5">
          <div className="flex items-baseline justify-between">
            <h2 className="font-display text-2xl font-extrabold uppercase">Order</h2>
            <Link href="/cart" className="text-sm underline">Edit cart</Link>
          </div>
          <ul className="mt-4 space-y-2 text-sm">
            {cart.lines.map((l) => (
              <li key={l.id} className="flex justify-between gap-4">
                <span>{l.variant.products.name} ({l.variant.label}) × {l.quantity}</span>
                <span>{formatRs(l.variant.price * l.quantity)}</span>
              </li>
            ))}
          </ul>
          <dl className="mt-4 space-y-2 border-t border-graphite/10 pt-4 text-sm">
            <div className="flex justify-between"><dt>Subtotal</dt><dd>{formatRs(cart.subtotal)}</dd></div>
            <div className="flex justify-between">
              <dt>Delivery{cart.heavy && <span className="text-graphite/55"> (heavy item over {HEAVY_KG} kg)</span>}</dt>
              <dd>{cart.delivery ? formatRs(cart.delivery) : "Free"}</dd>
            </div>
            <div className="flex justify-between border-t border-graphite/10 pt-3 text-base font-bold"><dt>Total</dt><dd>{formatRs(cart.total)}</dd></div>
          </dl>
        </aside>
      </div>
    </div>
  );
}
