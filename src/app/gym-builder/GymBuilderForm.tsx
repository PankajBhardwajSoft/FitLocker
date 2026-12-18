"use client";

import Link from "next/link";
import { useActionState } from "react";
import { buildGym, type GymState } from "./actions";
import { formatRs, formatWeight } from "@/lib/format";

const field = "mt-1 w-full border-b-2 border-graphite/20 bg-transparent py-2 outline-none focus:border-signal";

export default function GymBuilderForm() {
  const [state, action, pending] = useActionState<GymState, FormData>(buildGym, {});
  const i = state.input;
  return (
    <div className="grid gap-10 lg:grid-cols-12">
      <form action={action} className="space-y-6 lg:col-span-4">
        <label className="block text-sm font-medium">
          Budget (Rs)
          <input name="budget" type="number" required min={1000} max={500000} step={100} defaultValue={i?.budget ?? 15000} className={field} />
        </label>
        <label className="block text-sm font-medium">
          Space
          <select name="space" required defaultValue={i?.space ?? "small"} className={field}>
            <option value="small">Small (corner, about 2 x 2 m)</option>
            <option value="medium">Medium (spare room)</option>
            <option value="large">Large (garage or gym room)</option>
          </select>
        </label>
        <label className="block text-sm font-medium">
          Goal
          <select name="goal" required defaultValue={i?.goal ?? "strength"} className={field}>
            <option value="strength">Strength</option>
            <option value="cardio">Cardio</option>
            <option value="yoga">Yoga</option>
          </select>
        </label>
        <button disabled={pending} className="w-full bg-signal py-4 text-sm font-semibold uppercase tracking-widest text-white hover:brightness-95 disabled:opacity-50">
          {pending ? "Building your gym…" : "Build my gym"}
        </button>
        {state.error && <p role="alert" className="border-l-4 border-signal bg-signal/10 p-3 text-sm">{state.error}</p>}
      </form>

      <div aria-live="polite" className="lg:col-span-8">
        {state.items && (
          <div>
            {state.note && <p className="text-graphite/80">{state.note}</p>}
            <ul className="mt-6 divide-y divide-graphite/10 border-y border-graphite/10">
              {state.items.map((x) => (
                <li key={x.variant_id} className="flex justify-between gap-4 py-4 text-sm">
                  <div>
                    <Link href={`/shop/${x.slug}`} className="font-semibold underline-offset-2 hover:underline">{x.product}</Link>
                    <span className="text-graphite/60"> · {x.option}{x.option !== formatWeight(x.weight_kg) ? `, ${formatWeight(x.weight_kg)}` : ""} · {x.material}</span>
                    {x.quantity > 1 && <span> × {x.quantity}</span>}
                    {x.reason && <p className="mt-1 text-graphite/60">{x.reason}</p>}
                  </div>
                  <span className="whitespace-nowrap font-semibold">{formatRs(x.price * x.quantity)}</span>
                </li>
              ))}
            </ul>
            <dl className="ml-auto mt-4 max-w-xs space-y-1 text-sm">
              <div className="flex justify-between"><dt>Items</dt><dd>{formatRs(state.subtotal ?? 0)}</dd></div>
              <div className="flex justify-between"><dt>Delivery</dt><dd>{state.delivery ? formatRs(state.delivery) : "Free"}</dd></div>
              <div className="flex justify-between border-t border-graphite/10 pt-1 text-base font-bold"><dt>Total</dt><dd>{formatRs(state.total ?? 0)}</dd></div>
            </dl>
            <p className="mt-4 text-xs text-graphite/50">
              AI-suggested from the FitLocker catalogue. Prices, stock and the total are checked by our server{state.dropped ? `; ${state.dropped} suggestion${state.dropped === 1 ? " was" : "s were"} removed to fit stock or budget` : ""}.
            </p>
          </div>
        )}
      </div>
    </div>
  );
}
