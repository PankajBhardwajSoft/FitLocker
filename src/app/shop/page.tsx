import Link from "next/link";
import type { Metadata } from "next";
import { createClient } from "@/lib/supabase/server";
import { formatRs, formatWeight, HEAVY_KG } from "@/lib/format";
import type { Product } from "@/lib/types";
import ProductImage from "@/components/ProductImage";

export const metadata: Metadata = { title: "Shop — FitLocker" };

const CATEGORIES = [
  { slug: "", name: "All" },
  { slug: "weights", name: "Weights" },
  { slug: "mats", name: "Mats" },
  { slug: "machines", name: "Machines" },
  { slug: "bands", name: "Bands" },
];

const one = (v: string | string[] | undefined) => (Array.isArray(v) ? v[0] : v) ?? "";
const toInt = (v: string) => (/^\d+$/.test(v) ? parseInt(v, 10) : null);

export default async function ShopPage({ searchParams }: PageProps<"/shop">) {
  const sp = await searchParams;
  const q = one(sp.q).trim().slice(0, 60);
  const category = one(sp.category);
  const min = toInt(one(sp.min));
  const max = toInt(one(sp.max));
  const sort = one(sp.sort) || "featured";

  const supabase = await createClient();
  let query = supabase
    .from("products")
    .select(
      "id, name, slug, description, material, image_url, image_credit, video_url, categories!inner(name, slug), product_variants!inner(id, label, weight_kg, price, stock)",
    )
    .eq("is_active", true);

  // Keep only letters, digits, spaces and hyphens so the search text can't change the filter.
  const safeQ = q.replace(/[^\p{L}\p{N} -]/gu, " ").trim();
  if (safeQ) query = query.or(`name.ilike.*${safeQ}*,material.ilike.*${safeQ}*,description.ilike.*${safeQ}*`);
  if (category) query = query.eq("categories.slug", category);
  if (min !== null) query = query.gte("product_variants.price", min);
  if (max !== null) query = query.lte("product_variants.price", max);

  const { data, error } = await query.order("id");
  const products = ((data ?? []) as unknown as Product[]).map((p) => ({
    ...p,
    from: Math.min(...p.product_variants.map((v) => v.price)),
  }));
  if (sort === "price-asc") products.sort((a, b) => a.from - b.from);
  if (sort === "price-desc") products.sort((a, b) => b.from - a.from);
  if (sort === "name") products.sort((a, b) => a.name.localeCompare(b.name));

  const linkFor = (slug: string) => {
    const p = new URLSearchParams();
    if (slug) p.set("category", slug);
    if (q) p.set("q", q);
    if (min !== null) p.set("min", String(min));
    if (max !== null) p.set("max", String(max));
    if (sort !== "featured") p.set("sort", sort);
    const s = p.toString();
    return s ? `/shop?${s}` : "/shop";
  };
  const title = CATEGORIES.find((c) => c.slug === category)?.name ?? "All";

  return (
    <div className="mx-auto max-w-7xl px-5 py-12 lg:px-8">
      <header className="flex flex-wrap items-end justify-between gap-4 border-b border-graphite/10 pb-8">
        <div>
          <p className="text-xs font-semibold uppercase tracking-[0.25em] text-graphite/50">Shop</p>
          <h1 className="font-display text-6xl font-black uppercase leading-none lg:text-8xl">
            {title === "All" ? "All equipment" : title}
          </h1>
        </div>
        <p className="text-sm text-graphite/60">
          {products.length} {products.length === 1 ? "product" : "products"}
          {q && <> for “{q}”</>}
        </p>
      </header>

      <nav aria-label="Categories" className="mt-6 flex flex-wrap gap-2">
        {CATEGORIES.map((c) => (
          <Link
            key={c.slug}
            href={linkFor(c.slug)}
            aria-current={c.slug === category ? "page" : undefined}
            className={`border px-4 py-2 text-sm font-semibold uppercase tracking-wider transition ${
              c.slug === category
                ? "border-graphite bg-graphite text-chalk"
                : "border-graphite/20 hover:border-graphite"
            }`}
          >
            {c.name}
          </Link>
        ))}
      </nav>

      <form action="/shop" className="mt-6 grid gap-3 border border-graphite/10 bg-white/60 p-4 sm:grid-cols-[2fr_1fr_1fr_1fr_auto]">
        {category && <input type="hidden" name="category" value={category} />}
        <label className="text-xs font-semibold uppercase tracking-wider text-graphite/60">
          Search
          <input name="q" defaultValue={q} placeholder="e.g. kettlebell, rubber" className="mt-1 block w-full border-b border-graphite/25 bg-transparent py-1.5 text-sm font-normal normal-case tracking-normal text-graphite outline-none focus:border-signal" />
        </label>
        <label className="text-xs font-semibold uppercase tracking-wider text-graphite/60">
          Min Rs
          <input name="min" type="number" min={0} step={1} defaultValue={min ?? ""} className="mt-1 block w-full border-b border-graphite/25 bg-transparent py-1.5 text-sm font-normal text-graphite outline-none focus:border-signal" />
        </label>
        <label className="text-xs font-semibold uppercase tracking-wider text-graphite/60">
          Max Rs
          <input name="max" type="number" min={0} step={1} defaultValue={max ?? ""} className="mt-1 block w-full border-b border-graphite/25 bg-transparent py-1.5 text-sm font-normal text-graphite outline-none focus:border-signal" />
        </label>
        <label className="text-xs font-semibold uppercase tracking-wider text-graphite/60">
          Sort
          <select name="sort" defaultValue={sort} className="mt-1 block w-full border-b border-graphite/25 bg-transparent py-1.5 text-sm font-normal normal-case tracking-normal text-graphite outline-none">
            <option value="featured">Featured</option>
            <option value="price-asc">Price: low to high</option>
            <option value="price-desc">Price: high to low</option>
            <option value="name">Name</option>
          </select>
        </label>
        <div className="flex items-end gap-2">
          <button className="bg-graphite px-5 py-2.5 text-sm font-semibold uppercase tracking-wider text-chalk hover:bg-signal hover:text-graphite">Apply</button>
          <Link href={category ? `/shop?category=${category}` : "/shop"} className="px-2 py-2.5 text-sm text-graphite/60 underline-offset-4 hover:underline">Clear</Link>
        </div>
      </form>

      {error && (
        <p role="alert" className="mt-10 border-l-4 border-signal bg-white p-4 text-sm">
          We couldn’t load products right now. Please refresh in a moment.
        </p>
      )}

      {!error && products.length === 0 && (
        <div className="mt-16 text-center">
          <p className="font-display text-4xl font-black uppercase">No matches</p>
          <p className="mt-2 text-graphite/60">Try a different search, category or price range.</p>
        </div>
      )}

      <ul className="mt-10 grid gap-x-5 gap-y-10 sm:grid-cols-2 lg:grid-cols-4">
        {products.map((p) => {
          const weights = p.product_variants.map((v) => Number(v.weight_kg));
          const heavy = Math.max(...weights) > HEAVY_KG;
          const inStock = p.product_variants.some((v) => v.stock > 0);
          return (
            <li key={p.id}>
              <Link href={`/shop/${p.slug}`} className="group block">
                <div className="relative aspect-[4/5] overflow-hidden bg-bone">
                  <ProductImage src={p.image_url} alt={p.name} className="transition duration-500 group-hover:scale-[1.04]" />
                  <span className="absolute left-3 top-3 bg-chalk/90 px-2 py-1 text-[10px] font-bold uppercase tracking-widest">
                    {p.categories.name}
                  </span>
                  {heavy && (
                    <span className="absolute right-3 top-3 bg-signal px-2 py-1 text-[10px] font-bold uppercase tracking-widest text-graphite">
                      Heavy item
                    </span>
                  )}
                  {!inStock && (
                    <span className="absolute inset-x-0 bottom-0 bg-graphite/90 py-2 text-center text-xs font-bold uppercase tracking-widest text-chalk">
                      Out of stock
                    </span>
                  )}
                </div>
                <div className="mt-3 flex items-start justify-between gap-3">
                  <h2 className="font-semibold leading-snug group-hover:underline group-hover:underline-offset-4">{p.name}</h2>
                  <p className="shrink-0 font-semibold">
                    {p.product_variants.length > 1 && <span className="text-xs font-normal text-graphite/50">from </span>}
                    {formatRs(p.from)}
                  </p>
                </div>
                <p className="mt-1 text-sm text-graphite/60">
                  {weights.length > 1
                    ? `${formatWeight(Math.min(...weights))} – ${formatWeight(Math.max(...weights))}`
                    : formatWeight(weights[0])}{" "}
                  · {p.material}
                </p>
              </Link>
            </li>
          );
        })}
      </ul>
    </div>
  );
}
