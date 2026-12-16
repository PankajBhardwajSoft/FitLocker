"use client";

import { Canvas, useFrame, useThree, type RootState } from "@react-three/fiber";
import { useMemo, useRef } from "react";
import * as THREE from "three";
import { RoomEnvironment } from "three/examples/jsm/environments/RoomEnvironment.js";

const PLATES = [
  { r: 1.05, w: 0.34 },
  { r: 0.86, w: 0.28 },
];

type Drag = { active: boolean; lastX: number; lastY: number; vx: number; vy: number };

// takeImpulse returns the drag movement since the last frame (and clears it).
function Dumbbell({ takeImpulse }: { takeImpulse: () => { vx: number; vy: number } }) {
  const vel = useRef({ vx: 0, vy: 0 });
  const group = useRef<THREE.Group>(null);
  const spin = useRef({ y: 0, x: -0.3 });
  const pointer = useThree((st) => st.pointer);

  const mats = useMemo(
    () => ({
      // Polished steel, satin knurl, and a near-black rubber with a soft clearcoat sheen.
      chrome: new THREE.MeshPhysicalMaterial({ color: "#e6e8ea", metalness: 1, roughness: 0.12, clearcoat: 1, clearcoatRoughness: 0.05 }),
      knurl: new THREE.MeshStandardMaterial({ color: "#b8bcbf", metalness: 1, roughness: 0.38 }),
      rubber: new THREE.MeshPhysicalMaterial({ color: "#16181a", metalness: 0, roughness: 0.55, clearcoat: 0.35, clearcoatRoughness: 0.45, sheen: 0.4, sheenColor: new THREE.Color("#3a3d40") }),
      rubber2: new THREE.MeshPhysicalMaterial({ color: "#1b1d1f", metalness: 0, roughness: 0.5, clearcoat: 0.3, clearcoatRoughness: 0.5 }),
      signal: new THREE.MeshStandardMaterial({ color: "#ff5a1f", metalness: 0.2, roughness: 0.35, emissive: "#ff5a1f", emissiveIntensity: 0.12 }),
    }),
    [],
  );

  useFrame(() => {
    const g = group.current;
    if (!g) return;
    const imp = takeImpulse();
    const v = vel.current;
    v.vy = v.vy * 0.92 + imp.vy;
    v.vx = v.vx * 0.9 + imp.vx;
    spin.current.y += v.vy; // drag with inertia
    spin.current.x = THREE.MathUtils.clamp(spin.current.x + v.vx, -0.9, 0.6);
    // Follow the mouse a little.
    const targetX = spin.current.x + pointer.y * -0.15;
    // Idle: gentle sway around a three-quarter view, so the dumbbell always reads as a dumbbell.
    const t = performance.now() / 1000;
    g.rotation.y = 0.55 + Math.sin(t * 0.5) * 0.45 + spin.current.y + pointer.x * 0.25;
    g.rotation.x = THREE.MathUtils.lerp(g.rotation.x, targetX, 0.08);
    g.position.y = Math.sin(t * 0.7) * 0.06;
  });

  const plateStack = (dir: 1 | -1) =>
    PLATES.map((p, i) => {
      const start = PLATES.slice(0, i).reduce((sum, q) => sum + q.w + 0.03, 0.95);
      const cx = dir * (start + p.w / 2);
      const outer = i === PLATES.length - 1;
      return (
        <group key={i} position={[cx, 0, 0]} rotation={[0, 0, Math.PI / 2]}>
          <mesh material={i === 0 ? mats.rubber : mats.rubber2} castShadow>
            <cylinderGeometry args={[p.r, p.r, p.w, 64]} />
          </mesh>
          {/* raised lip */}
          <mesh material={mats.rubber} position={[0, -dir * (p.w / 2), 0]} rotation={[Math.PI / 2, 0, 0]}>
            <torusGeometry args={[p.r * 0.78, 0.035, 12, 64]} />
          </mesh>
          {outer && (
            <mesh material={mats.signal} position={[0, -dir * (p.w / 2 + 0.001), 0]} rotation={[Math.PI / 2, 0, 0]}>
              <ringGeometry args={[p.r * 0.55, p.r * 0.62, 64]} />
            </mesh>
          )}
          {/* chrome hub */}
          <mesh material={mats.chrome} position={[0, -dir * (p.w / 2), 0]}>
            <cylinderGeometry args={[0.2, 0.2, 0.04, 32]} />
          </mesh>
        </group>
      );
    });

  return (
    <group ref={group} rotation={[-0.3, 0.55, 0]} scale={0.95}>
      {/* handle */}
      <mesh material={mats.knurl} rotation={[0, 0, Math.PI / 2]}>
        <cylinderGeometry args={[0.13, 0.13, 1.6, 48]} />
      </mesh>
      {/* knurl grooves */}
      {Array.from({ length: 13 }, (_, i) => -0.6 + i * 0.1).map((x) => (
        <mesh key={`k${x}`} material={mats.chrome} position={[x, 0, 0]} rotation={[0, 0, Math.PI / 2]}>
          <torusGeometry args={[0.131, 0.006, 6, 40]} />
        </mesh>
      ))}
      {/* collars */}
      {[-1, 1].map((d) => (
        <mesh key={d} material={mats.chrome} position={[d * 0.86, 0, 0]} rotation={[0, 0, Math.PI / 2]}>
          <cylinderGeometry args={[0.24, 0.24, 0.16, 48]} />
        </mesh>
      ))}
      {/* bar ends */}
      {[-1, 1].map((d) => (
        <mesh key={`e${d}`} material={mats.chrome} position={[d * 1.75, 0, 0]} rotation={[0, 0, Math.PI / 2]}>
          <cylinderGeometry args={[0.15, 0.15, 0.22, 32]} />
        </mesh>
      ))}
      {plateStack(1)}
      {plateStack(-1)}
    </group>
  );
}

// Procedural studio lighting, generated in the browser: nothing is downloaded.
function addStudioEnvironment({ gl, scene }: RootState) {
  const pmrem = new THREE.PMREMGenerator(gl);
  scene.environment = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;
  pmrem.dispose();
}

export default function Dumbbell3D() {
  const drag = useRef<Drag>({ active: false, lastX: 0, lastY: 0, vx: 0, vy: 0 });

  // Drag to spin, with inertia.
  const onDown = (e: React.PointerEvent<HTMLDivElement>) => {
    drag.current.active = true;
    drag.current.lastX = e.clientX;
    drag.current.lastY = e.clientY;
    e.currentTarget.setPointerCapture(e.pointerId);
  };
  const onMove = (e: React.PointerEvent<HTMLDivElement>) => {
    const d = drag.current;
    if (!d.active) return;
    d.vy += (e.clientX - d.lastX) * 0.004;
    d.vx += (e.clientY - d.lastY) * 0.0025;
    d.lastX = e.clientX;
    d.lastY = e.clientY;
  };
  const onUp = () => {
    drag.current.active = false;
  };
  const takeImpulse = () => {
    const { vx, vy } = drag.current;
    drag.current.vx = 0;
    drag.current.vy = 0;
    return { vx, vy };
  };

  return (
    <div
      className="h-full w-full cursor-grab touch-pan-y active:cursor-grabbing"
      onPointerDown={onDown}
      onPointerMove={onMove}
      onPointerUp={onUp}
      onPointerLeave={onUp}
    >
      <Canvas
        dpr={[1, 2]}
        camera={{ position: [0, 0.6, 6.4], fov: 36 }}
        gl={{ antialias: true, alpha: true, powerPreference: "high-performance" }}
        onCreated={addStudioEnvironment}
        aria-label="3D dumbbell. Drag to rotate."
        role="img"
      >
        <ambientLight intensity={0.25} />
        {/* key, cool fill and an orange rim light that outlines the plates */}
        <directionalLight position={[3, 4, 5]} intensity={1.8} />
        <directionalLight position={[-5, 1, 2]} intensity={0.5} color="#dfe8ff" />
        <directionalLight position={[0, 2, -6]} intensity={1.4} color="#ff7a45" />
        <Dumbbell takeImpulse={takeImpulse} />
      </Canvas>
    </div>
  );
}
