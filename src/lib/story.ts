// The homepage workout story: four stops, each with real catalogue products.
export type Photo = { src: string; slug: string; name: string; className: string; depth: number };
export type Stop = { id: string; n: string; kicker: string; title: string; accent: string; body: string; cta: { href: string; label: string }; photos: Photo[]; bell?: boolean };

export const STOPS: Stop[] = [
  {
    id: "warm-up", n: "01", kicker: "Warm up", title: "Start on the", accent: "treadmill.",
    body: "Ten minutes of walking or an easy jog. A folding treadmill fits under the bed, and a rubber mat keeps the floor quiet.",
    cta: { href: "/shop?category=machines", label: "Cardio machines" },
    photos: [
      { src: "/products/folding-treadmill-t200.webp", slug: "folding-treadmill-t200", name: "Folding Treadmill T200", className: "left-[8%] top-[10%] w-[62%]", depth: 1 },
      { src: "/products/treadmill-mat.webp", slug: "treadmill-mat", name: "Treadmill Mat", className: "right-[2%] bottom-[4%] w-[34%]", depth: 2.2 },
      { src: "/products/magnetic-exercise-bike.webp", slug: "magnetic-exercise-bike", name: "Magnetic Exercise Bike", className: "right-[6%] top-[0%] w-[26%]", depth: -1.2 },
    ],
  },
  {
    id: "dumbbells", n: "02", kicker: "Build strength", title: "Pick up the", accent: "dumbbells.",
    body: "Curls, presses and rows. Every dumbbell comes in 2, 5 and 10 kg, each with its own price, so you buy exactly the weight you lift.",
    cta: { href: "/shop?category=weights", label: "Dumbbells and kettlebells" },
    bell: true,
    photos: [
      { src: "/products/hex-rubber-dumbbell.webp", slug: "hex-rubber-dumbbell", name: "Hex Rubber Dumbbell", className: "left-[0%] bottom-[2%] w-[30%]", depth: 2 },
      { src: "/products/neoprene-dumbbell.webp", slug: "neoprene-dumbbell", name: "Neoprene Dumbbell", className: "right-[0%] top-[2%] w-[26%]", depth: -1 },
      { src: "/products/cast-iron-kettlebell.webp", slug: "cast-iron-kettlebell", name: "Cast Iron Kettlebell", className: "right-[4%] bottom-[0%] w-[28%]", depth: 1.6 },
    ],
  },
  {
    id: "lifting", n: "03", kicker: "Go heavy", title: "Load the", accent: "barbell.",
    body: "Squats and bench in a power rack with safety bars. Anything over 20 kg ships with one flat Rs 199 delivery charge, shown before you pay.",
    cta: { href: "/shop?category=machines", label: "Racks, benches and machines" },
    photos: [
      { src: "/products/power-rack.webp", slug: "power-rack", name: "Power Rack", className: "left-[16%] top-[2%] w-[56%]", depth: 0.6 },
      { src: "/products/bumper-plate.webp", slug: "bumper-plate", name: "Bumper Plate", className: "left-[0%] bottom-[0%] w-[30%]", depth: 2.4 },
      { src: "/products/adjustable-weight-bench.webp", slug: "adjustable-weight-bench", name: "Adjustable Weight Bench", className: "right-[0%] bottom-[6%] w-[34%]", depth: 1.4 },
    ],
  },
  {
    id: "cool-down", n: "04", kicker: "Cool down", title: "Stretch it", accent: "out.",
    body: "Roll out a mat, add a band for mobility work, and you are done. Mats in TPE, PVC and natural rubber; bands from light to extra heavy.",
    cta: { href: "/shop?category=mats", label: "Mats and bands" },
    photos: [
      { src: "/products/yoga-mat-6mm.webp", slug: "yoga-mat-6mm", name: "Yoga Mat 6 mm", className: "left-[4%] top-[8%] w-[52%]", depth: 0.8 },
      { src: "/products/resistance-loop-band-set.webp", slug: "resistance-loop-band-set", name: "Resistance Loop Band Set", className: "right-[0%] top-[0%] w-[32%]", depth: -1 },
      { src: "/products/figure-8-band.webp", slug: "figure-8-band", name: "Figure-8 Band", className: "right-[8%] bottom-[2%] w-[30%]", depth: 2.2 },
    ],
  },
];


export const STORY_SLUGS = STOPS.flatMap((s) => s.photos.map((p) => p.slug));
