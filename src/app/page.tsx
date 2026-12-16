import HeroVisual from "@/components/HeroVisual";
import Link from "next/link";
import { Suspense } from "react";
import TiltCard from "@/components/TiltCard";
import BestSellers, { BestSellersSkeleton } from "@/components/BestSellers";

const categories = [
  { name: "Weights", count: "Dumbbells · Kettlebells · Plates", note: "2 / 5 / 10 kg", span: "lg:col-span-7 lg:row-span-2", tone: "bg-graphite text-chalk", big: true,
    photos: ["/products/hex-rubber-dumbbell.webp", "/products/cast-iron-kettlebell.webp"] },
  { name: "Machines", count: "Treadmills · Bikes · Benches", note: "Heavy delivery Rs 199", span: "lg:col-span-5", tone: "bg-signal text-graphite",
    photos: ["/products/power-rack.webp"] },
  { name: "Mats", count: "Yoga · Exercise · Flooring", note: "TPE · PVC · Rubber", span: "lg:col-span-3", tone: "bg-bone text-graphite",
    photos: ["/products/yoga-mat-6mm.webp"] },
  { name: "Bands", count: "Loop · Tube · Mini", note: "Light to extra heavy", span: "lg:col-span-2", tone: "bg-white text-graphite",
    photos: ["/products/figure-8-band.webp"] },
];

const ticker = ["2 kg", "5 kg", "10 kg", "Cast iron", "Rubber", "TPE", "Steel", "Neoprene", "Latex"];

const specs = [
  { n: "01", title: "Choose the exact weight", body: "Every weight comes in sizes like 2, 5 and 10 kg, each with its own price and its own stock count." },
  { n: "02", title: "Know the material", body: "Cast iron, rubber, TPE or steel. Every product lists its weight and what it's made of, before you buy." },
  { n: "03", title: "Delivery you can predict", body: "Free delivery. Orders with an item over 20 kg add a flat Rs 199, shown in your cart before checkout." },
];

export default function Home() {
  return (
    <>
      {/* HERO */}
      <section className="relative overflow-hidden border-b border-graphite/10">
        <div className="mx-auto grid max-w-7xl items-center gap-6 px-5 pb-10 pt-12 lg:grid-cols-12 lg:px-8 lg:pb-16 lg:pt-16">
          <div className="lg:col-span-6">
            <p className="mb-6 flex items-center gap-3 text-xs font-semibold uppercase tracking-[0.25em] text-graphite/60">
              <span className="h-px w-10 bg-signal" /> Equipment for home & gym
            </p>
            <h1 className="font-display text-[clamp(3.5rem,9vw,8.5rem)] font-black uppercase leading-[0.85] tracking-tight">
              Lift
              <br />
              heavier
              <br />
              <span className="text-signal">at home.</span>
            </h1>
            <p className="mt-8 max-w-md text-lg leading-relaxed text-graphite/70">
              Weights, mats, machines and bands, sized to the kilo and priced per variant. No guesswork,
              no surprise fees.
            </p>
            <div className="mt-10 flex flex-wrap items-center gap-6">
              <Link
                href="/shop"
                className="group inline-flex items-center gap-3 bg-graphite px-7 py-4 text-sm font-semibold uppercase tracking-widest text-chalk transition hover:bg-signal hover:text-graphite"
              >
                Shop equipment
                <span aria-hidden className="transition group-hover:translate-x-1">→</span>
              </Link>
              <span className="text-sm text-graphite/55">28 products · 4 categories</span>
            </div>
          </div>
          <div className="relative lg:col-span-6">
            <span
              aria-hidden
              className="pointer-events-none absolute inset-0 -z-0 flex select-none items-center justify-center font-display text-[16rem] font-black leading-none text-graphite/[0.04] lg:text-[22rem]"
            >
              10
            </span>
            <HeroVisual />
            <p className="absolute bottom-2 right-0 hidden text-xs uppercase tracking-widest text-graphite/40 lg:block">
              Drag to rotate
            </p>
          </div>
        </div>
      </section>

      {/* TICKER */}
      <div className="overflow-hidden border-b border-graphite/10 bg-graphite py-4 text-chalk" aria-hidden>
        <div className="ticker-track flex w-max gap-10 whitespace-nowrap font-display text-2xl font-extrabold uppercase">
          {[...ticker, ...ticker].map((t, i) => (
            <span key={i} className="flex items-center gap-10">
              {t} <span className="text-signal">✕</span>
            </span>
          ))}
        </div>
      </div>

      {/* CATEGORIES */}
      <section id="categories" className="mx-auto max-w-7xl scroll-mt-24 px-5 py-20 lg:px-8">
        <div className="mb-10 flex items-end justify-between gap-6">
          <h2 className="font-display text-5xl font-black uppercase leading-none lg:text-7xl">Shop by category</h2>
          <p className="hidden max-w-xs text-sm text-graphite/60 md:block">
            Every item shows its weight and material, and weights come in kg sizes with their own price.
          </p>
        </div>
        <div className="grid auto-rows-[15rem] gap-4 [perspective:1200px] lg:grid-cols-12">
          {categories.map((c) => (
            <Link key={c.name} href={`/shop?category=${c.name.toLowerCase()}`} className={`${c.span} block`}>
            <TiltCard className={`${c.tone} h-full overflow-hidden`}>
              {/* product photos on chalk plinths, lifted off the tile in 3D */}
              <div aria-hidden className={`pointer-events-none absolute flex gap-4 ${c.big ? "right-6 top-16 lg:right-10 lg:top-20" : "right-5 top-12"}`}>
                {c.photos.map((src, i) => (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img
                    key={src}
                    src={src}
                    alt=""
                    loading="lazy"
                    style={{ transform: `translateZ(${60 + i * 30}px) rotate(${i ? 4 : -3}deg)` }}
                    className={`bg-chalk object-cover shadow-[0_25px_50px_-20px_rgba(0,0,0,0.55)] transition-transform duration-300 ${
                      c.big ? "h-36 w-36 lg:h-56 lg:w-56" : "h-28 w-28 lg:h-32 lg:w-32"
                    } ${c.name === "Bands" ? "lg:h-24 lg:w-24" : ""}`}
                  />
                ))}
              </div>
              <div className="relative flex h-full flex-col justify-between p-7 [transform:translateZ(30px)]">
                <div className="flex items-start justify-between text-xs font-semibold uppercase tracking-widest opacity-70">
                  <span>{c.count}</span>
                  <span aria-hidden>→</span>
                </div>
                <div>
                  <p className="mb-2 text-sm opacity-70">{c.note}</p>
                  <h3 className={`font-display font-black uppercase leading-none ${c.big ? "text-7xl lg:text-9xl" : "text-5xl"}`}>
                    {c.name}
                  </h3>
                </div>
              </div>
              <div
                aria-hidden
                className="pointer-events-none absolute inset-0 opacity-0 transition-opacity duration-300 [background:radial-gradient(400px_circle_at_var(--gx,50%)_var(--gy,50%),rgba(255,255,255,0.18),transparent_60%)] [.tilt:hover_&]:opacity-100"
              />
            </TiltCard>
            </Link>
          ))}
        </div>
      </section>

      {/* BEST SELLERS */}
      <section className="mx-auto max-w-7xl px-5 pb-20 lg:px-8">
        <div className="mb-8 flex items-end justify-between gap-6">
          <h2 className="font-display text-5xl font-black uppercase leading-none lg:text-7xl">
            On the <span className="text-signal">floor</span>
          </h2>
          <Link href="/shop" className="text-sm font-semibold underline underline-offset-4">See all 28 →</Link>
        </div>
        <Suspense fallback={<BestSellersSkeleton />}>
          <BestSellers />
        </Suspense>
      </section>

      {/* SPECS */}
      <section className="border-t border-graphite/10 bg-bone/60">
        <div className="mx-auto grid max-w-7xl gap-12 px-5 py-20 lg:grid-cols-12 lg:px-8">
          <h2 className="font-display text-5xl font-black uppercase leading-[0.9] lg:col-span-4">
            Bought by the
            <br />
            <span className="text-signal">spec sheet.</span>
          </h2>
          <div className="grid gap-10 sm:grid-cols-3 lg:col-span-8">
            {specs.map((s) => (
              <div key={s.n} className="border-t-2 border-graphite pt-5">
                <p className="font-display text-4xl font-black text-signal">{s.n}</p>
                <h3 className="mt-3 text-lg font-semibold">{s.title}</h3>
                <p className="mt-2 text-sm leading-relaxed text-graphite/65">{s.body}</p>
              </div>
            ))}
          </div>
        </div>
      </section>
    </>
  );
}
