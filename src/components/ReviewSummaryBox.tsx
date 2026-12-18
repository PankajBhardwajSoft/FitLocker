import { summarizeReviews } from "@/lib/reviewSummary";

export default async function ReviewSummaryBox({ productName, reviews }: { productName: string; reviews: { rating: number; body: string }[] }) {
  const s = await summarizeReviews(productName, reviews);
  if (!s) return null;
  return (
    <div className="mt-6 border-l-4 border-signal bg-white/60 p-5">
      <p className="text-xs font-semibold uppercase tracking-[0.2em] text-graphite/60">Customers say</p>
      <p className="mt-2">{s.summary}</p>
      {s.tags.length > 0 && (
        <ul className="mt-3 flex flex-wrap gap-2">
          {s.tags.map((t) => (
            <li key={t} className="border border-graphite/15 bg-chalk px-3 py-1 text-xs font-semibold">{t}</li>
          ))}
        </ul>
      )}
      <p className="mt-3 text-xs text-graphite/50">AI-generated from customer reviews</p>
    </div>
  );
}
