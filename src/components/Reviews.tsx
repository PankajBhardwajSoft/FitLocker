import Link from "next/link";
import { Suspense } from "react";
import { getUser } from "@/lib/auth";
import ReviewForm from "@/components/ReviewForm";
import ReviewSummaryBox from "@/components/ReviewSummaryBox";
import { SUMMARY_MIN_REVIEWS } from "@/lib/reviewSummary";

type Row = { id: number; rating: number; body: string; created_at: string; author: string; mine: boolean };

const date = new Intl.DateTimeFormat("en-IN", { dateStyle: "medium", timeZone: "Asia/Kolkata" });

function Stars({ value }: { value: number }) {
  return (
    <span aria-hidden className="tracking-tight text-signal">
      {"★".repeat(Math.round(value))}
      <span className="text-graphite/20">{"★".repeat(5 - Math.round(value))}</span>
    </span>
  );
}

export default async function Reviews({ productId, productName, back }: { productId: number; productName: string; back: string }) {
  const { supabase, user } = await getUser();
  const [{ data: list }, { data: all }, bought] = await Promise.all([
    supabase.rpc("product_reviews", { p_product: productId }),
    supabase.from("reviews").select("rating, body").eq("product_id", productId).order("id"),
    user ? supabase.rpc("has_bought", { p_product: productId }).then((r) => r.data === true) : Promise.resolve(false),
  ]);
  const reviews = (list ?? []) as Row[];
  const ratings = (all ?? []).map((r) => r.rating as number);
  const count = ratings.length;
  const avg = count ? ratings.reduce((s, r) => s + r, 0) / count : 0;
  const mine = reviews.find((r) => r.mine);

  return (
    <section className="mt-14" aria-labelledby="reviews-heading">
      <h2 id="reviews-heading" className="font-display text-3xl font-black uppercase">Reviews</h2>
      <p className="mt-2 text-sm">
        {count ? (
          <>
            <Stars value={avg} /> <span className="font-semibold">{avg.toFixed(1)} out of 5</span>
            <span className="text-graphite/60"> · {count} review{count === 1 ? "" : "s"}</span>
          </>
        ) : (
          <span className="text-graphite/60">No reviews yet.</span>
        )}
      </p>

      {count >= SUMMARY_MIN_REVIEWS && (
        <Suspense fallback={<p className="mt-6 text-sm text-graphite/50">Summarising reviews…</p>}>
          <ReviewSummaryBox productName={productName} reviews={(all ?? []).map((r) => ({ rating: r.rating as number, body: (r.body as string) ?? "" }))} />
        </Suspense>
      )}

      <div className="mt-6 grid gap-10 lg:grid-cols-12">
        <ul className="space-y-5 lg:col-span-7">
          {reviews.map((r) => (
            <li key={r.id} className="border-b border-graphite/10 pb-5">
              <p className="text-sm">
                <Stars value={r.rating} /> <span className="sr-only">{r.rating} out of 5</span>
                <span className="ml-2 font-semibold">{r.author}</span>
                {r.mine && <span className="text-graphite/50"> (you)</span>}
                <span className="text-graphite/50"> · {date.format(new Date(r.created_at))}</span>
              </p>
              {r.body && <p className="mt-2 whitespace-pre-line text-graphite/80">{r.body}</p>}
            </li>
          ))}
        </ul>
        <div className="lg:col-span-5">
          {!user ? (
            <p className="text-sm text-graphite/60">
              <Link href={`/login?next=${encodeURIComponent(back)}`} className="font-semibold underline">Log in</Link> to review a product you bought.
            </p>
          ) : bought ? (
            <ReviewForm productId={productId} back={back} initial={mine ? { rating: mine.rating, body: mine.body } : undefined} />
          ) : (
            <p className="text-sm text-graphite/60">Only shoppers who bought this product can review it.</p>
          )}
        </div>
      </div>
    </section>
  );
}
