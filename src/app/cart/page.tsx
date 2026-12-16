import Link from "next/link";
import type { Metadata } from "next";
import { requireUser } from "@/lib/auth";
import { getCart } from "@/lib/cart";
import { formatRs, formatWeight, HEAVY_KG } from "@/lib/format";
import ProductImage from "@/components/ProductImage";
import { removeItem, updateQuantity } from "./actions";

export const metadata: Metadata = { title: "Cart — FitLocker" };

export default async function CartPage() {
  const { supabase } = await requireUser("/cart");
  const cart = await getCart(supabase);

  return (
    <div className="mx-auto max-w-7xl px-5 py-10 lg:px-8">
      <p className="text-xs font-semibold uppercase tracking-[0.25em] text-graphite/50">Your</p>
      <h1 className="font-display text-7xl font-black uppercase leading-[0.9]">Cart</h1>

      {cart.lines.length === 0 ? (
        <div className="mt-10 border border-graphite/10 bg-white/50 p-10 text-center">
          <p className="text-lg">Your cart is empty.</p>
          <Link href="/shop" className="mt-6 inline-block bg-graphite px-6 py-3 text-sm font-semibold uppercase tracking-widest text-chalk">
            Browse equipment
          </Link>
        </div>
      ) : (
        <div className="mt-10 grid gap-10 lg:grid-cols-12">
          <ul className="divide-y divide-graphite/10 border-y border-graphite/10 lg:col-span-8">
            {cart.lines.map((l) => {
              const p = l.variant.products;
              const heavy = Number(l.variant.weight_kg) > HEAVY_KG;
              const short = !p.is_active || l.quantity > l.variant.stock;
              return (
                <li key={l.id} className="flex gap-5 py-5">
                  <Link href={`/shop/${p.slug}`} className="h-28 w-28 shrink-0 overflow-hidden bg-bone">
                    <ProductImage src={p.image_url} alt={p.name} />
                  </Link>
                  <div className="flex flex-1 flex-col">
                    <div className="flex justify-between gap-4">
                      <div>
                        <Link href={`/shop/${p.slug}`} className="font-semibold hover:underline">{p.name}</Link>
                        <p className="text-sm text-graphite/60">
                          {l.variant.label === formatWeight(Number(l.variant.weight_kg)) ? l.variant.label : `${l.variant.label} · ${formatWeight(Number(l.variant.weight_kg))}`} · {formatRs(l.variant.price)} each
                        </p>
                        {heavy && <p className="mt-1 inline-block bg-signal px-2 py-0.5 text-[11px] font-bold uppercase tracking-wider text-white">Heavy item</p>}
                        {short && (
                          <p role="alert" className="mt-1 text-sm font-semibold text-signal">
                            {!p.is_active ? "No longer sold. Please remove it." : `Only ${l.variant.stock} left. Lower the quantity.`}
                          </p>
                        )}
                      </div>
                      <p className="font-semibold">{formatRs(l.variant.price * l.quantity)}</p>
                    </div>
                    <div className="mt-auto flex items-center gap-4 pt-3 text-sm">
                      <form action={updateQuantity} className="flex items-center gap-2">
                        <input type="hidden" name="id" value={l.id} />
                        <label htmlFor={`q-${l.id}`} className="text-graphite/60">Qty</label>
                        <input
                          id={`q-${l.id}`}
                          name="quantity"
                          type="number"
                          min={1}
                          max={Math.max(1, Math.min(20, l.variant.stock))}
                          defaultValue={l.quantity}
                          className="w-16 border border-graphite/20 bg-white px-2 py-1"
                        />
                        <button className="underline">Update</button>
                      </form>
                      <form action={removeItem}>
                        <input type="hidden" name="id" value={l.id} />
                        <button className="text-graphite/60 underline hover:text-signal">Remove</button>
                      </form>
                    </div>
                  </div>
                </li>
              );
            })}
          </ul>

          <aside className="h-fit border border-graphite/10 bg-white/60 p-6 lg:col-span-4">
            <h2 className="font-display text-2xl font-extrabold uppercase">Summary</h2>
            <dl className="mt-4 space-y-2 text-sm">
              <div className="flex justify-between"><dt>Subtotal</dt><dd>{formatRs(cart.subtotal)}</dd></div>
              <div className="flex justify-between">
                <dt>Delivery{cart.heavy && <span className="text-graphite/55"> (heavy item over {HEAVY_KG} kg)</span>}</dt>
                <dd data-testid="delivery">{cart.delivery ? formatRs(cart.delivery) : "Free"}</dd>
              </div>
              <div className="flex justify-between border-t border-graphite/10 pt-3 text-base font-bold">
                <dt>Total</dt><dd>{formatRs(cart.total)}</dd>
              </div>
            </dl>
            {cart.problems.length > 0 ? (
              <p className="mt-6 text-sm text-signal">Fix the items marked above to check out.</p>
            ) : (
              <Link href="/checkout" className="mt-6 block bg-graphite py-4 text-center text-sm font-semibold uppercase tracking-widest text-chalk hover:bg-iron">
                Checkout
              </Link>
            )}
          </aside>
        </div>
      )}
    </div>
  );
}
