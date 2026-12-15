// Pure-CSS 3D dumbbell: stacked discs rotated in 3D space. No WebGL needed.
const plates = [
  { size: 150, depth: 22 },
  { size: 120, depth: 18 },
];

// Centre of each plate along the bar, computed once.
const centres = plates.map((_, i) =>
  plates.slice(0, i).reduce((sum, q) => sum + q.depth + 4, 70) + plates[i].depth / 2,
);

function Side({ dir }: { dir: 1 | -1 }) {
  return (
    <>
      {plates.map((p, i) => {
        const z = centres[i];
        return Array.from({ length: 6 }).map((_, k) => (
          <div
            key={`${i}-${k}`}
            className={`absolute left-1/2 top-1/2 rounded-full border ${k === 0 && i === plates.length - 1 ? "border-signal" : "border-iron"} ${i === 0 ? "bg-graphite" : "bg-[#2b2e30]"}`}
            style={{
              width: p.size,
              height: p.size,
              marginLeft: -p.size / 2,
              marginTop: -p.size / 2,
              transform: `rotateY(90deg) translateZ(${dir * (z + (k - 2.5) * (p.depth / 6))}px)`,
              borderWidth: k === 0 ? 3 : 1,
            }}
          />
        ));
      })}
    </>
  );
}

export default function CssDumbbell() {
  return (
    <div className="relative mx-auto h-72 w-full [perspective:900px]" aria-hidden>
      <div className="css-bell absolute inset-0">
        {/* handle */}
        <div className="absolute left-1/2 top-1/2 -ml-[95px] -mt-[9px] h-[18px] w-[190px] rounded-full bg-gradient-to-b from-[#f2f2f2] via-[#9a9ea1] to-[#5c6063]" />
        <div className="absolute left-1/2 top-1/2 -ml-[95px] -mt-[9px] h-[18px] w-[190px] rounded-full bg-gradient-to-b from-[#f2f2f2] via-[#9a9ea1] to-[#5c6063] [transform:rotateX(90deg)]" />
        <Side dir={1} />
        <Side dir={-1} />
      </div>
      <div className="absolute bottom-4 left-1/2 h-6 w-64 -translate-x-1/2 rounded-[50%] bg-graphite/20 blur-xl" />
    </div>
  );
}
