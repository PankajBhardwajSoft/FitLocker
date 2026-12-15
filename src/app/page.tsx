const categories = [
  { name: "Weights", blurb: "Dumbbells, kettlebells and plates in 2, 5 and 10 kg.", icon: "M4 10v4M7 8v8M17 8v8M20 10v4M7 12h10" },
  { name: "Mats", blurb: "Yoga, exercise and floor-protection mats.", icon: "M4 7h16v10H4zM4 12h16" },
  { name: "Machines", blurb: "Treadmills, bikes, benches and racks.", icon: "M5 20V8l7-4 7 4v12M9 20v-6h6v6" },
  { name: "Bands", blurb: "Resistance bands and tubes for every level.", icon: "M6 12a6 4 0 1 0 12 0a6 4 0 1 0-12 0" },
];

const promises = [
  { title: "Pick your weight", body: "Every weight comes in sizes like 2, 5 and 10 kg, each with its own price and stock." },
  { title: "Know what it's made of", body: "Every product lists its weight and material: cast iron, rubber, TPE and more." },
  { title: "Honest delivery", body: "Free delivery, or a flat Rs 199 when your order has an item over 20 kg." },
  { title: "Safe demo checkout", body: "Checkout uses a simulated payment, so you can try the full journey for free." },
];

export default function Home() {
  return (
    <>
      <section className="relative overflow-hidden">
        <div
          aria-hidden
          className="pointer-events-none absolute -right-32 -top-32 h-[28rem] w-[28rem] rounded-full bg-lime/10 blur-3xl"
        />
        <div className="mx-auto max-w-6xl px-4 py-20 sm:py-28">
          <p className="mb-4 text-sm font-semibold uppercase tracking-[0.2em] text-lime">
            Home & gym equipment
          </p>
          <h1 className="font-display text-5xl font-bold uppercase leading-none sm:text-7xl">
            Build your
            <br />
            home gym.
          </h1>
          <p className="mt-6 max-w-xl text-lg text-chalk/70">
            Weights, mats, machines and bands, with clear prices for every size and no surprises at
            checkout.
          </p>
          <a
            href="#categories"
            className="mt-10 inline-block rounded-full bg-lime px-8 py-3 font-display text-lg font-semibold uppercase tracking-wide text-ink transition hover:brightness-110"
          >
            Shop equipment
          </a>
        </div>
      </section>

      <section id="categories" className="mx-auto max-w-6xl scroll-mt-20 px-4 py-12">
        <h2 className="font-display text-3xl font-bold uppercase">Shop by category</h2>
        <div className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {categories.map((c) => (
            <div
              key={c.name}
              className="group rounded-2xl border border-steel bg-coal p-6 transition hover:border-lime"
            >
              <svg aria-hidden viewBox="0 0 24 24" className="h-10 w-10 fill-none stroke-lime stroke-2">
                <path d={c.icon} strokeLinecap="round" strokeLinejoin="round" />
              </svg>
              <h3 className="mt-4 font-display text-2xl font-semibold uppercase">{c.name}</h3>
              <p className="mt-1 text-sm text-chalk/60">{c.blurb}</p>
              <p className="mt-4 text-xs uppercase tracking-widest text-chalk/40">Coming soon</p>
            </div>
          ))}
        </div>
      </section>

      <section className="mx-auto max-w-6xl px-4 py-12">
        <h2 className="font-display text-3xl font-bold uppercase">Why FitLocker</h2>
        <div className="mt-6 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
          {promises.map((p) => (
            <div key={p.title} className="border-l-2 border-lime pl-4">
              <h3 className="font-semibold">{p.title}</h3>
              <p className="mt-1 text-sm text-chalk/60">{p.body}</p>
            </div>
          ))}
        </div>
      </section>
    </>
  );
}
