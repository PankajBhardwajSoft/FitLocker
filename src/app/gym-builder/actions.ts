"use server";

import { redirect } from "next/navigation";
import { getUser } from "@/lib/auth";
import { HEAVY_DELIVERY, HEAVY_KG } from "@/lib/format";
import { suggestGym, type CatalogItem } from "@/lib/gymBuilder";

export type BuiltItem = CatalogItem & { quantity: number; reason: string };
export type GymState = {
  error?: string;
  items?: BuiltItem[];
  note?: string;
  subtotal?: number;
  delivery?: number;
  total?: number;
  dropped?: number;
  input?: { budget: number; space: string; goal: string };
};

const SPACES: Record<string, string> = {
  small: "Small: a corner of a room, about 2 m x 2 m",
  medium: "Medium: a spare room, about 3 m x 3 m",
  large: "Large: a garage or dedicated room",
};
const GOALS: Record<string, string> = { strength: "Strength", cardio: "Cardio", yoga: "Yoga and mobility" };

export async function buildGym(_prev: GymState, form: FormData): Promise<GymState> {
  const budget = Number(form.get("budget"));
  const space = String(form.get("space") ?? "");
  const goal = String(form.get("goal") ?? "");
  const input = { budget, space, goal };
  if (!(Number.isInteger(budget) && budget >= 1000 && budget <= 500000)) return { error: "Enter a budget between Rs 1,000 and Rs 5,00,000.", input };
  if (!SPACES[space] || !GOALS[goal]) return { error: "Pick a space and a goal.", input };

  // Logged-in only, so the AI call can't be spammed anonymously.
  const { supabase, user } = await getUser();
  if (!user) redirect("/login?next=/gym-builder");

  const { data } = await supabase
    .from("products")
    .select("name, slug, material, categories(name), product_variants(id, label, weight_kg, price, stock)")
    .eq("is_active", true);
  type Row = { name: string; slug: string; material: string; categories: { name: string }; product_variants: { id: number; label: string; weight_kg: number; price: number; stock: number }[] };
  const catalog: CatalogItem[] = ((data ?? []) as unknown as Row[]).flatMap((p) =>
    p.product_variants
      .filter((v) => v.stock > 0)
      .map((v) => ({ variant_id: v.id, product: p.name, slug: p.slug, category: p.categories.name, option: v.label, weight_kg: Number(v.weight_kg), material: p.material, price: v.price })),
  );
  catalog.sort((a, b) => a.variant_id - b.variant_id); // stable order = stable cache key

  const stock = new Map(((data ?? []) as unknown as Row[]).flatMap((p) => p.product_variants.map((v) => [v.id, v.stock] as const)));
  const ai = await suggestGym(budget, SPACES[space], GOALS[goal], catalog);
  if (!ai) return { error: "The gym builder isn't available right now. Please try again later.", input };

  // Never trust the AI: keep only real, in-stock options, sane quantities, no duplicates,
  // prices from the database, and drop items until the total fits the budget.
  const byId = new Map(catalog.map((c) => [c.variant_id, c]));
  const seen = new Set<number>();
  const items: BuiltItem[] = [];
  let dropped = 0;
  for (const p of ai.picks.slice(0, 8)) {
    const c = byId.get(Number(p.variant_id));
    const qty = Math.min(Math.max(1, Math.floor(Number(p.quantity) || 1)), 4, stock.get(c?.variant_id ?? -1) ?? 0);
    if (!c || seen.has(c.variant_id) || qty < 1) {
      dropped++;
      continue;
    }
    seen.add(c.variant_id);
    items.push({ ...c, quantity: qty, reason: String(p.reason ?? "").slice(0, 200) });
  }
  const sum = (xs: BuiltItem[]) => xs.reduce((s, i) => s + i.price * i.quantity, 0);
  const delivery = (xs: BuiltItem[]) => (xs.some((i) => i.weight_kg > HEAVY_KG) ? HEAVY_DELIVERY : 0);
  while (items.length && sum(items) + delivery(items) > budget) {
    // Drop the most expensive line first.
    const i = items.reduce((m, x, k) => (x.price * x.quantity > items[m].price * items[m].quantity ? k : m), 0);
    items.splice(i, 1);
    dropped++;
  }
  if (!items.length) return { error: "Couldn't fit a set into that budget. Try a higher budget.", input };

  const subtotal = sum(items);
  const del = delivery(items);
  return { items, note: ai.note, subtotal, delivery: del, total: subtotal + del, dropped, input };
}
