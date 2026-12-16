"use client";

import Link from "next/link";
import { useActionState, useState } from "react";
import { addToCart, type CartState } from "@/app/cart/actions";
import { formatRs, formatWeight, HEAVY_DELIVERY, HEAVY_KG } from "@/lib/format";
import type { Variant } from "@/lib/types";

export default function VariantPicker({ variants, back }: { variants: Variant[]; back: string }) {
  const firstInStock = variants.find((v) => v.stock > 0) ?? variants[0];
  const [selectedId, setSelectedId] = useState(firstInStock.id);
  const v = variants.find((x) => x.id === selectedId) ?? firstInStock;
  const heavy = Number(v.weight_kg) > HEAVY_KG;
  const showPicker = variants.length > 1;
  const [state, action, pending] = useActionState<CartState, FormData>(addToCart, {});

  return (
    <div>
      <p className="font-display text-5xl font-black" aria-live="polite">
        {formatRs(v.price)}
      </p>

      {showPicker && (
        <fieldset className="mt-8">
          <legend className="mb-3 text-xs font-semibold uppercase tracking-widest text-graphite/60">
            Choose {variants.every((x) => /kg/.test(x.label)) ? "weight" : "option"}
          </legend>
          <div className="flex flex-wrap gap-2">
            {variants.map((x) => {
              const active = x.id === v.id;
              const out = x.stock === 0;
              return (
                <button
                  key={x.id}
                  type="button"
                  onClick={() => setSelectedId(x.id)}
                  aria-pressed={active}
                  className={`min-w-20 border-2 px-4 py-3 text-left transition ${
                    active ? "border-graphite bg-graphite text-chalk" : "border-graphite/15 hover:border-graphite"
                  } ${out ? "opacity-50 line-through" : ""}`}
                >
                  <span className="block font-display text-xl font-extrabold uppercase leading-none">{x.label}</span>
                  <span className={`mt-1 block text-xs ${active ? "text-chalk/70" : "text-graphite/55"}`}>{formatRs(x.price)}</span>
                </button>
              );
            })}
          </div>
        </fieldset>
      )}

      <dl className="mt-8 grid grid-cols-2 gap-px overflow-hidden border border-graphite/10 bg-graphite/10 text-sm">
        <div className="bg-chalk p-4">
          <dt className="text-xs uppercase tracking-widest text-graphite/50">Weight</dt>
          <dd className="mt-1 font-semibold">{formatWeight(Number(v.weight_kg))}</dd>
        </div>
        <div className="bg-chalk p-4">
          <dt className="text-xs uppercase tracking-widest text-graphite/50">Stock</dt>
          <dd className={`mt-1 font-semibold ${v.stock === 0 ? "text-signal" : ""}`}>
            {v.stock === 0 ? "Out of stock" : v.stock <= 5 ? `Only ${v.stock} left` : `${v.stock} in stock`}
          </dd>
        </div>
      </dl>

      <p className={`mt-4 border-l-4 p-3 text-sm ${heavy ? "border-signal bg-signal/10" : "border-graphite/20 bg-white/60"}`}>
        {heavy
          ? `Heavy item (over ${HEAVY_KG} kg): a flat ${formatRs(HEAVY_DELIVERY)} delivery charge is added to your order.`
          : "Free delivery on this item."}
      </p>

      <form action={action} className="mt-6 flex gap-3">
        <input type="hidden" name="variant_id" value={v.id} />
        <input type="hidden" name="back" value={back} />
        <label className="sr-only" htmlFor="qty">Quantity</label>
        <input
          id="qty"
          name="quantity"
          type="number"
          min={1}
          max={Math.max(1, Math.min(20, v.stock))}
          defaultValue={1}
          key={v.id}
          disabled={v.stock === 0}
          className="w-20 border-2 border-graphite/15 bg-white px-3 text-center font-semibold"
        />
        <button
          disabled={v.stock === 0 || pending}
          className="flex-1 bg-graphite py-4 text-sm font-semibold uppercase tracking-widest text-chalk hover:bg-iron disabled:cursor-not-allowed disabled:opacity-40"
        >
          {v.stock === 0 ? "Out of stock" : pending ? "Adding…" : `Add ${v.label} to cart`}
        </button>
      </form>
      <div aria-live="polite" className="mt-3 min-h-5 text-sm">
        {state.error && <p className="font-semibold text-signal">{state.error}</p>}
        {state.added && !state.error && (
          <p>
            Added to your cart. <Link href="/cart" className="font-semibold underline">View cart</Link>
          </p>
        )}
      </div>
    </div>
  );
}
