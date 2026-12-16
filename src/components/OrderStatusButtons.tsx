"use client";

import { useActionState } from "react";
import { setOrderStatus, type StatusState } from "@/app/admin/orders/actions";

type Move = { to: string; label: string };

export default function OrderStatusButtons({ orderId, moves }: { orderId: number; moves: Move[] }) {
  const [state, action, pending] = useActionState<StatusState, FormData>(setOrderStatus, {});
  return (
    <form action={action} className="flex flex-wrap items-center gap-3">
      <input type="hidden" name="order_id" value={orderId} />
      {moves.map((m) => (
        <button
          key={m.to}
          name="status"
          value={m.to}
          disabled={pending}
          className={`px-5 py-3 text-sm font-semibold uppercase tracking-widest disabled:opacity-50 ${
            m.to === "rejected" ? "border-2 border-graphite/30 text-graphite hover:border-graphite" : "bg-signal text-white hover:brightness-95"
          }`}
        >
          {m.label}
        </button>
      ))}
      {state.error && <p role="alert" className="w-full text-sm text-signal">{state.error}</p>}
    </form>
  );
}
