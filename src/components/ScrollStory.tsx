"use client";

import Link from "next/link";
import { useEffect, useRef } from "react";
import HeroVisual from "@/components/HeroVisual";
import { formatRs } from "@/lib/format";
import { STOPS, type Stop } from "@/lib/story";

export type PriceMap = Record<string, { from: number; heavy: boolean }>;

// Sets --p (0 to 1) on every [data-scene] as it scrolls through its sticky stage. Transform-only, one rAF per frame.
function useScrollProgress(root: React.RefObject<HTMLDivElement | null>) {
  useEffect(() => {
    const scenes = Array.from(root.current?.querySelectorAll<HTMLElement>("[data-scene]") ?? []);
    let raf = 0;
    const update = () => {
      raf = 0;
      const vh = window.innerHeight;
      for (const el of scenes) {
        const r = el.getBoundingClientRect();
        const span = Math.max(1, r.height - vh);
        const p = Math.min(1, Math.max(0, -r.top / span));
        el.style.setProperty("--p", p.toFixed(4));
      }
    };
    const onScroll = () => { if (!raf) raf = requestAnimationFrame(update); };
    update();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll);
    return () => {
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
      cancelAnimationFrame(raf);
    };
  }, [root]);
}

function Gate() {
  return (
    <section data-scene className="story-gate relative h-[260vh]" aria-label="Welcome">
      <div className="sticky top-0 h-[100svh] overflow-hidden [perspective:1600px]">
        {/* inside the house */}
        <div className="gate-inside absolute inset-0 flex flex-col items-center justify-center bg-chalk px-6 text-center">
          <p className="mb-5 flex items-center gap-3 text-xs font-semibold uppercase tracking-[0.3em] text-graphite/60">
            <span className="h-px w-10 bg-signal" /> Your home gym <span className="h-px w-10 bg-signal" />
          </p>
          <h1 className="font-display text-[clamp(3.2rem,10vw,9rem)] font-black uppercase leading-[0.85] tracking-tight">
            Welcome home.
            <br />
            <span className="text-signal">Let&apos;s train.</span>
          </h1>
          <p className="mt-6 max-w-lg text-lg text-graphite/70">Walk through a full workout, from warm-up to cool-down, and pick the gear for each step.</p>
          <div className="mt-8 flex flex-wrap items-center justify-center gap-5">
            <Link href="/shop" className="bg-graphite px-7 py-4 text-sm font-semibold uppercase tracking-widest text-chalk hover:bg-signal hover:text-graphite">Shop all 28 →</Link>
            <a href="#products" className="text-sm font-semibold underline underline-offset-4">Skip to products</a>
          </div>
          <p className="gate-hint absolute bottom-8 text-xs uppercase tracking-[0.3em] text-graphite/45">Scroll to start the workout ↓</p>
        </div>

        {/* the gate: two iron doors that swing inwards as you scroll */}
        <div className="gate-sign pointer-events-none absolute inset-x-0 bottom-10 z-10 text-center" aria-hidden>
          <p className="font-display text-xl font-black uppercase tracking-[0.3em] text-chalk lg:text-2xl">Scroll to open the gate</p>
          <p className="mt-2 text-chalk/60">↓</p>
        </div>
        <div className="pointer-events-none absolute inset-0 flex [transform-style:preserve-3d]" aria-hidden>
          {(["left", "right"] as const).map((side) => (
            <div key={side} className={`gate-door gate-door-${side} relative h-full w-1/2 bg-graphite`}>
              <div className="absolute inset-[4%] border-[6px] border-iron [background:repeating-linear-gradient(90deg,transparent_0,transparent_34px,#3a3d3f_34px,#3a3d3f_44px)]" />
              <div className="absolute inset-x-[4%] top-[30%] h-3 bg-iron" />
              <div className="absolute inset-x-[4%] bottom-[22%] h-3 bg-iron" />
              {side === "left" ? (
                <div className="absolute right-[6%] top-1/2 grid h-24 w-24 -translate-y-1/2 place-items-center bg-chalk font-display text-5xl font-black text-graphite shadow-xl lg:h-32 lg:w-32 lg:text-7xl">F</div>
              ) : (
                <div className="absolute left-[6%] top-1/2 -translate-y-1/2">
                  <div className="h-28 w-4 rounded-full bg-signal shadow-[0_0_30px_rgba(255,90,31,0.6)]" />
                </div>
              )}
              <p className={`absolute top-[8%] font-display text-2xl font-black uppercase tracking-widest text-chalk/80 ${side === "left" ? "right-[8%]" : "left-[8%]"}`}>
                {side === "left" ? "Fit" : "Locker"}
              </p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}

function StopScene({ s, flip, prices }: { s: Stop; flip: boolean; prices: PriceMap }) {
  return (
    <section data-scene id={s.id} className="story-stop relative h-[220vh]" aria-labelledby={`${s.id}-title`}>
      <div className="sticky top-0 flex h-[100svh] items-center overflow-hidden">
        <span aria-hidden className="stop-number pointer-events-none absolute select-none font-display text-[42vw] font-black leading-none text-graphite/[0.04] lg:text-[30vw]" style={{ [flip ? "left" : "right"]: "-2vw" }}>
          {s.n}
        </span>
        <div className={`mx-auto grid w-full max-w-7xl items-center gap-8 px-5 lg:grid-cols-12 lg:px-8 ${flip ? "lg:[direction:rtl]" : ""}`}>
          <div className="stop-copy lg:col-span-5 [direction:ltr]">
            <p className="text-xs font-semibold uppercase tracking-[0.3em] text-signal">Step {s.n} · {s.kicker}</p>
            <h2 id={`${s.id}-title`} className="mt-3 font-display text-[clamp(2.8rem,6vw,5.5rem)] font-black uppercase leading-[0.88]">
              {s.title}
              <br />
              <span className="text-signal">{s.accent}</span>
            </h2>
            <p className="mt-5 max-w-md text-graphite/70">{s.body}</p>
            {/* the gear for this step, straight from the catalogue */}
            <ul className="mt-6 space-y-2" aria-label={`Gear for step ${s.n}`}>
              {s.photos.map((ph) => (
                <li key={ph.slug}>
                  <Link href={`/shop/${ph.slug}`} className="group flex items-center gap-3 border border-graphite/10 bg-white/60 p-2 pr-4 backdrop-blur transition hover:border-graphite hover:bg-white">
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img src={ph.src} alt="" loading="lazy" className="h-12 w-12 bg-chalk object-cover" />
                    <span className="flex-1 text-sm font-semibold">{ph.name}</span>
                    {prices[ph.slug] && (
                      <span className="text-sm">
                        <span className="text-graphite/50">from </span>
                        <span className="font-semibold">{formatRs(prices[ph.slug].from)}</span>
                      </span>
                    )}
                    <span aria-hidden className="text-graphite/40 transition group-hover:translate-x-1 group-hover:text-signal">→</span>
                  </Link>
                </li>
              ))}
            </ul>
            <Link href={s.cta.href} className="mt-6 inline-flex items-center gap-3 bg-graphite px-6 py-3 text-sm font-semibold uppercase tracking-widest text-chalk hover:bg-signal hover:text-graphite">
              Browse {s.cta.label.toLowerCase()} →
            </Link>
          </div>
          <div className="stop-stage relative aspect-square w-full lg:col-span-7 [direction:ltr] [perspective:1400px]">
            {s.bell && (
              <div className="absolute left-0 top-[4%] hidden h-[58%] w-[72%] lg:block">
                <HeroVisual />
              </div>
            )}
            {s.photos.map((ph, i) => (
              <Link
                key={ph.slug}
                href={`/shop/${ph.slug}`}
                aria-label={ph.name}
                className={`stop-photo group absolute block ${ph.className}`}
                style={{ "--d": ph.depth } as React.CSSProperties}
              >
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={ph.src} alt={ph.name} loading="lazy" className="w-full bg-chalk shadow-[0_40px_80px_-40px_rgba(29,31,32,0.55)] transition-transform duration-300 group-hover:scale-[1.04]" />
                <span className="mt-2 block text-xs font-semibold uppercase tracking-widest text-graphite/55 group-hover:text-graphite">{ph.name} →</span>
              </Link>
            ))}
          </div>
        </div>
        {/* progress dots */}
        <div aria-hidden className="stop-dots absolute bottom-6 left-1/2 flex -translate-x-1/2 gap-2">
          {STOPS.map((x) => (
            <span key={x.id} className={`h-1.5 w-8 ${x.id === s.id ? "bg-signal" : "bg-graphite/15"}`} />
          ))}
        </div>
      </div>
    </section>
  );
}

export default function ScrollStory({ prices = {} }: { prices?: PriceMap }) {
  const root = useRef<HTMLDivElement>(null);
  useScrollProgress(root);
  return (
    <div ref={root}>
      <Gate />
      {STOPS.map((s, i) => <StopScene key={s.id} s={s} flip={i % 2 === 1} prices={prices} />)}
    </div>
  );
}
