import { createClient } from "@/lib/supabase/server";
import { HEAVY_KG } from "@/lib/format";
import { STORY_SLUGS } from "@/lib/story";
import { type PriceMap } from "@/components/ScrollStory";
import Walkthrough from "@/components/Walkthrough";

// Live "from" prices for the products in the story. Rendered inside <Suspense>; the
// fallback is the same story without prices, so the gate never waits on the database.
export default async function StoryWithPrices() {
  const supabase = await createClient();
  const { data } = await supabase
    .from("products")
    .select("slug, product_variants(price, weight_kg)")
    .in("slug", STORY_SLUGS)
    .eq("is_active", true);
  const prices: PriceMap = {};
  for (const p of (data ?? []) as { slug: string; product_variants: { price: number; weight_kg: number }[] }[]) {
    if (!p.product_variants.length) continue;
    prices[p.slug] = {
      from: Math.min(...p.product_variants.map((v) => v.price)),
      heavy: p.product_variants.some((v) => Number(v.weight_kg) > HEAVY_KG),
    };
  }
  return <Walkthrough prices={prices} />;
}
