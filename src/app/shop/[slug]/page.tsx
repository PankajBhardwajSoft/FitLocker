import Link from "next/link";
import { notFound } from "next/navigation";
import type { Metadata } from "next";
import { createClient } from "@/lib/supabase/server";
import type { Product } from "@/lib/types";
import ProductImage from "@/components/ProductImage";
import VariantPicker from "@/components/VariantPicker";
import { youtubeId } from "@/lib/video";
import Reviews from "@/components/Reviews";

async function getProduct(slug: string) {
  const supabase = await createClient();
  const { data } = await supabase
    .from("products")
    .select(
      "id, name, slug, description, material, image_url, image_credit, video_url, categories(name, slug), product_variants(id, label, weight_kg, price, stock)",
    )
    .eq("slug", slug)
    .eq("is_active", true)
    .order("price", { referencedTable: "product_variants" })
    .maybeSingle();
  return data as unknown as Product | null;
}

export async function generateMetadata({ params }: PageProps<"/shop/[slug]">): Promise<Metadata> {
  const p = await getProduct((await params).slug);
  return { title: p ? `${p.name} — FitLocker` : "Not found — FitLocker" };
}

export default async function ProductPage({ params }: PageProps<"/shop/[slug]">) {
  const product = await getProduct((await params).slug);
  if (!product || product.product_variants.length === 0) notFound();
  const videoId = youtubeId(product.video_url);

  return (
    <div className="mx-auto max-w-7xl px-5 py-10 lg:px-8">
      <nav aria-label="Breadcrumb" className="mb-8 text-sm text-graphite/55">
        <Link href="/shop" className="hover:text-graphite">Shop</Link>
        {" / "}
        <Link href={`/shop?category=${product.categories.slug}`} className="hover:text-graphite">
          {product.categories.name}
        </Link>
        {" / "}
        <span className="text-graphite">{product.name}</span>
      </nav>

      <div className="grid gap-10 lg:grid-cols-12">
        <div className="lg:col-span-7">
          <div className="aspect-square overflow-hidden bg-bone">
            <ProductImage src={product.image_url} alt={product.name} />
          </div>
          {product.image_credit && <p className="mt-2 text-xs text-graphite/45">{product.image_credit}</p>}
        </div>

        <div className="lg:col-span-5">
          <p className="text-xs font-semibold uppercase tracking-[0.25em] text-signal">{product.categories.name}</p>
          <h1 className="mt-2 font-display text-5xl font-black uppercase leading-[0.9] lg:text-6xl">{product.name}</h1>
          <p className="mt-4 text-graphite/70">{product.description}</p>
          <p className="mt-4 text-sm">
            <span className="text-graphite/50">Material: </span>
            <span className="font-semibold">{product.material}</span>
          </p>
          <div className="mt-8">
            <VariantPicker variants={product.product_variants} back={`/shop/${product.slug}`} />
          </div>
        </div>
      </div>

      {videoId && (
        <section className="mt-14" aria-labelledby="video-heading">
          <h2 id="video-heading" className="font-display text-3xl font-black uppercase">Workout video</h2>
          <div className="mt-4 aspect-video max-w-4xl overflow-hidden bg-graphite">
            <iframe
              src={`https://www.youtube-nocookie.com/embed/${videoId}`}
              title={`Workout video for ${product.name}`}
              loading="lazy"
              allow="accelerometer; encrypted-media; gyroscope; picture-in-picture; fullscreen"
              referrerPolicy="strict-origin-when-cross-origin"
              allowFullScreen
              className="h-full w-full"
            />
          </div>
        </section>
      )}

      <Reviews productId={product.id} productName={product.name} back={`/shop/${product.slug}`} />
    </div>
  );
}
