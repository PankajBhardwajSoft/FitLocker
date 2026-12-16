import type { SupabaseClient } from "@supabase/supabase-js";
import { HEAVY_DELIVERY, HEAVY_KG } from "@/lib/format";

export type CartLine = {
  id: number;
  quantity: number;
  variant: {
    id: number;
    label: string;
    weight_kg: number;
    price: number;
    stock: number;
    products: { name: string; slug: string; image_url: string | null; is_active: boolean };
  };
};

/**
 * The signed-in user's cart with totals worked out on the server from current
 * database prices. RLS limits the rows to this user. place_order() repeats the
 * same sums inside its transaction, so this is for display only.
 */
export async function getCart(supabase: SupabaseClient) {
  const { data, error } = await supabase
    .from("cart_items")
    .select("id, quantity, variant:product_variants(id, label, weight_kg, price, stock, products(name, slug, image_url, is_active))")
    .order("added_at");
  if (error) throw new Error("Could not load your cart");

  const lines = (data ?? []) as unknown as CartLine[];
  const subtotal = lines.reduce((s, l) => s + l.variant.price * l.quantity, 0);
  const heavy = lines.some((l) => Number(l.variant.weight_kg) > HEAVY_KG);
  const delivery = heavy ? HEAVY_DELIVERY : 0;
  const problems = lines.filter((l) => !l.variant.products.is_active || l.quantity > l.variant.stock);
  return { lines, subtotal, delivery, total: subtotal + delivery, heavy, problems };
}
