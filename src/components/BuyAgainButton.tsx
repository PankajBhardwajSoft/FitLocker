"use client";

import Link from "next/link";
import { useActionState } from "react";
import { buyAgain, type BuyAgainState } from "@/app/cart/actions";

export default function BuyAgainButton({ orderId, compact = false }: { orderId: number; compact?: boolean }) {
  const [state, action, pending] = useActionState<BuyAgainState, FormData>(buyAgain, {});
  const done = state.at !== undefined;
  return (
    <form action={action} className={compact ? "text-right" : ""}>
      <input type="hidden" name="order_id" value={orderId} />
      <button
        disabled={pending}
        className={`font-semibold uppercase tracking-widest disabled:opacity-50 ${
          compact
            ? "border-2 border-graphite/20 px-3 py-2 text-xs hover:border-graphite"
            : "bg-signal px-6 py-3 text-sm text-white hover:brightness-95"
        }`}
      >
        {pending ? "Adding…" : "Buy again"}
      </button>
      <div aria-live="polite" className="text-sm">
        {state.error && <p role="alert" className="mt-2 text-signal">{state.error}</p>}
        {done && (
          <div className="mt-2">
            {state.added ? (
              <p>
                Added {state.added} item{state.added === 1 ? "" : "s"} to your cart.{" "}
                <Link href="/cart" className="font-semibold underline">Go to cart</Link>
              </p>
            ) : (
              <p className="text-signal">Nothing was added.</p>
            )}
            {!!state.skipped?.length && (
              <ul className="mt-1 text-graphite/70">
                {state.skipped.map((s) => (
                  <li key={s}>Skipped {s}</li>
                ))}
              </ul>
            )}
          </div>
        )}
      </div>
    </form>
  );
}
