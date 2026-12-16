"use client";

import { useActionState } from "react";
import { placeOrder, type CheckoutState } from "@/app/checkout/actions";

const field = "mt-1 w-full border-b-2 border-graphite/20 bg-transparent py-2 outline-none focus:border-signal";

export default function CheckoutForm({ totalLabel, defaultName }: { totalLabel: string; defaultName: string }) {
  const [state, action, pending] = useActionState<CheckoutState, FormData>(placeOrder, {});
  const v = state.values;

  return (
    <form action={action} className="space-y-6">
      <label className="block text-sm font-medium">
        Full name
        <input name="ship_name" required autoComplete="name" defaultValue={v?.ship_name ?? defaultName} className={field} />
      </label>
      <label className="block text-sm font-medium">
        Address
        <textarea name="ship_address" required rows={2} autoComplete="street-address" defaultValue={v?.ship_address} className={field} />
      </label>
      <div className="grid grid-cols-2 gap-6">
        <label className="block text-sm font-medium">
          City
          <input name="city" required autoComplete="address-level2" defaultValue={v?.city} className={field} />
        </label>
        <label className="block text-sm font-medium">
          PIN code
          <input name="pincode" required inputMode="numeric" pattern="[1-9][0-9]{5}" maxLength={6} autoComplete="postal-code" defaultValue={v?.pincode} className={field} />
        </label>
      </div>

      <div className="border border-dashed border-graphite/25 bg-white/50 p-4 text-sm">
        <p className="font-semibold">Payment (demo)</p>
        <p className="mt-1 text-graphite/60">This is a fake payment. No card details are asked for and no money is taken.</p>
      </div>

      {state.error && (
        <p role="alert" className="border-l-4 border-signal bg-signal/10 p-3 text-sm">{state.error}</p>
      )}

      <button
        disabled={pending}
        className="w-full bg-signal py-4 text-sm font-semibold uppercase tracking-widest text-white hover:brightness-95 disabled:opacity-50"
      >
        {pending ? "Processing…" : `Pay ${totalLabel} (demo)`}
      </button>
    </form>
  );
}
