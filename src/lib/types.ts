export type Variant = { id: number; label: string; weight_kg: number; price: number; stock: number };
export type Category = { name: string; slug: string };
export type Product = {
  id: number;
  name: string;
  slug: string;
  description: string;
  material: string;
  image_url: string | null;
  image_credit: string | null;
  video_url: string | null;
  categories: Category;
  product_variants: Variant[];
};
