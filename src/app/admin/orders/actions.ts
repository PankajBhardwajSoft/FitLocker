"use server";

import { revalidatePath } from "next/cache";
import { adminOrNull } from "@/lib/admin";
import { NEXT_STATUS } from "@/lib/orderStatus";

export type StatusState = { error?: string };

export async function setOrderStatus(_prev: StatusState, form: FormData): Promise<StatusState> {
  const admin = await adminOrNull();
  if (!admin) return { error: "Only admins can change orders." };

  const orderId = Number(form.get("order_id"));
  const to = String(form.get("status") ?? "");
  if (!Number.isInteger(orderId) || orderId < 1) return { error: "Unknown order." };
  if (!Object.values(NEXT_STATUS).some((moves) => moves.some((m) => m.to === to))) return { error: "Unknown status." };

  // The database function checks the admin role again, allows only valid moves,
  // and puts the stock back on a rejection, all in one transaction.
  const { error } = await admin.supabase.rpc("admin_set_order_status", { p_order: orderId, p_status: to });
  if (error) return { error: /cannot be marked/.test(error.message) ? error.message : "Could not update the order. Please try again." };

  revalidatePath("/admin/orders");
  revalidatePath(`/admin/orders/${orderId}`);
  revalidatePath("/orders", "layout");
  return {};
}
