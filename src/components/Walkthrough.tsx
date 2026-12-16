"use client";

import dynamic from "next/dynamic";
import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import ScrollStory, { type PriceMap } from "@/components/ScrollStory";
import { formatRs } from "@/lib/format";
import { STOPS } from "@/lib/story";
import { PANEL_SIDE, clamp01, panelOpacity, smooth } from "@/components/walk/timeline";

// three.js and the scene are only downloaded on large screens, with motion allowed and WebGL available.
const GymScene = dynamic(() => import("@/components/walk/GymScene"), {
  ssr: false,
  loading: () => <div className="h-full w-full bg-graphite" />,
});

function canUseWebGL() {
  try {
    const c = document.createElement("canvas");
    return !!(c.getContext("webgl2") || c.getContext("webgl"));
  } catch {
    return false;
  }
}

// Phones, reduced motion and no WebGL get the 2.5D story; desktops get the 3D walk-through.
// Why a wide screen got the simple version, so the visitor can choose 3D anyway.
type Why = "reduced-motion" | "no-webgl" | null;

export default function Walkthrough({ prices = {} }: { prices?: PriceMap }) {
  const [use3D, setUse3D] = useState(false);
  const [why, setWhy] = useState<Why>(null);
  useEffect(() => {
    const wide = window.matchMedia("(min-width: 1024px)");
    const calm = window.matchMedia("(prefers-reduced-motion: reduce)");
    const forced = new URLSearchParams(window.location.search).get("3d") === "1";
    const update = () => {
      const gl = canUseWebGL();
      setUse3D(gl && (forced || (wide.matches && !calm.matches)));
      setWhy(wide.matches && !forced ? (!gl ? "no-webgl" : calm.matches ? "reduced-motion" : null) : null);
    };
    update();
    wide.addEventListener("change", update);
    calm.addEventListener("change", update);
    return () => {
      wide.removeEventListener("change", update);
      calm.removeEventListener("change", update);
    };
  }, []);
  if (use3D) return <Walk3D prices={prices} />;
  return (
    <>
      {why && (
        <p className="border-b border-graphite/10 bg-bone px-5 py-2 text-center text-xs text-graphite/70">
          {why === "reduced-motion"
            ? "Showing the simple version because your device asks for reduced motion. "
            : "Showing the simple version because this browser has 3D graphics (WebGL) turned off. "}
          {why === "reduced-motion" && (
            // a full page load, so the 3D check runs again with the override
            // eslint-disable-next-line @next/next/no-html-link-for-pages
            <a href="/?3d=1" className="font-semibold text-graphite underline underline-offset-2">Show the 3D walk-through</a>
          )}
        </p>
      )}
      <ScrollStory prices={prices} />
    </>
  );
}

function Walk3D({ prices }: { prices: PriceMap }) {
  const root = useRef<HTMLElement>(null);
  const progress = useRef(0);
  const active = useRef(false);
  const intro = useRef<HTMLDivElement>(null);
  const panels = useRef<(HTMLDivElement | null)[]>([]);
  const dots = useRef<(HTMLSpanElement | null)[]>([]);

  useEffect(() => {
    let raf = 0;
    const show = (el: HTMLElement | null, o: number) => {
      if (!el) return;
      el.style.opacity = o.toFixed(3);
      el.style.transform = `translateY(${((1 - o) * 24).toFixed(1)}px)`;
      el.style.visibility = o < 0.02 ? "hidden" : "visible";
      el.style.pointerEvents = o > 0.6 ? "auto" : "none";
    };
    const update = () => {
      raf = 0;
      const el = root.current;
      if (!el) return;
      const r = el.getBoundingClientRect();
      const p = clamp01(-r.top / Math.max(1, r.height - window.innerHeight));
      progress.current = p;
      active.current = r.bottom > 0 && r.top < window.innerHeight;
      show(intro.current, 1 - smooth(0.02, 0.07, p));
      STOPS.forEach((_, i) => {
        const o = panelOpacity(i, p);
        show(panels.current[i], o);
        dots.current[i]?.classList.toggle("bg-signal", o > 0.5);
      });
    };
    const onScroll = () => {
      if (!raf) raf = requestAnimationFrame(update);
    };
    update();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll);
    return () => {
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
      cancelAnimationFrame(raf);
    };
  }, []);

  return (
    <section ref={root} className="relative h-[800vh] bg-graphite" aria-label="Walk through your home gym">
      <div className="sticky top-0 h-[100svh] overflow-hidden">
        <div className="absolute inset-0">
          <GymScene progressRef={progress} activeRef={active} />
        </div>

        {/* outside the gate */}
        <div ref={intro} className="absolute inset-0 flex flex-col justify-center px-8 xl:px-14">
          <div className="max-w-xl border border-graphite/10 bg-chalk/92 p-8 shadow-[0_30px_80px_-30px_rgba(0,0,0,0.6)] backdrop-blur">
            <p className="mb-4 flex items-center gap-3 text-xs font-semibold uppercase tracking-[0.3em] text-graphite/70">
              <span className="h-px w-10 bg-signal" /> Your home gym
            </p>
            <h1 className="font-display text-[clamp(3rem,5vw,5.5rem)] font-black uppercase leading-[0.85] tracking-tight text-graphite">
              Welcome home.
              <br />
              <span className="text-signal">Let&apos;s train.</span>
            </h1>
            <p className="mt-5 max-w-md text-lg text-graphite/75">Walk through a full workout, from warm-up to cool-down, and pick the gear for each step.</p>
            <div className="mt-7 flex flex-wrap items-center gap-5">
              <Link href="/shop" className="bg-graphite px-7 py-4 text-sm font-semibold uppercase tracking-widest text-chalk hover:bg-signal hover:text-graphite">Shop all 28 →</Link>
              <a href="#products" className="text-sm font-semibold text-graphite underline underline-offset-4">Skip to products</a>
            </div>
          </div>
          <p className="absolute bottom-24 left-1/2 -translate-x-1/2 bg-graphite px-5 py-2.5 text-xs font-semibold uppercase tracking-[0.3em] text-chalk">Scroll to open the gate ↓</p>
        </div>

        {/* one panel per workout stop, with its real products */}
        {STOPS.map((s, i) => (
          <div
            key={s.id}
            id={s.id}
            ref={(el) => { panels.current[i] = el; }}
            style={{ opacity: 0, visibility: "hidden" }}
            className={`absolute top-1/2 w-[min(28rem,38vw)] -mt-[15rem] ${PANEL_SIDE[i] === "left" ? "left-8 xl:left-14" : "right-8 xl:right-14"}`}
          >
            <div className="border border-graphite/10 bg-chalk/92 p-6 shadow-[0_30px_80px_-30px_rgba(0,0,0,0.6)] backdrop-blur">
              <p className="text-xs font-semibold uppercase tracking-[0.3em] text-signal">Step {s.n} · {s.kicker}</p>
              <h2 className="mt-2 font-display text-[clamp(2.4rem,3.6vw,3.6rem)] font-black uppercase leading-[0.88] text-graphite">
                {s.title} <span className="text-signal">{s.accent}</span>
              </h2>
              <p className="mt-3 text-sm text-graphite/70">{s.body}</p>
              <ul className="mt-4 space-y-2" aria-label={`Gear for step ${s.n}`}>
                {s.photos.map((ph) => (
                  <li key={ph.slug}>
                    <Link href={`/shop/${ph.slug}`} className="group flex items-center gap-3 border border-graphite/10 bg-white/70 p-1.5 pr-3 transition hover:border-graphite hover:bg-white">
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img src={ph.src} alt="" loading="lazy" className="h-11 w-11 bg-chalk object-cover" />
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
              <Link href={s.cta.href} className="mt-5 inline-flex items-center gap-3 bg-graphite px-5 py-3 text-xs font-semibold uppercase tracking-widest text-chalk hover:bg-signal hover:text-graphite">
                Browse {s.cta.label.toLowerCase()} →
              </Link>
            </div>
          </div>
        ))}

        {/* progress and a way out */}
        <div aria-hidden className="absolute bottom-6 left-1/2 flex -translate-x-1/2 gap-2">
          {STOPS.map((s, i) => (
            <span key={s.id} ref={(el) => { dots.current[i] = el; }} className="h-1.5 w-8 bg-chalk/40 transition-colors" />
          ))}
        </div>
        <a href="#products" className="absolute bottom-5 right-8 bg-chalk/85 px-3 py-1.5 text-xs font-semibold uppercase tracking-widest text-graphite backdrop-blur hover:bg-signal">
          Skip the tour ↓
        </a>
      </div>
    </section>
  );
}
