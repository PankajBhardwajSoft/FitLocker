"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { getUser, safeNext } from "@/lib/auth";

export type ReviewState = { error?: string; saved?: number };

export async function saveReview(_prev: ReviewState, form: FormData): Promise<ReviewState> {
  const productId = Number(form.get("product_id"));
  const rating = Number(form.get("rating"));
  const body = String(form.get("body") ?? "").trim();
  const back = safeNext(form.get("back"));
  if (!(Number.isInteger(productId) && productId > 0)) return { error: "Unknown product." };
  if (!(Number.isInteger(rating) && rating >= 1 && rating <= 5)) return { error: "Pick a rating from 1 to 5 stars." };
  if (body.length > 1000) return { error: "Reviews can be up to 1,000 characters." };

  const { supabase, user } = await getUser();
  if (!user) redirect(`/login?next=${encodeURIComponent(back)}`);

  // Row-level security also enforces this; the check here just gives a clear message.
  const { data: bought } = await supabase.rpc("has_bought", { p_product: productId });
  if (!bought) return { error: "Only shoppers who bought this product can review it." };

  const { error } = await supabase
    .from("reviews")
    .upsert({ product_id: productId, user_id: user.id, rating, body }, { onConflict: "product_id,user_id" });
  if (error) return { error: "Could not save your review. Please try again." };

  revalidatePath(back);
  return { saved: Date.now() };
}
