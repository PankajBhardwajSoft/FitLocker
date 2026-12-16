"use server";

import { redirect } from "next/navigation";
import { revalidatePath } from "next/cache";
import { getUser } from "@/lib/auth";

export type CheckoutState = {
  error?: string;
  values?: { ship_name: string; ship_address: string; city: string; pincode: string };
};

export async function placeOrder(_prev: CheckoutState, form: FormData): Promise<CheckoutState> {
  const values = {
    ship_name: String(form.get("ship_name") ?? "").trim().slice(0, 80),
    ship_address: String(form.get("ship_address") ?? "").trim().slice(0, 300),
    city: String(form.get("city") ?? "").trim().slice(0, 60),
    pincode: String(form.get("pincode") ?? "").trim(),
  };
  if (!values.ship_name || !values.ship_address || !values.city) return { error: "Fill in your name, address and city.", values };
  if (!/^[1-9][0-9]{5}$/.test(values.pincode)) return { error: "Enter a valid 6-digit PIN code.", values };

  const { supabase, user } = await getUser();
  if (!user) redirect("/login?next=/checkout");

  // Fake payment: no card details are collected. place_order() re-checks stock,
  // works out the total and Rs 199 delivery itself, and lowers stock in one transaction.
  const { data: orderId, error } = await supabase.rpc("place_order", {
    p_ship_name: values.ship_name,
    p_ship_address: values.ship_address,
    p_city: values.city,
    p_pincode: values.pincode,
  });
  if (error) {
    const known = /cart is empty|not enough stock/i.test(error.message);
    return { error: known ? error.message : "Payment could not be completed. Please try again.", values };
  }

  revalidatePath("/", "layout");
  redirect(`/orders/${orderId}?placed=1`);
}
