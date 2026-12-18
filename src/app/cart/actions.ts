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

export type BuyAgainState = { error?: string; added?: number; skipped?: string[]; at?: number };

type PastItem = {
  variant_id: number | null;
  product_name: string;
  variant_label: string;
  quantity: number;
  variant: { stock: number; products: { is_active: boolean } | null } | null;
};

/** Add every item of one of the user's own past orders back to the cart.
 *  Quantities and stock come from the database; items that are gone or out of stock are skipped. */
export async function buyAgain(_prev: BuyAgainState, form: FormData): Promise<BuyAgainState> {
  const orderId = toInt(form.get("order_id"));
  if (!(orderId > 0)) return { error: "Order not found." };

  const { supabase, user } = await getUser();
  if (!user) redirect(`/login?next=${encodeURIComponent(`/orders/${orderId}`)}`);

  // The user_id filter (plus RLS) means you can only re-buy your own orders.
  const { data: order } = await supabase
    .from("orders")
    .select("id, order_items(variant_id, product_name, variant_label, quantity, variant:product_variants(stock, products(is_active)))")
    .eq("id", orderId)
    .eq("user_id", user.id)
    .maybeSingle();
  if (!order) return { error: "Order not found." };
  const items = order.order_items as unknown as PastItem[];

  const { data: cart } = await supabase.from("cart_items").select("id, variant_id, quantity").eq("user_id", user.id);
  const inCart = new Map((cart ?? []).map((c) => [c.variant_id as number, c as { id: number; quantity: number }]));

  let added = 0;
  const skipped: string[] = [];
  for (const i of items) {
    const name = `${i.product_name} (${i.variant_label})`;
    if (!i.variant_id || !i.variant || !i.variant.products?.is_active) {
      skipped.push(`${name}: no longer sold`);
      continue;
    }
    const existing = inCart.get(i.variant_id);
    const have = existing?.quantity ?? 0;
    const room = Math.min(i.variant.stock, MAX_QTY) - have;
    if (room <= 0) {
      skipped.push(i.variant.stock === 0 ? `${name}: out of stock` : `${name}: your cart already has all we can sell`);
      continue;
    }
    const qty = Math.min(i.quantity, room);
    const { error } = existing
      ? await supabase.from("cart_items").update({ quantity: have + qty }).eq("id", existing.id)
      : await supabase.from("cart_items").insert({ user_id: user.id, variant_id: i.variant_id, quantity: qty });
    if (error) {
      skipped.push(`${name}: could not be added`);
      continue;
    }
    added += qty;
    if (qty < i.quantity) skipped.push(`${name}: only ${qty} of ${i.quantity} added (stock is low)`);
  }

  revalidatePath("/", "layout");
  return { added, skipped, at: Date.now() };
}
