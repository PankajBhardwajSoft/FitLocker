import { notFound } from "next/navigation";
import type { Metadata } from "next";
import { requireAdmin } from "@/lib/admin";
import ProductForm, { type ProductFormData } from "@/components/ProductForm";

export const metadata: Metadata = { title: "Edit product — FitLocker" };

export default async function EditProduct({ params }: PageProps<"/admin/products/[id]">) {
  const id = Number((await params).id);
  if (!Number.isInteger(id) || id < 1) notFound();
  const { supabase } = await requireAdmin(`/admin/products/${id}`);
  const [{ data: product }, { data: categories }] = await Promise.all([
    supabase
      .from("products")
      .select("id, name, category_id, material, description, is_active, image_url, video_url, product_variants(id, label, weight_kg, price, stock)")
      .eq("id", id)
      .order("price", { referencedTable: "product_variants" })
      .maybeSingle(),
    supabase.from("categories").select("id, name").order("id"),
  ]);
  if (!product) notFound();

  return (
    <div>
      <h1 className="mb-8 font-display text-6xl font-black uppercase leading-[0.9]">Edit {product.name}</h1>
      <ProductForm
        categories={categories ?? []}
        initial={{ ...(product as unknown as Omit<ProductFormData, "variants">), variants: product.product_variants as ProductFormData["variants"] }}
      />
    </div>
  );
}
