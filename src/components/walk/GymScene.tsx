"use client";

import { Canvas, useFrame, useThree, type RootState } from "@react-three/fiber";
import { useEffect, useMemo, useRef, useState } from "react";
import * as THREE from "three";
import { RoomEnvironment } from "three/examples/jsm/environments/RoomEnvironment.js";
import { DOORS, STATION, poseAt, smooth } from "./timeline";

// Everything here is built from three.js shapes in the browser: no models or images are downloaded.

type Mats = ReturnType<typeof makeMats>;
function makeMats() {
  const std = (o: THREE.MeshStandardMaterialParameters) => new THREE.MeshStandardMaterial(o);
  return {
    iron: std({ color: "#2b2e30", metalness: 0.6, roughness: 0.45 }),
    steel: std({ color: "#c9cdd0", metalness: 1, roughness: 0.25 }),
    chrome: std({ color: "#e6e8ea", metalness: 1, roughness: 0.12 }),
    rubber: std({ color: "#18191b", roughness: 0.75 }),
    belt: std({ color: "#111214", roughness: 0.95 }),
    pad: std({ color: "#222426", roughness: 0.7 }),
    graphite: std({ color: "#1d1f20", roughness: 0.65 }),
    chalk: std({ color: "#f4f1ea", roughness: 0.95 }),
    bone: std({ color: "#e8e3d8", roughness: 0.95 }),
    signal: std({ color: "#ff5a1f", roughness: 0.4, emissive: "#ff5a1f", emissiveIntensity: 0.18 }),
    teal: std({ color: "#2f8a8f", roughness: 0.6 }),
    screen: std({ color: "#ff7a45", emissive: "#ff7a45", emissiveIntensity: 0.9 }),
    lamp: new THREE.MeshBasicMaterial({ color: "#fffaf0" }),
  };
}

// Text drawn on a canvas in the site's display font (waits for the font so it never draws in a fallback).
function useTextTexture(w: number, h: number, draw: (ctx: CanvasRenderingContext2D, font: string) => void) {
  const [tex, setTex] = useState<THREE.CanvasTexture | null>(null);
  useEffect(() => {
    let alive = true;
    let made: THREE.CanvasTexture | null = null;
    document.fonts.ready.then(() => {
      if (!alive) return;
      const probe = document.createElement("span");
      probe.className = "font-display";
      document.body.appendChild(probe);
      const font = getComputedStyle(probe).fontFamily;
      probe.remove();
      const c = document.createElement("canvas");
      c.width = w;
      c.height = h;
      const ctx = c.getContext("2d");
      if (!ctx) return;
      draw(ctx, font);
      made = new THREE.CanvasTexture(c);
      made.colorSpace = THREE.SRGBColorSpace;
      made.anisotropy = 4;
      setTex(made);
    });
    return () => {
      alive = false;
      made?.dispose();
    };
    // draw is static per call site
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [w, h]);
  return tex;
}

function WallLabel({ n, word, position, rotY }: { n: string; word: string; position: [number, number, number]; rotY: number }) {
  const tex = useTextTexture(1024, 512, (ctx, font) => {
    ctx.clearRect(0, 0, 1024, 512);
    ctx.fillStyle = "rgba(29,31,32,0.9)";
    ctx.font = `900 330px ${font}`;
    ctx.textBaseline = "alphabetic";
    ctx.fillText(n, 20, 340);
    ctx.fillStyle = "#ff5a1f";
    ctx.font = `800 96px ${font}`;
    ctx.fillText(word.toUpperCase(), 28, 470);
  });
  if (!tex) return null;
  return (
    <mesh position={position} rotation={[0, rotY, 0]}>
      <planeGeometry args={[2.4, 1.2]} />
      <meshStandardMaterial map={tex} transparent roughness={0.95} />
    </mesh>
  );
}

function Floor() {
  const tex = useMemo(() => {
    const c = document.createElement("canvas");
    c.width = c.height = 256;
    const ctx = c.getContext("2d")!;
    ctx.fillStyle = "#2c2f31";
    ctx.fillRect(0, 0, 256, 256);
    // rubber gym tiles with faint speckle
    const state = { seed: 7 }; // fixed pseudo-random speckle, same every load
    const rnd = () => (state.seed = (state.seed * 16807) % 2147483647) / 2147483647;
    for (let i = 0; i < 900; i++) {
      ctx.fillStyle = rnd() > 0.5 ? "rgba(255,255,255,0.05)" : "rgba(0,0,0,0.12)";
      ctx.fillRect(rnd() * 256, rnd() * 256, 2, 2);
    }
    ctx.strokeStyle = "#1f2123";
    ctx.lineWidth = 4;
    ctx.strokeRect(0, 0, 256, 256);
    const t = new THREE.CanvasTexture(c);
    t.wrapS = t.wrapT = THREE.RepeatWrapping;
    t.repeat.set(12, 26);
    t.colorSpace = THREE.SRGBColorSpace;
    t.anisotropy = 8;
    return t;
  }, []);
  return (
    <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0, -12.5]} receiveShadow>
      <planeGeometry args={[12, 26]} />
      <meshStandardMaterial map={tex} roughness={0.9} />
    </mesh>
  );
}

function Room({ m }: { m: Mats }) {
  return (
    <group>
      <Floor />
      {/* outside: paving in front of the house */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -0.01, 12]} receiveShadow>
        <planeGeometry args={[60, 24]} />
        <meshStandardMaterial color="#dcd6c8" roughness={1} />
      </mesh>
      {/* side walls, back wall, ceiling */}
      <mesh position={[-6, 2, -12.75]} rotation={[0, Math.PI / 2, 0]} material={m.chalk} receiveShadow>
        <planeGeometry args={[25.5, 4]} />
      </mesh>
      <mesh position={[6, 2, -12.75]} rotation={[0, -Math.PI / 2, 0]} material={m.chalk} receiveShadow>
        <planeGeometry args={[25.5, 4]} />
      </mesh>
      <mesh position={[0, 2, -25.5]} material={m.bone}>
        <planeGeometry args={[12, 4]} />
      </mesh>
      <mesh position={[0, 4, -12.75]} rotation={[Math.PI / 2, 0, 0]} material={m.bone}>
        <planeGeometry args={[12, 25.5]} />
      </mesh>
      {/* orange stripe along both walls */}
      {[-5.99, 5.99].map((x) => (
        <mesh key={x} position={[x, 1.05, -12.75]} rotation={[0, x < 0 ? Math.PI / 2 : -Math.PI / 2, 0]} material={m.signal}>
          <planeGeometry args={[25.5, 0.08]} />
        </mesh>
      ))}
      {/* ceiling light strips */}
      {[-1.8, 1.8].flatMap((x) =>
        [-3, -8, -13, -18, -23].map((z) => (
          <mesh key={`${x}${z}`} position={[x, 3.97, z]} material={m.lamp}>
            <boxGeometry args={[0.16, 0.04, 2.4]} />
          </mesh>
        )),
      )}
      <WallLabel n="01" word="Warm up" position={[-5.97, 2.2, -6.4]} rotY={Math.PI / 2} />
      <WallLabel n="02" word="Build strength" position={[5.97, 2.2, -11.3]} rotY={-Math.PI / 2} />
      <WallLabel n="03" word="Go heavy" position={[-5.97, 2.75, -16.3]} rotY={Math.PI / 2} />
      <WallLabel n="04" word="Cool down" position={[5.97, 2.0, -21]} rotY={-Math.PI / 2} />
    </group>
  );
}

function Facade({ m }: { m: Mats }) {
  const sign = useTextTexture(1024, 160, (ctx, font) => {
    ctx.fillStyle = "#1d1f20";
    ctx.fillRect(0, 0, 1024, 160);
    ctx.fillStyle = "#f4f1ea";
    ctx.font = `900 120px ${font}`;
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.fillText("FITLOCKER", 512, 86);
  });
  // Front wall with a 4 m x 3.2 m opening for the gate.
  return (
    <group>
      <mesh position={[-9, 2.4, 0]} material={m.graphite}>
        <boxGeometry args={[14, 4.8, 0.3]} />
      </mesh>
      <mesh position={[9, 2.4, 0]} material={m.graphite}>
        <boxGeometry args={[14, 4.8, 0.3]} />
      </mesh>
      <mesh position={[0, 4, 0]} material={m.graphite}>
        <boxGeometry args={[4, 1.6, 0.3]} />
      </mesh>
      {/* gate posts with orange caps */}
      {[-2.12, 2.12].map((x) => (
        <group key={x}>
          <mesh position={[x, 1.6, 0.05]} material={m.iron}>
            <boxGeometry args={[0.24, 3.2, 0.42]} />
          </mesh>
        </group>
      ))}
      <mesh position={[0, 3.26, 0.05]} material={m.signal}>
        <boxGeometry args={[4.48, 0.08, 0.42]} />
      </mesh>
      {sign && (
        <mesh position={[0, 3.95, 0.16]}>
          <planeGeometry args={[3.4, 0.53]} />
          <meshBasicMaterial map={sign} toneMapped={false} />
        </mesh>
      )}
      {/* wall lamps either side of the gate */}
      {[-2.8, 2.8].map((x) => (
        <mesh key={x} position={[x, 2.7, 0.2]} material={m.lamp}>
          <boxGeometry args={[0.12, 0.5, 0.08]} />
        </mesh>
      ))}
    </group>
  );
}

function Door({ m, side, angleRef }: { m: Mats; side: "left" | "right"; angleRef: React.RefObject<number> }) {
  const g = useRef<THREE.Group>(null);
  const plate = useTextTexture(256, 256, (ctx, font) => {
    ctx.fillStyle = "#f4f1ea";
    ctx.fillRect(0, 0, 256, 256);
    ctx.fillStyle = "#1d1f20";
    ctx.font = `900 200px ${font}`;
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.fillText("F", 128, 140);
  });
  useFrame(() => {
    if (g.current) g.current.rotation.y = (side === "left" ? 1 : -1) * angleRef.current;
  });
  const bars = Array.from({ length: 8 }, (_, i) => 0.28 + i * 0.205);
  return (
    <group ref={g} position={[side === "left" ? -2 : 2, 0, 0]}>
      {/* the right door is the left one mirrored */}
      <group scale={[side === "left" ? 1 : -1, 1, 1]}>
        {[0.06, 1.94].map((x) => (
          <mesh key={x} position={[x, 1.6, 0]} material={m.iron} castShadow>
            <boxGeometry args={[0.1, 3.1, 0.08]} />
          </mesh>
        ))}
        {[0.1, 1.15, 2.2, 3.1].map((y) => (
          <mesh key={y} position={[1, y, 0]} material={m.iron} castShadow>
            <boxGeometry args={[1.98, 0.08, 0.07]} />
          </mesh>
        ))}
        {bars.map((x) => (
          <mesh key={x} position={[x, 1.6, 0]} material={m.iron} castShadow>
            <cylinderGeometry args={[0.022, 0.022, 3, 10]} />
          </mesh>
        ))}
        {/* solid kick panel */}
        <mesh position={[1, 0.5, 0]} material={m.graphite} castShadow>
          <boxGeometry args={[1.9, 0.75, 0.04]} />
        </mesh>
        {side === "left" && plate && (
          <mesh position={[1.45, 1.65, 0.05]}>
            <boxGeometry args={[0.5, 0.5, 0.03]} />
            <meshStandardMaterial attach="material-4" map={plate} roughness={0.9} />
            <meshStandardMaterial attach="material-0" color="#f4f1ea" />
          </mesh>
        )}
        {side === "right" && (
          <mesh position={[1.82, 1.6, 0.08]} material={m.signal}>
            <cylinderGeometry args={[0.035, 0.035, 0.75, 16]} />
          </mesh>
        )}
      </group>
    </group>
  );
}

function HexDumbbell({ m, r, x, y, z = 0, mat }: { m: Mats; r: number; x: number; y: number; z?: number; mat?: THREE.Material }) {
  const len = r * 1.15;
  const gap = 0.07;
  return (
    <group position={[x, y + r * 0.87, z]}>
      <mesh material={m.steel} rotation={[Math.PI / 2, 0, 0]}>
        <cylinderGeometry args={[0.016, 0.016, gap * 2 + 0.02, 12]} />
      </mesh>
      {[-1, 1].map((d) => (
        <mesh key={d} material={mat ?? m.rubber} position={[0, 0, d * (gap + len / 2)]} rotation={[Math.PI / 2, Math.PI / 6, 0]} castShadow>
          <cylinderGeometry args={[r, r, len, 6]} />
        </mesh>
      ))}
    </group>
  );
}

function Kettlebell({ m, x, z, s = 1 }: { m: Mats; x: number; z: number; s?: number }) {
  return (
    <group position={[x, 0, z]} scale={s}>
      <mesh material={m.rubber} position={[0, 0.13, 0]} castShadow>
        <sphereGeometry args={[0.14, 24, 18]} />
      </mesh>
      <mesh material={m.rubber} position={[0, 0.3, 0]} castShadow>
        <torusGeometry args={[0.085, 0.02, 10, 24, Math.PI]} />
      </mesh>
    </group>
  );
}

function Treadmill({ m }: { m: Mats }) {
  return (
    <group>
      {/* treadmill mat */}
      <mesh material={m.rubber} position={[0, 0.006, 0]} receiveShadow>
        <boxGeometry args={[1.05, 0.012, 2.1]} />
      </mesh>
      <mesh material={m.graphite} position={[0, 0.1, 0.05]} castShadow receiveShadow>
        <boxGeometry args={[0.72, 0.14, 1.6]} />
      </mesh>
      <mesh material={m.belt} position={[0, 0.176, 0.1]}>
        <boxGeometry args={[0.52, 0.012, 1.42]} />
      </mesh>
      {[-0.32, 0.32].map((x) => (
        <mesh key={x} material={m.steel} position={[x, 0.18, 0.1]}>
          <boxGeometry args={[0.08, 0.03, 1.45]} />
        </mesh>
      ))}
      {/* motor hood with an orange stripe */}
      <mesh material={m.graphite} position={[0, 0.16, -0.82]} castShadow>
        <boxGeometry args={[0.74, 0.22, 0.34]} />
      </mesh>
      <mesh material={m.signal} position={[0, 0.2, -0.64]}>
        <boxGeometry args={[0.74, 0.03, 0.01]} />
      </mesh>
      {/* uprights, console, handrails */}
      {[-0.34, 0.34].map((x) => (
        <mesh key={x} material={m.iron} position={[x, 0.72, -0.82]} rotation={[0.18, 0, 0]} castShadow>
          <boxGeometry args={[0.05, 1.2, 0.07]} />
        </mesh>
      ))}
      <group position={[0, 1.32, -0.7]} rotation={[-0.55, 0, 0]}>
        <mesh material={m.graphite} castShadow>
          <boxGeometry args={[0.78, 0.06, 0.34]} />
        </mesh>
        <mesh material={m.screen} position={[0, 0.032, 0.02]}>
          <boxGeometry args={[0.3, 0.005, 0.14]} />
        </mesh>
      </group>
      {[-0.4, 0.4].map((x) => (
        <mesh key={x} material={m.steel} position={[x, 1.12, -0.5]} rotation={[Math.PI / 2, 0, 0]}>
          <cylinderGeometry args={[0.018, 0.018, 0.45, 10]} />
        </mesh>
      ))}
    </group>
  );
}

function Bike({ m }: { m: Mats }) {
  return (
    <group>
      {[-0.42, 0.42].map((z) => (
        <mesh key={z} material={m.graphite} position={[0, 0.04, z]} rotation={[0, 0, Math.PI / 2]} castShadow>
          <cylinderGeometry args={[0.035, 0.035, 0.5, 12]} />
        </mesh>
      ))}
      <mesh material={m.iron} position={[0, 0.42, 0]} rotation={[0.5, 0, 0]} castShadow>
        <boxGeometry args={[0.07, 1.0, 0.07]} />
      </mesh>
      <mesh material={m.graphite} position={[0, 0.34, -0.3]} rotation={[0, 0, Math.PI / 2]} castShadow>
        <cylinderGeometry args={[0.25, 0.25, 0.08, 32]} />
      </mesh>
      <mesh material={m.signal} position={[0.045, 0.34, -0.3]} rotation={[0, 0, Math.PI / 2]}>
        <ringGeometry args={[0.15, 0.2, 32]} />
      </mesh>
      <mesh material={m.iron} position={[0, 0.7, -0.42]} rotation={[-0.25, 0, 0]} castShadow>
        <boxGeometry args={[0.06, 0.7, 0.06]} />
      </mesh>
      <mesh material={m.steel} position={[0, 1.06, -0.5]} rotation={[0, 0, Math.PI / 2]}>
        <cylinderGeometry args={[0.02, 0.02, 0.5, 10]} />
      </mesh>
      <mesh material={m.pad} position={[0, 0.92, 0.3]} castShadow>
        <boxGeometry args={[0.22, 0.07, 0.3]} />
      </mesh>
      <mesh material={m.iron} position={[0, 0.7, 0.3]}>
        <boxGeometry args={[0.05, 0.4, 0.05]} />
      </mesh>
    </group>
  );
}

function DumbbellRack({ m }: { m: Mats }) {
  const lower = [0.11, 0.105, 0.1, 0.095, 0.09];
  const upper = [0.08, 0.075, 0.07, 0.065];
  return (
    <group>
      {/* frame: two end stands and two shelves */}
      {[-0.82, 0.82].map((x) => (
        <group key={x} position={[x, 0, 0]}>
          {[-0.2, 0.2].map((z) => (
            <mesh key={z} material={m.iron} position={[0, 0.42, z]} castShadow>
              <boxGeometry args={[0.06, 0.84, 0.06]} />
            </mesh>
          ))}
          <mesh material={m.iron} position={[0, 0.02, 0]}>
            <boxGeometry args={[0.08, 0.04, 0.6]} />
          </mesh>
        </group>
      ))}
      <mesh material={m.iron} position={[0, 0.4, 0.04]} rotation={[0.12, 0, 0]} receiveShadow castShadow>
        <boxGeometry args={[1.7, 0.03, 0.42]} />
      </mesh>
      <mesh material={m.iron} position={[0, 0.8, -0.06]} rotation={[0.12, 0, 0]} receiveShadow castShadow>
        <boxGeometry args={[1.7, 0.03, 0.34]} />
      </mesh>
      {lower.map((r, i) => (
        <HexDumbbell key={`l${i}`} m={m} r={r} x={-0.7 + i * 0.35} y={0.42} z={0.04} />
      ))}
      {upper.map((r, i) => (
        <HexDumbbell key={`u${i}`} m={m} r={r} x={-0.6 + i * 0.4} y={0.82} z={-0.06} mat={i === 3 ? m.teal : undefined} />
      ))}
      {/* kettlebells on the floor in front */}
      <Kettlebell m={m} x={-0.55} z={0.55} />
      <Kettlebell m={m} x={-0.2} z={0.62} s={0.85} />
      <Kettlebell m={m} x={0.6} z={0.58} s={1.1} />
    </group>
  );
}

function Plate({ m, r, w, ...p }: { m: Mats; r: number; w: number; position: [number, number, number]; rotation: [number, number, number] }) {
  return (
    <group {...p}>
      <mesh material={m.rubber} castShadow>
        <cylinderGeometry args={[r, r, w, 40]} />
      </mesh>
      <mesh material={m.signal} position={[0, w / 2 + 0.001, 0]} rotation={[-Math.PI / 2, 0, 0]}>
        <ringGeometry args={[r * 0.5, r * 0.56, 40]} />
      </mesh>
      <mesh material={m.steel} position={[0, w / 2 + 0.002, 0]} rotation={[-Math.PI / 2, 0, 0]}>
        <circleGeometry args={[0.03, 16]} />
      </mesh>
    </group>
  );
}

function PowerRack({ m }: { m: Mats }) {
  const posts: [number, number][] = [[-0.6, -0.55], [0.6, -0.55], [-0.6, 0.55], [0.6, 0.55]];
  return (
    <group>
      {posts.map(([x, z]) => (
        <mesh key={`${x}${z}`} material={m.iron} position={[x, 1.15, z]} castShadow>
          <boxGeometry args={[0.07, 2.3, 0.07]} />
        </mesh>
      ))}
      {[-0.55, 0.55].map((z) => (
        <mesh key={z} material={m.iron} position={[0, 2.27, z]} castShadow>
          <boxGeometry args={[1.27, 0.07, 0.07]} />
        </mesh>
      ))}
      {[-0.6, 0.6].map((x) => (
        <group key={x}>
          <mesh material={m.iron} position={[x, 2.27, 0]}>
            <boxGeometry args={[0.07, 0.07, 1.17]} />
          </mesh>
          <mesh material={m.iron} position={[x, 0.03, 0]}>
            <boxGeometry args={[0.1, 0.06, 1.3]} />
          </mesh>
          {/* safety arm */}
          <mesh material={m.steel} position={[x, 0.75, 0]}>
            <boxGeometry args={[0.05, 0.05, 1.2]} />
          </mesh>
          {/* J-hook */}
          <mesh material={m.signal} position={[x, 1.38, 0.62]}>
            <boxGeometry args={[0.08, 0.1, 0.12]} />
          </mesh>
        </group>
      ))}
      {/* pull-up bar */}
      <mesh material={m.steel} position={[0, 2.2, 0.6]} rotation={[0, 0, Math.PI / 2]}>
        <cylinderGeometry args={[0.018, 0.018, 1.3, 12]} />
      </mesh>
      {/* loaded barbell on the hooks */}
      <group position={[0, 1.46, 0.64]}>
        <mesh material={m.steel} rotation={[0, 0, Math.PI / 2]} castShadow>
          <cylinderGeometry args={[0.014, 0.014, 2.2, 12]} />
        </mesh>
        {[-1, 1].map((d) => (
          <group key={d}>
            <mesh material={m.chrome} position={[d * 0.92, 0, 0]} rotation={[0, 0, Math.PI / 2]}>
              <cylinderGeometry args={[0.026, 0.026, 0.42, 12]} />
            </mesh>
            <Plate m={m} r={0.225} w={0.07} position={[d * 0.78, 0, 0]} rotation={[0, 0, (d * Math.PI) / 2]} />
            <Plate m={m} r={0.2} w={0.05} position={[d * 0.85, 0, 0]} rotation={[0, 0, (d * Math.PI) / 2]} />
          </group>
        ))}
      </group>
      {/* flat bench in front of the rack */}
      <group position={[0, 0, 1.0]} rotation={[0, Math.PI / 2, 0]}>
        <mesh material={m.pad} position={[0, 0.45, 0]} castShadow>
          <boxGeometry args={[1.15, 0.08, 0.3]} />
        </mesh>
        <mesh material={m.iron} position={[0, 0.38, 0]}>
          <boxGeometry args={[1.0, 0.05, 0.08]} />
        </mesh>
        {[-0.45, 0.45].map((x) => (
          <group key={x}>
            <mesh material={m.iron} position={[x, 0.19, 0]} castShadow>
              <boxGeometry args={[0.06, 0.38, 0.06]} />
            </mesh>
            <mesh material={m.iron} position={[x, 0.02, 0]}>
              <boxGeometry args={[0.06, 0.04, 0.42]} />
            </mesh>
          </group>
        ))}
      </group>
      {/* spare bumper plates stacked on the floor */}
      <Plate m={m} r={0.225} w={0.07} position={[1.05, 0.035, 0.9]} rotation={[0, 0, 0]} />
      <Plate m={m} r={0.225} w={0.07} position={[1.05, 0.11, 0.9]} rotation={[0, 0.4, 0]} />
    </group>
  );
}

function CoolDown({ m }: { m: Mats }) {
  const bands = ["#f4c430", "#e0483a", "#2e8b57", "#2f5fd0"];
  return (
    <group>
      <mesh material={m.signal} position={[0, 0.005, 0]} receiveShadow>
        <boxGeometry args={[0.66, 0.008, 1.8]} />
      </mesh>
      {/* a second mat, rolled up */}
      <mesh material={m.teal} position={[0.75, 0.08, -0.4]} rotation={[0, 0, Math.PI / 2]} castShadow>
        <cylinderGeometry args={[0.08, 0.08, 0.64, 24]} />
      </mesh>
      {/* loop bands lying in a row */}
      {bands.map((c, i) => (
        <mesh key={c} position={[0.75 + (i % 2) * 0.2, 0.012, 0.25 + i * 0.16]} rotation={[-Math.PI / 2, 0, 0]} castShadow>
          <torusGeometry args={[0.1, 0.01, 8, 32]} />
          <meshStandardMaterial color={c} roughness={0.5} />
        </mesh>
      ))}
      {/* figure-8 band with two handles */}
      <group position={[-0.05, 0.012, 0.35]} rotation={[-Math.PI / 2, 0, 0.3]}>
        {[-1, 1].map((d) => (
          <group key={d}>
            <mesh material={m.graphite} position={[d * 0.15, 0, 0]}>
              <torusGeometry args={[0.13, 0.012, 8, 32]} />
            </mesh>
            <mesh material={m.signal} position={[d * 0.29, 0, 0]} rotation={[0, 0, 0]}>
              <cylinderGeometry args={[0.02, 0.02, 0.12, 12]} />
            </mesh>
          </group>
        ))}
      </group>
      <Kettlebell m={m} x={-0.55} z={-0.7} s={0.7} />
    </group>
  );
}

// Reads the scroll position, eases toward it and moves the camera and gate. Renders only while something moves.
function Rig({ progressRef, doorRef }: { progressRef: React.RefObject<number>; doorRef: React.RefObject<number> }) {
  const cur = useRef(-1); // -1: not placed yet, jump straight to the scroll position
  const look = useMemo(() => new THREE.Vector3(), []);
  const mouse = useRef({ x: 0, y: 0, sx: 0, sy: 0 });
  const invalidate = useThree((s) => s.invalidate);

  useEffect(() => {
    const kick = () => invalidate();
    const onMove = (e: PointerEvent) => {
      mouse.current.x = e.clientX / window.innerWidth - 0.5;
      mouse.current.y = e.clientY / window.innerHeight - 0.5;
      invalidate();
    };
    window.addEventListener("scroll", kick, { passive: true });
    window.addEventListener("resize", kick);
    window.addEventListener("pointermove", onMove, { passive: true });
    return () => {
      window.removeEventListener("scroll", kick);
      window.removeEventListener("resize", kick);
      window.removeEventListener("pointermove", onMove);
    };
  }, [invalidate]);

  useFrame((state) => {
    const target = progressRef.current;
    if (cur.current < 0) cur.current = target;
    cur.current += (target - cur.current) * 0.12;
    const ms = mouse.current;
    ms.sx += (ms.x - ms.sx) * 0.08;
    ms.sy += (ms.y - ms.sy) * 0.08;
    if (Math.abs(target - cur.current) > 0.00005 || Math.abs(ms.x - ms.sx) > 0.001 || Math.abs(ms.y - ms.sy) > 0.001) state.invalidate();
    else cur.current = target;

    const p = cur.current;
    const { pos, look: l } = poseAt(p);
    state.camera.position.set(pos[0] + ms.sx * 0.35, pos[1] - ms.sy * 0.18, pos[2]);
    look.set(l[0] + ms.sx * 0.2, l[1], l[2]);
    state.camera.lookAt(look);
    doorRef.current = smooth(DOORS[0], DOORS[1], p) * 1.8;
  });
  return null;
}

function setup({ gl, scene }: RootState) {
  const pmrem = new THREE.PMREMGenerator(gl);
  scene.environment = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;
  scene.environmentIntensity = 0.45;
  pmrem.dispose();
}

export default function GymScene({ progressRef }: { progressRef: React.RefObject<number> }) {
  const m = useMemo(() => makeMats(), []);
  const doorRef = useRef(0);
  const [pos, rot] = [STATION.map((s) => s.pos), STATION.map((s) => s.rot)];
  return (
    <Canvas
      frameloop="demand"
      shadows
      dpr={[1, 1.5]}
      camera={{ position: [0, 1.7, 11], fov: 50, near: 0.1, far: 80 }}
      gl={{ antialias: true, powerPreference: "high-performance" }}
      onCreated={setup}
      aria-hidden
    >
      <color attach="background" args={["#e8e3d8"]} />
      <fog attach="fog" args={["#e8e3d8", 28, 70]} />
      <hemisphereLight args={["#fffaf0", "#3a3d3f", 0.9]} />
      <directionalLight
        position={[5, 9, 4]}
        intensity={1.6}
        castShadow
        shadow-mapSize={[2048, 2048]}
        shadow-camera-left={-9}
        shadow-camera-right={9}
        shadow-camera-top={16}
        shadow-camera-bottom={-16}
        shadow-camera-far={40}
        shadow-bias={-0.0005}
      >
        <object3D attach="target" position={[0, 0, -12]} />
      </directionalLight>
      {pos.map((p, i) => (
        <pointLight key={i} position={[p[0] * 0.6, 3.4, p[2] + 0.8]} intensity={9} distance={9} decay={1.6} color="#fff1dc" />
      ))}
      <Rig progressRef={progressRef} doorRef={doorRef} />
      <Room m={m} />
      <Facade m={m} />
      <Door m={m} side="left" angleRef={doorRef} />
      <Door m={m} side="right" angleRef={doorRef} />
      <group position={pos[0]} rotation={[0, rot[0], 0]}>
        <Treadmill m={m} />
      </group>
      <group position={[-4.6, 0, -8.4]} rotation={[0, 2.0, 0]}>
        <Bike m={m} />
      </group>
      <group position={pos[1]} rotation={[0, rot[1], 0]}>
        <DumbbellRack m={m} />
      </group>
      <group position={pos[2]} rotation={[0, rot[2], 0]}>
        <PowerRack m={m} />
      </group>
      <group position={pos[3]} rotation={[0, rot[3], 0]}>
        <CoolDown m={m} />
      </group>
    </Canvas>
  );
}
