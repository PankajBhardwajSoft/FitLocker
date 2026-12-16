"use client";

import { useFrame } from "@react-three/fiber";
import { useMemo, useRef } from "react";
import * as THREE from "three";
import type { Mats } from "./GymScene";
import { STATION } from "./timeline";
import { useTextTexture } from "./textures";
import { Reflector } from "three/examples/jsm/objects/Reflector.js";

// The grand entrance and the room around the four stations. All built from three.js shapes.

const ROOM_H = 4.6;
// Splits text into lines that fit maxWidth.
function wrap(ctx: CanvasRenderingContext2D, text: string, maxWidth: number) {
  const lines: string[] = [];
  let line = "";
  for (const w of text.split(" ")) {
    const test = line ? `${line} ${w}` : w;
    if (ctx.measureText(test).width > maxWidth && line) {
      lines.push(line);
      line = w;
    } else line = test;
  }
  lines.push(line);
  return lines;
}

function Motto({ n, kicker, line, position, rotY, dark = false }: { n: string; kicker: string; line: string; position: [number, number, number]; rotY: number; dark?: boolean }) {
  const tex = useTextTexture(1024, 512, (ctx, font) => {
    ctx.clearRect(0, 0, 1024, 512);
    ctx.fillStyle = "#ff5a1f";
    ctx.font = `800 64px ${font}`;
    ctx.fillText(`${n} · ${kicker.toUpperCase()}`, 16, 76);
    ctx.fillStyle = dark ? "#1d1f20" : "#f4f1ea";
    ctx.font = `900 170px ${font}`;
    wrap(ctx, line.toUpperCase(), 1000).forEach((l, i) => ctx.fillText(l, 10, 250 + i * 160));
  });
  if (!tex) return null;
  return (
    <mesh position={position} rotation={[0, rotY, 0]}>
      <planeGeometry args={[3.2, 1.6]} />
      <meshStandardMaterial map={tex} transparent roughness={0.8} />
    </mesh>
  );
}

// A full-length real mirror (it reflects the room) on part of a wall.
function MirrorWall({ m, x, z0, z1 }: { m: Mats; x: number; z0: number; z1: number }) {
  const len = z0 - z1;
  const mirror = useMemo(() => {
    const r = new Reflector(new THREE.PlaneGeometry(len, 2.3), { textureWidth: 1024, textureHeight: 512, color: 0xb8bcc0, clipBias: 0.003 });
    r.rotation.y = x > 0 ? -Math.PI / 2 : Math.PI / 2;
    r.position.set(x - Math.sign(x) * 0.02, 1.45, (z0 + z1) / 2);
    return r;
  }, [len, x, z0, z1]);
  const zc = (z0 + z1) / 2;
  const fx = x - Math.sign(x) * 0.04;
  return (
    <group>
      <primitive object={mirror} />
      {[0.28, 2.62].map((y) => (
        <mesh key={y} material={m.steel} position={[fx, y, zc]}>
          <boxGeometry args={[0.04, 0.05, len + 0.05]} />
        </mesh>
      ))}
    </group>
  );
}

function canvasTexture(w: number, h: number, draw: (ctx: CanvasRenderingContext2D) => void, repeat: [number, number]) {
  const c = document.createElement("canvas");
  c.width = w;
  c.height = h;
  draw(c.getContext("2d")!);
  const t = new THREE.CanvasTexture(c);
  t.wrapS = t.wrapT = THREE.RepeatWrapping;
  t.repeat.set(...repeat);
  t.colorSpace = THREE.SRGBColorSpace;
  t.anisotropy = 8;
  return t;
}

// Fixed pseudo-random numbers, so the textures look the same on every load.
function seeded(seed: number) {
  const st = { seed };
  return () => (st.seed = (st.seed * 16807) % 2147483647) / 2147483647;
}

const MOTTOS = [
  { n: "01", kicker: "Warm up", line: "No excuses." },
  { n: "02", kicker: "Build strength", line: "Stronger every day." },
  { n: "03", kicker: "Go heavy", line: "Earn it." },
  { n: "04", kicker: "Cool down", line: "Recover like a champion." },
];

export function GrandRoom({ m }: { m: Mats }) {
  const tex = useMemo(() => {
    // grey rubber gym tiles, 1 m each
    const floor = canvasTexture(256, 256, (ctx) => {
      const r = seeded(7);
      ctx.fillStyle = "#3d4042";
      ctx.fillRect(0, 0, 256, 256);
      for (let i = 0; i < 1400; i++) {
        ctx.fillStyle = r() > 0.6 ? "rgba(255,255,255,0.07)" : "rgba(0,0,0,0.14)";
        ctx.fillRect(r() * 256, r() * 256, 2, 2);
      }
      ctx.strokeStyle = "#2c2e30";
      ctx.lineWidth = 4;
      ctx.strokeRect(0, 0, 256, 256);
    }, [12, 26]);
    // light concrete walls
    const concrete = canvasTexture(512, 512, (ctx) => {
      const r = seeded(3);
      ctx.fillStyle = "#a9a7a2";
      ctx.fillRect(0, 0, 512, 512);
      for (let i = 0; i < 2600; i++) {
        ctx.fillStyle = `rgba(${r() > 0.5 ? "255,255,255" : "40,40,40"},${0.03 + r() * 0.05})`;
        ctx.beginPath();
        ctx.arc(r() * 512, r() * 512, 1 + r() * 3, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.strokeStyle = "rgba(0,0,0,0.12)";
      ctx.lineWidth = 2;
      ctx.strokeRect(0, 0, 512, 512);
    }, [8, 1.5]);
    // bold diagonal orange stripes for the wall band
    const stripes = canvasTexture(256, 64, (ctx) => {
      ctx.fillStyle = "#1d1f20";
      ctx.fillRect(0, 0, 256, 64);
      ctx.fillStyle = "#ff5a1f";
      for (let x = -64; x < 320; x += 48) {
        ctx.beginPath();
        ctx.moveTo(x, 64);
        ctx.lineTo(x + 24, 64);
        ctx.lineTo(x + 88, 0);
        ctx.lineTo(x + 64, 0);
        ctx.fill();
      }
    }, [40, 1]);
    return { floor, concrete, stripes };
  }, []);
  const back = useTextTexture(1024, 384, (ctx, font) => {
    ctx.clearRect(0, 0, 1024, 384);
    ctx.textAlign = "center";
    ctx.fillStyle = "#1d1f20";
    ctx.font = `900 200px ${font}`;
    ctx.fillText("FITLOCKER", 512, 210);
    ctx.fillStyle = "#ff5a1f";
    ctx.font = `800 64px ${font}`;
    ctx.fillText("TRAIN HARD · TRAIN HOME", 512, 320);
  });
  const columns = [-3.9, -8.85, -13.8, -18.65, -23.4];
  return (
    <group>
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0, -12.75]} receiveShadow>
        <planeGeometry args={[12, 25.5]} />
        <meshStandardMaterial map={tex.floor} roughness={0.92} />
      </mesh>
      {/* walking lane marked on the floor */}
      {[-0.9, 0.9].map((x) => (
        <mesh key={x} material={m.signal} rotation={[-Math.PI / 2, 0, 0]} position={[x, 0.004, -12.5]}>
          <planeGeometry args={[0.08, 24]} />
        </mesh>
      ))}
      {[-1, 1].map((d) => (
        <group key={d}>
          <mesh position={[d * 6, ROOM_H / 2, -12.75]} rotation={[0, -d * (Math.PI / 2), 0]} receiveShadow>
            <planeGeometry args={[25.5, ROOM_H]} />
            <meshStandardMaterial map={tex.concrete} roughness={0.9} />
          </mesh>
          {/* black and orange striped band along the wall */}
          <mesh position={[d * 5.98, 0.45, -12.75]} rotation={[0, -d * (Math.PI / 2), 0]}>
            <planeGeometry args={[25.5, 0.35]} />
            <meshStandardMaterial map={tex.stripes} roughness={0.6} />
          </mesh>
          {columns.map((z) => (
            <mesh key={z} material={m.graphite} position={[d * 5.85, ROOM_H / 2, z]}>
              <boxGeometry args={[0.3, ROOM_H, 0.4]} />
            </mesh>
          ))}
        </group>
      ))}
      <mesh position={[0, ROOM_H / 2, -25.5]}>
        <planeGeometry args={[12, ROOM_H]} />
        <meshStandardMaterial map={tex.concrete} roughness={0.9} />
      </mesh>
      {back && (
        <mesh position={[0, 2.6, -25.48]}>
          <planeGeometry args={[6.4, 2.4]} />
          <meshStandardMaterial map={back} transparent roughness={0.8} />
        </mesh>
      )}
      {/* dark ceiling with exposed ducts and bright LED panels */}
      <mesh position={[0, ROOM_H, -12.75]} rotation={[Math.PI / 2, 0, 0]}>
        <planeGeometry args={[12, 25.5]} />
        <meshStandardMaterial color="#26282a" roughness={0.9} />
      </mesh>
      {[-3.4, 3.4].map((x) => (
        <mesh key={x} material={m.steel} position={[x, ROOM_H - 0.35, -12.75]} rotation={[Math.PI / 2, 0, 0]}>
          <cylinderGeometry args={[0.22, 0.22, 25.5, 20]} />
        </mesh>
      ))}
      {[-2, -5.5, -9, -12.5, -16, -19.5, -23].flatMap((z) =>
        [-1.4, 1.4].map((x) => (
          <mesh key={`${x}${z}`} material={m.lamp} position={[x, ROOM_H - 0.03, z]}>
            <boxGeometry args={[1.2, 0.04, 0.6]} />
          </mesh>
        )),
      )}
      {[-4, -11, -18].map((z) => (
        <pointLight key={z} position={[0, ROOM_H - 0.4, z]} intensity={14} distance={12} decay={1.3} color="#f4f6ff" />
      ))}
      {/* mirror behind the dumbbells, like every gym */}
      <MirrorWall m={m} x={5.97} z0={-9} z1={-14.5} />
      {STATION.map((s, i) => {
        const left = s.pos[0] < 0;
        const x = left ? -5.96 : 5.96;
        return <Motto key={i} {...MOTTOS[i]} dark position={[x, 3.3, s.pos[2] - (left ? 1.5 : 0)]} rotY={left ? Math.PI / 2 : -Math.PI / 2} />;
      })}
    </group>
  );
}

function Topiary({ m, x }: { m: Mats; x: number }) {
  return (
    <group position={[x, 0, 1.4]}>
      <mesh material={m.wrought} position={[0, 0.35, 0]} castShadow>
        <cylinderGeometry args={[0.32, 0.26, 0.7, 24]} />
      </mesh>
      <mesh material={m.copper} position={[0, 0.71, 0]}>
        <torusGeometry args={[0.32, 0.015, 6, 32]} />
      </mesh>
      <mesh position={[0, 1.1, 0]} castShadow>
        <sphereGeometry args={[0.4, 24, 18]} />
        <meshStandardMaterial color="#1f3b2b" roughness={0.9} />
      </mesh>
      <mesh position={[0, 1.62, 0]} castShadow>
        <sphereGeometry args={[0.26, 20, 14]} />
        <meshStandardMaterial color="#24432f" roughness={0.9} />
      </mesh>
    </group>
  );
}

// Glass shop window with orange mullions, from x0 to x1.
function ShopWindow({ m, x0, x1 }: { m: Mats; x0: number; x1: number }) {
  const w = x1 - x0;
  const cx = (x0 + x1) / 2;
  const mullions = [x0, x0 + w / 2, x1];
  return (
    <group>
      <mesh material={m.glass} position={[cx, 1.85, 0.02]}>
        <planeGeometry args={[w, 3.3]} />
      </mesh>
      {mullions.map((x) => (
        <mesh key={x} material={m.copper} position={[x, 1.85, 0.06]}>
          <boxGeometry args={[0.06, 3.3, 0.08]} />
        </mesh>
      ))}
      {[0.2, 3.5].map((y) => (
        <mesh key={y} material={m.copper} position={[cx, y, 0.06]}>
          <boxGeometry args={[w + 0.06, 0.06, 0.08]} />
        </mesh>
      ))}
    </group>
  );
}

// A modern gym shop front: black cladding, big glass windows, a lit canopy and sign.
export function GrandFacade({ m }: { m: Mats }) {
  const sign = useTextTexture(1024, 256, (ctx, font) => {
    ctx.clearRect(0, 0, 1024, 256);
    ctx.textAlign = "center";
    ctx.fillStyle = "#f4f1ea";
    ctx.font = `900 170px ${font}`;
    ctx.fillText("FITLOCKER", 512, 170);
    ctx.fillStyle = "#ff5a1f";
    ctx.fillRect(312, 200, 400, 10);
  });
  const hours = useTextTexture(512, 256, (ctx, font) => {
    ctx.clearRect(0, 0, 512, 256);
    ctx.fillStyle = "#f4f1ea";
    ctx.font = `800 54px ${font}`;
    ctx.fillText("HOME GYM STORE", 10, 70);
    ctx.fillStyle = "#ff5a1f";
    ctx.font = `800 40px ${font}`;
    ctx.fillText("WEIGHTS · MATS · MACHINES · BANDS", 10, 140);
    ctx.fillStyle = "rgba(244,241,234,0.7)";
    ctx.font = `700 34px ${font}`;
    ctx.fillText("OPEN 24 / 7 ONLINE", 10, 205);
  });
  return (
    <group>
      {/* black cladding around the windows and door */}
      {[-1, 1].map((d) => (
        <group key={d}>
          <mesh position={[d * 11, 2.7, 0]} material={m.darkWall}>
            <boxGeometry args={[10, 5.4, 0.3]} />
          </mesh>
          <mesh position={[d * 2.2, 1.85, 0]} material={m.wrought}>
            <boxGeometry args={[0.4, 3.7, 0.34]} />
          </mesh>
          <mesh position={[d * 4.2, 0.1, 0]} material={m.darkWall}>
            <boxGeometry args={[3.6, 0.2, 0.3]} />
          </mesh>
          <ShopWindow m={m} x0={d < 0 ? -6 : 2.4} x1={d < 0 ? -2.4 : 6} />
          {/* vertical slats beside the windows */}
          {Array.from({ length: 6 }, (_, i) => (
            <mesh key={i} material={m.wrought} position={[d * (6.25 + i * 0.22), 2.4, 0.2]}>
              <boxGeometry args={[0.1, 4.8, 0.12]} />
            </mesh>
          ))}
        </group>
      ))}
      <mesh position={[0, 4.55, 0]} material={m.darkWall}>
        <boxGeometry args={[12, 1.7, 0.3]} />
      </mesh>
      {/* canopy over the door with an orange light strip and downlights */}
      <group position={[0, 3.85, 0.8]}>
        <mesh material={m.wrought} castShadow>
          <boxGeometry args={[6.2, 0.22, 1.6]} />
        </mesh>
        <mesh material={m.copper} position={[0, -0.02, 0.81]}>
          <boxGeometry args={[6.2, 0.18, 0.02]} />
        </mesh>
        {[-2.2, -0.75, 0.75, 2.2].map((x) => (
          <mesh key={x} material={m.glow} position={[x, -0.115, 0.2]} rotation={[Math.PI / 2, 0, 0]}>
            <circleGeometry args={[0.09, 20]} />
          </mesh>
        ))}
        <pointLight position={[0, -0.4, 0.4]} intensity={8} distance={8} decay={1.4} color="#ffd9a8" />
      </group>
      {sign && (
        <mesh position={[0, 4.75, 0.17]}>
          <planeGeometry args={[5.2, 1.3]} />
          <meshStandardMaterial map={sign} transparent emissive="#ffffff" emissiveMap={sign} emissiveIntensity={0.6} />
        </mesh>
      )}
      {hours && (
        <mesh position={[-4.2, 2.3, 0.04]}>
          <planeGeometry args={[2.4, 1.2]} />
          <meshBasicMaterial map={hours} transparent toneMapped={false} />
        </mesh>
      )}
      {/* entrance mat, then a dark runner out to the street */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.006, 0.9]} receiveShadow>
        <planeGeometry args={[3.4, 1.4]} />
        <meshStandardMaterial color="#121314" roughness={1} />
      </mesh>
      <mesh material={m.copper} rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.007, 1.58]}>
        <planeGeometry args={[3.4, 0.04]} />
      </mesh>
      <mesh material={m.carpet} rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.004, 6]} receiveShadow>
        <planeGeometry args={[1.7, 8.2]} />
      </mesh>
      <Topiary m={m} x={-3.1} />
      <Topiary m={m} x={3.1} />
      {/* pavement */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -0.01, 12]} receiveShadow>
        <planeGeometry args={[60, 24]} />
        <meshStandardMaterial color="#2e2d2b" roughness={0.85} />
      </mesh>
    </group>
  );
}

// One of two glass doors that swing inwards as you scroll.
export function GrandGate({ m, side, angleRef }: { m: Mats; side: "left" | "right"; angleRef: React.RefObject<number> }) {
  const g = useRef<THREE.Group>(null);
  const left = side === "left";
  const decal = useTextTexture(512, 128, (ctx, font) => {
    ctx.clearRect(0, 0, 512, 128);
    ctx.fillStyle = "rgba(244,241,234,0.85)";
    ctx.font = `900 84px ${font}`;
    ctx.textAlign = left ? "right" : "left";
    ctx.fillText(left ? "FIT" : "LOCKER", left ? 500 : 12, 96);
  });
  useFrame(() => {
    if (g.current) g.current.rotation.y = (left ? 1 : -1) * angleRef.current;
  });
  // In this group x runs from the hinge (0) to the middle of the doorway (+-2).
  const s = left ? 1 : -1;
  return (
    <group ref={g} position={[left ? -2 : 2, 0, 0]}>
      <mesh material={m.glass} position={[s * 1, 1.65, 0]}>
        <boxGeometry args={[1.96, 3.2, 0.02]} />
      </mesh>
      {/* slim orange frame */}
      {[0.03, 1.97].map((x) => (
        <mesh key={x} material={m.copper} position={[s * x, 1.65, 0]} castShadow>
          <boxGeometry args={[0.05, 3.2, 0.06]} />
        </mesh>
      ))}
      {[0.06, 3.24].map((y) => (
        <mesh key={y} material={m.copper} position={[s * 1, y, 0]} castShadow>
          <boxGeometry args={[1.96, y < 1 ? 0.12 : 0.05, 0.06]} />
        </mesh>
      ))}
      {/* frosted band with half the name on each door */}
      <mesh position={[s * 1, 1.45, 0.015]}>
        <planeGeometry args={[1.9, 0.42]} />
        <meshStandardMaterial color="#e8eef0" transparent opacity={0.35} roughness={0.6} />
      </mesh>
      {decal && (
        <mesh position={[s * 1, 1.45, 0.02]}>
          <planeGeometry args={[1.9, 0.475]} />
          <meshBasicMaterial map={decal} transparent toneMapped={false} />
        </mesh>
      )}
      {/* long pull handle near the middle */}
      <group position={[s * 1.75, 1.35, 0.09]}>
        <mesh material={m.copper}>
          <cylinderGeometry args={[0.022, 0.022, 1.3, 14]} />
        </mesh>
        {[-0.5, 0.5].map((y) => (
          <mesh key={y} material={m.copper} position={[0, y, -0.045]} rotation={[Math.PI / 2, 0, 0]}>
            <cylinderGeometry args={[0.012, 0.012, 0.09, 8]} />
          </mesh>
        ))}
      </group>
    </group>
  );
}

// A warm spotlight over each station, with a faint visible cone.
function Spot({ pos }: { pos: [number, number, number] }) {
  const target = useMemo(() => {
    const o = new THREE.Object3D();
    o.position.set(pos[0], 0, pos[2]);
    return o;
  }, [pos]);
  const top: [number, number, number] = [pos[0] * 0.8, ROOM_H - 0.05, pos[2]];
  return (
    <group>
      <primitive object={target} />
      <spotLight position={top} target={target} angle={0.42} penumbra={0.7} intensity={40} distance={10} decay={1.5} color="#fff4e6" />
    </group>
  );
}

export function StationLights() {
  return (
    <>
      {STATION.map((s, i) => (
        <Spot key={i} pos={s.pos} />
      ))}
    </>
  );
}
