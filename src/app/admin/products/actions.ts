"use server";

import { redirect } from "next/navigation";
import { revalidatePath } from "next/cache";
import { adminOrNull } from "@/lib/admin";
import { youtubeId } from "@/lib/video";

export type ProductFormState = { error?: string };

type VariantIn = { id?: number; label: string; weight_kg: number; price: number; stock: number };

const IMAGE_TYPES: Record<string, string> = { "image/jpeg": "jpg", "image/png": "png", "image/webp": "webp" };
const MAX_IMAGE = 3 * 1024 * 1024;
const BUCKET = "product-images";

function slugify(s: string) {
  return s.toLowerCase().normalize("NFKD").replace(/[^a-z0-9]+/g, "-").replace(/^-+|-+$/g, "").slice(0, 60) || "product";
}

function parseVariants(raw: string): VariantIn[] | string {
  let rows: unknown;
  try {
    rows = JSON.parse(raw);
  } catch {
    return "Weights could not be read. Please try again.";
  }
  if (!Array.isArray(rows) || rows.length === 0) return "Add at least one weight with a price and stock.";
  if (rows.length > 12) return "Up to 12 weights per product.";
  const out: VariantIn[] = [];
  const labels = new Set<string>();
  for (const r of rows as Record<string, unknown>[]) {
    const label = String(r.label ?? "").trim();
    const weight = Number(r.weight_kg);
    const price = Number(r.price);
    const stock = Number(r.stock);
    const id = r.id == null || r.id === "" ? undefined : Number(r.id);
    if (!label || label.length > 20) return "Each weight needs a label of up to 20 characters, like \"5 kg\".";
    if (labels.has(label.toLowerCase())) return `The label "${label}" is used twice.`;
    labels.add(label.toLowerCase());
    if (!(weight > 0 && weight <= 500)) return `Weight for "${label}" must be between 0 and 500 kg.`;
    if (!Number.isInteger(price) || price < 1 || price > 10_000_000) return `Price for "${label}" must be a whole number of rupees.`;
    if (!Number.isInteger(stock) || stock < 0 || stock > 100_000) return `Stock for "${label}" must be a whole number, 0 or more.`;
    if (id !== undefined && !(Number.isInteger(id) && id > 0)) return "Weights could not be read. Please try again.";
    out.push({ id, label, weight_kg: Math.round(weight * 100) / 100, price, stock });
  }
  return out;
}

export async function saveProduct(_prev: ProductFormState, form: FormData): Promise<ProductFormState> {
  const admin = await adminOrNull();
  if (!admin) return { error: "Only admins can change products." };
  const { supabase } = admin;

  const idRaw = String(form.get("id") ?? "");
  const id = idRaw ? Number(idRaw) : null;
  if (id !== null && !(Number.isInteger(id) && id > 0)) return { error: "Unknown product." };

  const name = String(form.get("name") ?? "").trim();
  const material = String(form.get("material") ?? "").trim();
  const description = String(form.get("description") ?? "").trim();
  const categoryId = Number(form.get("category_id"));
  const isActive = form.get("is_active") === "on";
  const link = String(form.get("image_link") ?? "").trim();
  const file = form.get("image_file");
  const videoRaw = String(form.get("video_url") ?? "").trim();

  if (name.length < 2 || name.length > 80) return { error: "Name must be 2 to 80 characters." };
  if (!material || material.length > 80) return { error: "Material is required (up to 80 characters)." };
  if (description.length > 1000) return { error: "Description can be up to 1,000 characters." };
  if (link && !/^https:\/\/\S+$/i.test(link) && !/^\/products\/[a-z0-9-]+\.(webp|png|jpe?g)$/.test(link)) {
    return { error: "The image link must start with https://" };
  }
  const videoId = videoRaw ? youtubeId(videoRaw) : null;
  if (videoRaw && !videoId) return { error: "The video link must be a YouTube video link (youtube.com/watch?v=… or youtu.be/…)." };
  const variants = parseVariants(String(form.get("variants") ?? ""));
  if (typeof variants === "string") return { error: variants };

  const { data: cat } = await supabase.from("categories").select("id").eq("id", categoryId).maybeSingle();
  if (!cat) return { error: "Pick a category." };

  // Existing product (for edit) and its slug.
  let slug: string;
  let existingVariantIds: number[] = [];
  if (id) {
    const { data: p } = await supabase.from("products").select("slug, product_variants(id)").eq("id", id).maybeSingle();
    if (!p) return { error: "This product no longer exists." };
    slug = p.slug;
    existingVariantIds = (p.product_variants as { id: number }[]).map((v) => v.id);
    if (variants.some((v) => v.id && !existingVariantIds.includes(v.id))) return { error: "Weights could not be read. Please reload the page." };
  } else {
    const base = slugify(name);
    const { data: taken } = await supabase.from("products").select("slug").like("slug", `${base}%`);
    const used = new Set((taken ?? []).map((t) => t.slug));
    slug = base;
    for (let n = 2; used.has(slug); n++) slug = `${base}-${n}`;
  }

  // Photo: an uploaded file wins over a pasted link.
  let imageUrl: string | null = link || null;
  if (file instanceof File && file.size > 0) {
    const ext = IMAGE_TYPES[file.type];
    if (!ext) return { error: "Upload a JPG, PNG or WebP image." };
    if (file.size > MAX_IMAGE) return { error: "The photo must be 3 MB or smaller." };
    const path = `${slug}-${crypto.randomUUID().slice(0, 8)}.${ext}`;
    const { error: upErr } = await supabase.storage.from(BUCKET).upload(path, file, { contentType: file.type, upsert: false });
    if (upErr) return { error: "The photo could not be uploaded. Please try again." };
    imageUrl = supabase.storage.from(BUCKET).getPublicUrl(path).data.publicUrl;
  }

  const fields = { name, material, description, category_id: categoryId, is_active: isActive, image_url: imageUrl, video_url: videoId ? `https://www.youtube.com/watch?v=${videoId}` : null };
  let productId = id;
  if (id) {
    const { error } = await supabase.from("products").update(fields).eq("id", id);
    if (error) return { error: "Could not save the product." };
  } else {
    const { data, error } = await supabase.from("products").insert({ ...fields, slug }).select("id").single();
    if (error || !data) return { error: "Could not save the product." };
    productId = data.id;
  }

  // Weights: delete removed rows, update kept rows, insert new rows.
  const keep = variants.filter((v) => v.id).map((v) => v.id as number);
  const removed = existingVariantIds.filter((v) => !keep.includes(v));
  if (removed.length) {
    const { error } = await supabase.from("product_variants").delete().in("id", removed);
    if (error) return { error: "Could not remove a weight." };
  }
  for (const v of variants.filter((x) => x.id)) {
    const { error } = await supabase
      .from("product_variants")
      .update({ label: v.label, weight_kg: v.weight_kg, price: v.price, stock: v.stock })
      .eq("id", v.id as number)
      .eq("product_id", productId as number);
    if (error) return { error: `Could not save the weight "${v.label}".` };
  }
  const fresh = variants.filter((x) => !x.id).map((v) => ({ product_id: productId, label: v.label, weight_kg: v.weight_kg, price: v.price, stock: v.stock }));
  if (fresh.length) {
    const { error } = await supabase.from("product_variants").insert(fresh);
    if (error) return { error: "Could not add the new weights. Check that labels are unique." };
  }

  revalidatePath("/", "layout");
  redirect(`/admin/products?saved=${encodeURIComponent(slug)}`);
}
