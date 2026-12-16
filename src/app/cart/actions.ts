"use server";

import { redirect } from "next/navigation";
import { revalidatePath } from "next/cache";
import { getUser, safeNext } from "@/lib/auth";

export type CartState = { error?: string; added?: number };

const MAX_QTY = 20;

function toInt(v: FormDataEntryValue | null) {
  const n = Number(v);
  return Number.isInteger(n) ? n : NaN;
}

export async function addToCart(_prev: CartState, form: FormData): Promise<CartState> {
  const variantId = toInt(form.get("variant_id"));
  const qty = toInt(form.get("quantity") ?? "1");
  const back = safeNext(form.get("back"));
  if (!(variantId > 0) || !(qty >= 1 && qty <= MAX_QTY)) return { error: "Pick a weight and quantity." };

  const { supabase, user } = await getUser();
  if (!user) redirect(`/login?next=${encodeURIComponent(back)}`);

  // Stock and price come from the database, never from the form.
  const { data: v } = await supabase
    .from("product_variants")
    .select("id, stock, products!inner(is_active)")
    .eq("id", variantId)
    .maybeSingle();
  const variant = v as unknown as { id: number; stock: number; products: { is_active: boolean } } | null;
  if (!variant || !variant.products.is_active) return { error: "This item is no longer available." };

  const { data: existing } = await supabase
    .from("cart_items")
    .select("id, quantity")
    .eq("user_id", user.id)
    .eq("variant_id", variantId)
    .maybeSingle();
  const newQty = (existing?.quantity ?? 0) + qty;
  if (newQty > variant.stock) {
    return { error: variant.stock === 0 ? "Out of stock." : `Only ${variant.stock} in stock${existing ? `, and you already have ${existing.quantity} in your cart` : ""}.` };
  }
  if (newQty > MAX_QTY) return { error: `You can buy up to ${MAX_QTY} of one item.` };

  const { error } = existing
    ? await supabase.from("cart_items").update({ quantity: newQty }).eq("id", existing.id)
    : await supabase.from("cart_items").insert({ user_id: user.id, variant_id: variantId, quantity: qty });
  if (error) return { error: "Could not add to cart. Please try again." };

  revalidatePath("/", "layout");
  return { added: Date.now() };
}

export async function updateQuantity(form: FormData) {
  const id = toInt(form.get("id"));
  const qty = toInt(form.get("quantity"));
  const { supabase, user } = await getUser();
  if (!user || !(id > 0) || !(qty >= 0 && qty <= MAX_QTY)) return;

  if (qty === 0) {
    await supabase.from("cart_items").delete().eq("id", id);
  } else {
    // Cap at current stock so the cart never asks for more than exists.
    const { data } = await supabase
      .from("cart_items")
      .select("variant:product_variants(stock)")
      .eq("id", id)
      .maybeSingle();
    const stock = (data as unknown as { variant: { stock: number } } | null)?.variant.stock ?? 0;
    const capped = Math.min(qty, stock);
    if (capped === 0) await supabase.from("cart_items").delete().eq("id", id);
    else await supabase.from("cart_items").update({ quantity: capped }).eq("id", id);
  }
  revalidatePath("/", "layout");
}

export async function removeItem(form: FormData) {
  const id = toInt(form.get("id"));
  const { supabase, user } = await getUser();
  if (!user || !(id > 0)) return;
  await supabase.from("cart_items").delete().eq("id", id);
  revalidatePath("/", "layout");
}
