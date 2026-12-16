import Link from "next/link";
import { createClient } from "@/lib/supabase/server";
import { formatRs, HEAVY_KG } from "@/lib/format";
import TiltCard from "@/components/TiltCard";

// Hand-picked spread across all four categories.
const PICKS = [
  "hex-rubber-dumbbell", "cast-iron-kettlebell", "adjustable-weight-bench", "power-rack",
  "yoga-mat-6mm", "rowing-machine", "resistance-loop-band-set", "bumper-plate",
];

type Row = {
  name: string; slug: string; material: string; image_url: string | null;
  categories: { name: string }; product_variants: { price: number; stock: number; weight_kg: number }[];
};

export default async function BestSellers() {
  const supabase = await createClient();
  const { data } = await supabase
    .from("products")
    .select("name, slug, material, image_url, categories(name), product_variants(price, stock, weight_kg)")
    .in("slug", PICKS)
    .eq("is_active", true);
  const rows = ((data ?? []) as unknown as Row[]).sort((a, b) => PICKS.indexOf(a.slug) - PICKS.indexOf(b.slug));
  if (!rows.length) return null;

  return (
    <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
      {rows.map((p) => {
        const from = Math.min(...p.product_variants.map((v) => v.price));
        const heavy = p.product_variants.some((v) => Number(v.weight_kg) > HEAVY_KG);
        return (
          <Link key={p.slug} href={`/shop/${p.slug}`} className="group block">
            <TiltCard className="overflow-hidden bg-[#f4f1ea] shadow-[0_1px_0_rgba(29,31,32,0.08)] transition-shadow hover:shadow-[0_30px_60px_-30px_rgba(29,31,32,0.45)]">
              <div className="relative aspect-square">
                {p.image_url && (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img
                    src={p.image_url}
                    alt={p.name}
                    loading="lazy"
                    className="h-full w-full object-cover transition-transform duration-500 [transform:translateZ(0)] group-hover:scale-[1.06] group-hover:[transform:translateZ(40px)]"
                  />
                )}
                <span className="absolute left-3 top-3 bg-chalk/90 px-2 py-1 text-[10px] font-bold uppercase tracking-widest">{p.categories.name}</span>
                {heavy && <span className="absolute right-3 top-3 bg-signal px-2 py-1 text-[10px] font-bold uppercase tracking-widest text-white">Heavy</span>}
              </div>
            </TiltCard>
            <div className="mt-3 flex items-baseline justify-between gap-3">
              <p className="font-semibold group-hover:underline">{p.name}</p>
              <p className="shrink-0 text-sm"><span className="text-graphite/50">from </span><span className="font-semibold">{formatRs(from)}</span></p>
            </div>
            <p className="text-sm text-graphite/55">{p.material}</p>
          </Link>
        );
      })}
    </div>
  );
}

export function BestSellersSkeleton() {
  return (
    <div className="grid grid-cols-2 gap-4 lg:grid-cols-4" aria-hidden>
      {Array.from({ length: 8 }, (_, i) => (
        <div key={i}>
          <div className="aspect-square animate-pulse bg-bone" />
          <div className="mt-3 h-4 w-2/3 animate-pulse bg-bone" />
        </div>
      ))}
    </div>
  );
}
