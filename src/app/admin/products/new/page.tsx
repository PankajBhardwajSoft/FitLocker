import type { Metadata } from "next";
import { requireAdmin } from "@/lib/admin";
import ProductForm from "@/components/ProductForm";

export const metadata: Metadata = { title: "Add product — FitLocker" };

export default async function NewProduct() {
  const { supabase } = await requireAdmin("/admin/products/new");
  const { data: categories } = await supabase.from("categories").select("id, name").order("id");
  return (
    <div>
      <h1 className="mb-8 font-display text-6xl font-black uppercase leading-[0.9]">Add product</h1>
      <ProductForm
        categories={categories ?? []}
        initial={{ name: "", category_id: "", material: "", description: "", is_active: true, image_url: null, video_url: null, variants: [] }}
      />
    </div>
  );
}
