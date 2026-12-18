"use client";

import { useActionState, useState } from "react";
import { saveReview, type ReviewState } from "@/app/reviews/actions";

export default function ReviewForm({ productId, back, initial }: { productId: number; back: string; initial?: { rating: number; body: string } }) {
  const [state, action, pending] = useActionState<ReviewState, FormData>(saveReview, {});
  const [rating, setRating] = useState(initial?.rating ?? 0);
  return (
    <form action={action} className="space-y-4 border border-graphite/10 bg-white/50 p-5">
      <p className="font-semibold">{initial ? "Edit your review" : "Write a review"}</p>
      <input type="hidden" name="product_id" value={productId} />
      <input type="hidden" name="back" value={back} />
      <input type="hidden" name="rating" value={rating || ""} />
      <div role="radiogroup" aria-label="Rating" className="flex gap-1">
        {[1, 2, 3, 4, 5].map((n) => (
          <button
            key={n}
            type="button"
            role="radio"
            aria-checked={rating === n}
            aria-label={`${n} star${n === 1 ? "" : "s"}`}
            onClick={() => setRating(n)}
            className={`text-3xl leading-none ${n <= rating ? "text-signal" : "text-graphite/25"} hover:text-signal`}
          >
            ★
          </button>
        ))}
      </div>
      <label className="block text-sm font-medium">
        Your review <span className="font-normal text-graphite/50">(optional, up to 1,000 characters)</span>
        <textarea name="body" rows={3} maxLength={1000} defaultValue={initial?.body} className="mt-1 w-full border border-graphite/15 bg-white p-2" />
      </label>
      {state.error && <p role="alert" className="text-sm text-signal">{state.error}</p>}
      {state.saved && !state.error && <p role="status" className="text-sm">Thanks, your review is saved.</p>}
      <button disabled={pending || !rating} className="bg-graphite px-6 py-3 text-sm font-semibold uppercase tracking-widest text-chalk disabled:opacity-50">
        {pending ? "Saving…" : initial ? "Update review" : "Post review"}
      </button>
    </form>
  );
}
