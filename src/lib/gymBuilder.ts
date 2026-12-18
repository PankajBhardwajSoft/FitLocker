import Anthropic from "@anthropic-ai/sdk";
import { cacheLife } from "next/cache";

// Server-only (imported by the gym-builder server action). ANTHROPIC_API_KEY is a Vercel env var.

export type CatalogItem = { variant_id: number; product: string; slug: string; category: string; option: string; weight_kg: number; material: string; price: number };
export type AiPick = { variant_id: number; quantity: number; reason: string };

const schema = {
  type: "object",
  properties: {
    picks: {
      type: "array",
      items: {
        type: "object",
        properties: {
          variant_id: { type: "integer" },
          quantity: { type: "integer" },
          reason: { type: "string" },
        },
        required: ["variant_id", "quantity", "reason"],
        additionalProperties: false,
      },
    },
    note: { type: "string" },
  },
  required: ["picks", "note"],
  additionalProperties: false,
} as const;

/** Ask Claude for a set of catalogue items. Cached by the exact inputs (shared across instances).
 *  The caller must re-check every pick against the database; nothing here is trusted. */
export async function suggestGym(budget: number, space: string, goal: string, catalog: CatalogItem[]): Promise<{ picks: AiPick[]; note: string } | null> {
  "use cache: remote";
  cacheLife("hours");

  if (!process.env.ANTHROPIC_API_KEY) return null;
  const client = new Anthropic();
  const lines = catalog
    .map((c) => `${c.variant_id} | ${c.product} | ${c.category} | ${c.option} | ${c.weight_kg} kg | ${c.material} | Rs ${c.price}`)
    .join("\n");
  try {
    const res = await client.messages.create({
      model: "claude-opus-5-5",
      max_tokens: 4000,
      output_config: { effort: "low", format: { type: "json_schema", schema } },
      system:
        "You plan home gyms using only the FitLocker catalogue given (one line per buyable option: variant_id | product | category | option | weight | material | price in rupees). " +
        "Pick 2 to 6 options that suit the goal and fit the space, with the total of price x quantity at or under the budget. Never pick two weights of the same product unless the goal needs it. " +
        "Use only variant_ids from the list. Each reason is one short sentence. The note is one or two sentences on how the set fits the goal and space.",
      messages: [{ role: "user", content: `Budget: Rs ${budget}\nSpace: ${space}\nGoal: ${goal}\n\nCatalogue:\n${lines}` }],
    });
    if (res.stop_reason !== "end_turn") return null;
    const text = res.content.find((b) => b.type === "text");
    if (!text || text.type !== "text") return null;
    const out = JSON.parse(text.text) as { picks?: AiPick[]; note?: string };
    return { picks: Array.isArray(out.picks) ? out.picks : [], note: String(out.note ?? "").slice(0, 400) };
  } catch (err) {
    console.error("Gym builder failed:", err instanceof Anthropic.APIError ? `${err.status} ${err.name}` : "unexpected error");
    return null;
  }
}
