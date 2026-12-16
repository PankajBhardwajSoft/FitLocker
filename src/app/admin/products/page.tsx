import Link from "next/link";
import type { Metadata } from "next";
import { requireAdmin } from "@/lib/admin";
import { formatRs } from "@/lib/format";
import ProductImage from "@/components/ProductImage";

export const metadata: Metadata = { title: "Admin products — FitLocker" };

type Row = {
  id: number; name: string; slug: string; is_active: boolean; image_url: string | null;
  categories: { name: string }; product_variants: { price: number; stock: number }[];
};

export default async function AdminProducts({ searchParams }: PageProps<"/admin/products">) {
  const { supabase } = await requireAdmin("/admin/products");
  const saved = (await searchParams).saved;
  const { data } = await supabase
    .from("products")
    .select("id, name, slug, is_active, image_url, categories(name), product_variants(price, stock)")
    .order("created_at", { ascending: false });
  const products = (data ?? []) as unknown as Row[];

  return (
    <div>
      <div className="flex items-end justify-between">
        <h1 className="font-display text-6xl font-black uppercase leading-[0.9]">Products</h1>
        <Link href="/admin/products/new" className="bg-signal px-5 py-3 text-sm font-semibold uppercase tracking-widest text-white">Add product</Link>
      </div>
      {typeof saved === "string" && (
        <p role="status" className="mt-6 border-l-4 border-signal bg-signal/10 p-3 text-sm">
          Saved. <Link href={`/shop/${saved}`} className="font-semibold underline">View it in the shop</Link>
        </p>
      )}
      <table className="mt-8 w-full text-sm">
        <thead className="border-b border-graphite/15 text-left text-xs uppercase tracking-widest text-graphite/50">
          <tr><th className="py-2 font-medium">Product</th><th className="font-medium">Category</th><th className="font-medium">Price</th><th className="font-medium">Stock</th><th className="font-medium">Shop</th><th /></tr>
        </thead>
        <tbody className="divide-y divide-graphite/10">
          {products.map((p) => {
            const prices = p.product_variants.map((v) => v.price);
            const stock = p.product_variants.reduce((s, v) => s + v.stock, 0);
            const lo = Math.min(...prices), hi = Math.max(...prices);
            return (
              <tr key={p.id}>
                <td className="py-3">
                  <div className="flex items-center gap-3">
                    <div className="h-12 w-12 shrink-0 overflow-hidden bg-bone"><ProductImage src={p.image_url} alt={p.name} /></div>
                    <span className="font-semibold">{p.name}</span>
                  </div>
                </td>
                <td>{p.categories.name}</td>
                <td>{prices.length ? (lo === hi ? formatRs(lo) : `${formatRs(lo)} – ${formatRs(hi)}`) : "—"}</td>
                <td className={stock === 0 ? "font-semibold text-signal" : ""}>{stock}</td>
                <td>{p.is_active ? "Shown" : <span className="text-graphite/50">Hidden</span>}</td>
                <td className="text-right"><Link href={`/admin/products/${p.id}`} className="font-semibold underline">Edit</Link></td>
              </tr>
            );
          })}
        </tbody>
      </table>
    </div>
  );
}
