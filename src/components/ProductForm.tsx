"use client";

import { useActionState, useState } from "react";
import { saveProduct, type ProductFormState } from "@/app/admin/products/actions";

type Row = { key: number; id?: number; label: string; weight_kg: string; price: string; stock: string };
export type ProductFormData = {
  id?: number;
  name: string;
  category_id: number | "";
  material: string;
  description: string;
  is_active: boolean;
  image_url: string | null;
  video_url: string | null;
  variants: { id: number; label: string; weight_kg: number; price: number; stock: number }[];
};

const field = "mt-1 w-full border-b-2 border-graphite/20 bg-transparent py-2 outline-none focus:border-signal";
const cell = "w-full border border-graphite/15 bg-white px-2 py-1.5";

let nextKey = 1;

export default function ProductForm({ initial, categories }: { initial: ProductFormData; categories: { id: number; name: string }[] }) {
  const [state, action, pending] = useActionState<ProductFormState, FormData>(saveProduct, {});
  const [rows, setRows] = useState<Row[]>(() =>
    initial.variants.length
      ? initial.variants.map((v) => ({ key: nextKey++, id: v.id, label: v.label, weight_kg: String(v.weight_kg), price: String(v.price), stock: String(v.stock) }))
      : [{ key: nextKey++, label: "", weight_kg: "", price: "", stock: "" }],
  );
  const [preview, setPreview] = useState<string | null>(null);

  const update = (key: number, k: keyof Row, value: string) => setRows((rs) => rs.map((r) => (r.key === key ? { ...r, [k]: value } : r)));
  const variantsJson = JSON.stringify(rows.map(({ id, label, weight_kg, price, stock }) => ({ id, label, weight_kg, price, stock })));

  return (
    <form action={action} className="grid gap-10 lg:grid-cols-12">
      {initial.id && <input type="hidden" name="id" value={initial.id} />}
      <input type="hidden" name="variants" value={variantsJson} />

      <div className="space-y-6 lg:col-span-7">
        <label className="block text-sm font-medium">
          Name
          <input name="name" required minLength={2} maxLength={80} defaultValue={initial.name} className={field} />
        </label>
        <div className="grid grid-cols-2 gap-6">
          <label className="block text-sm font-medium">
            Category
            <select name="category_id" required defaultValue={initial.category_id} className={field}>
              <option value="" disabled>Choose…</option>
              {categories.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}
            </select>
          </label>
          <label className="block text-sm font-medium">
            Material
            <input name="material" required maxLength={80} defaultValue={initial.material} placeholder="e.g. Cast iron, rubber-coated" className={field} />
          </label>
        </div>
        <label className="block text-sm font-medium">
          Description
          <textarea name="description" rows={3} maxLength={1000} defaultValue={initial.description} className={field} />
        </label>

        <fieldset>
          <legend className="text-sm font-medium">Weights, prices and stock</legend>
          <table className="mt-2 w-full text-sm">
            <thead className="text-left text-xs uppercase tracking-widest text-graphite/50">
              <tr><th className="pb-1 font-medium">Label</th><th className="pb-1 font-medium">Weight (kg)</th><th className="pb-1 font-medium">Price (Rs)</th><th className="pb-1 font-medium">Stock</th><th /></tr>
            </thead>
            <tbody>
              {rows.map((r) => (
                <tr key={r.key}>
                  <td className="pr-2 pb-2"><input aria-label="Label" required value={r.label} placeholder="5 kg" onChange={(e) => update(r.key, "label", e.target.value)} className={cell} /></td>
                  <td className="pr-2 pb-2"><input aria-label="Weight in kg" required type="number" step="0.01" min="0.01" value={r.weight_kg} onChange={(e) => update(r.key, "weight_kg", e.target.value)} className={cell} /></td>
                  <td className="pr-2 pb-2"><input aria-label="Price in rupees" required type="number" step="1" min="1" value={r.price} onChange={(e) => update(r.key, "price", e.target.value)} className={cell} /></td>
                  <td className="pr-2 pb-2"><input aria-label="Stock" required type="number" step="1" min="0" value={r.stock} onChange={(e) => update(r.key, "stock", e.target.value)} className={cell} /></td>
                  <td className="pb-2">
                    <button type="button" disabled={rows.length === 1} onClick={() => setRows((rs) => rs.filter((x) => x.key !== r.key))} className="text-graphite/50 underline hover:text-signal disabled:opacity-30">Remove</button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
          <button type="button" onClick={() => setRows((rs) => [...rs, { key: nextKey++, label: "", weight_kg: "", price: "", stock: "" }])} className="mt-1 text-sm font-semibold underline">
            + Add weight
          </button>
          <p className="mt-2 text-xs text-graphite/55">Over 20 kg adds the Rs 199 delivery charge at checkout.</p>
        </fieldset>

        <label className="flex items-center gap-3 text-sm font-medium">
          <input type="checkbox" name="is_active" defaultChecked={initial.is_active} className="h-4 w-4 accent-signal" />
          Show in the shop
        </label>
      </div>

      <div className="space-y-4 lg:col-span-5">
        <p className="text-sm font-medium">Photo</p>
        <div className="aspect-square overflow-hidden bg-bone">
          {preview || initial.image_url ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img src={preview ?? initial.image_url ?? ""} alt="Product photo preview" className="h-full w-full object-cover" />
          ) : (
            <div className="grid h-full place-items-center text-sm text-graphite/40">No photo yet</div>
          )}
        </div>
        <label className="block text-sm">
          <span className="font-medium">Upload photo</span> <span className="text-graphite/50">(JPG, PNG or WebP, up to 3 MB)</span>
          <input
            name="image_file"
            type="file"
            accept="image/jpeg,image/png,image/webp"
            onChange={(e) => {
              const f = e.target.files?.[0];
              setPreview(f ? URL.createObjectURL(f) : null);
            }}
            className="mt-2 block w-full text-sm file:mr-3 file:border-0 file:bg-graphite file:px-4 file:py-2 file:text-chalk"
          />
        </label>
        <label className="block text-sm font-medium">
          or paste an image link
          <input name="image_link" type="text" inputMode="url" defaultValue={initial.image_url ?? ""} placeholder="https://…" className={field} />
        </label>
        <p className="text-xs text-graphite/50">An uploaded file is used instead of the link. Clear the link and upload nothing to remove the photo.</p>
        <label className="block pt-4 text-sm font-medium">
          Workout video <span className="font-normal text-graphite/50">(optional YouTube link)</span>
          <input name="video_url" type="text" inputMode="url" maxLength={200} defaultValue={initial.video_url ?? ""} placeholder="https://www.youtube.com/watch?v=…" className={field} />
        </label>
        <p className="text-xs text-graphite/50">Shown on the product page. Leave empty for no video.</p>
      </div>

      <div className="lg:col-span-12">
        {state.error && <p role="alert" className="mb-4 border-l-4 border-signal bg-signal/10 p-3 text-sm">{state.error}</p>}
        <button disabled={pending} className="bg-graphite px-10 py-4 text-sm font-semibold uppercase tracking-widest text-chalk hover:bg-iron disabled:opacity-50">
          {pending ? "Saving…" : initial.id ? "Save changes" : "Add product"}
        </button>
      </div>
    </form>
  );
}
