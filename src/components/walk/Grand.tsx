"use client";

import { useFrame } from "@react-three/fiber";
import { useMemo, useRef } from "react";
import * as THREE from "three";
import type { Mats } from "./GymScene";
import { STATION } from "./timeline";
import { useTextTexture } from "./textures";

// The grand entrance and the room around the four stations. All built from three.js shapes.

const ROOM_H = 4.6;
// Height of the gate's top at local x (0 at the hinge, 2 at the middle): an arch peaking at 3.9 m.
const archH = (lx: number) => 3.0 + 0.9 * Math.sin((lx * Math.PI) / 4);

function curve(points: [number, number][], z = 0) {
  return new THREE.CatmullRomCurve3(points.map(([x, y]) => new THREE.Vector3(x, y, z)));
}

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

function Motto({ n, kicker, line, position, rotY }: { n: string; kicker: string; line: string; position: [number, number, number]; rotY: number }) {
  const tex = useTextTexture(1024, 512, (ctx, font) => {
    ctx.clearRect(0, 0, 1024, 512);
    ctx.fillStyle = "#ff5a1f";
    ctx.font = `800 64px ${font}`;
    ctx.fillText(`${n} · ${kicker.toUpperCase()}`, 16, 76);
    ctx.fillStyle = "#f4f1ea";
    ctx.font = `900 170px ${font}`;
    wrap(ctx, line.toUpperCase(), 1000).forEach((l, i) => ctx.fillText(l, 10, 250 + i * 160));
  });
  if (!tex) return null;
  return (
    <mesh position={position} rotation={[0, rotY, 0]}>
      <planeGeometry args={[3.2, 1.6]} />
      <meshStandardMaterial map={tex} transparent roughness={0.8} emissive="#ffffff" emissiveMap={tex} emissiveIntensity={0.25} />
    </mesh>
  );
}

function Mirror({ m, position, rotY }: { m: Mats; position: [number, number, number]; rotY: number }) {
  const [w, h] = [2.6, 2.6];
  return (
    <group position={position} rotation={[0, rotY, 0]}>
      <mesh material={m.mirror}>
        <planeGeometry args={[w, h]} />
      </mesh>
      {[[0, h / 2, w + 0.1, 0.05], [0, -h / 2, w + 0.1, 0.05], [-w / 2, 0, 0.05, h], [w / 2, 0, 0.05, h]].map(([x, y, bw, bh], i) => (
        <mesh key={i} material={m.copper} position={[x, y, 0.02]}>
          <boxGeometry args={[bw, bh, 0.04]} />
        </mesh>
      ))}
    </group>
  );
}

function Chandelier({ m, z }: { m: Mats; z: number }) {
  const bulbs = Array.from({ length: 10 }, (_, i) => (i / 10) * Math.PI * 2);
  return (
    <group position={[0, ROOM_H - 0.75, z]}>
      <mesh material={m.copper} position={[0, 0.4, 0]}>
        <cylinderGeometry args={[0.012, 0.012, 0.8, 8]} />
      </mesh>
      <mesh material={m.copper} rotation={[Math.PI / 2, 0, 0]}>
        <torusGeometry args={[0.55, 0.02, 8, 48]} />
      </mesh>
      <mesh material={m.copper} position={[0, -0.18, 0]} rotation={[Math.PI / 2, 0, 0]}>
        <torusGeometry args={[0.32, 0.016, 8, 40]} />
      </mesh>
      {bulbs.map((a) => (
        <mesh key={a} material={m.glow} position={[Math.cos(a) * 0.55, 0.06, Math.sin(a) * 0.55]}>
          <sphereGeometry args={[0.045, 10, 8]} />
        </mesh>
      ))}
      <pointLight intensity={7} distance={10} decay={1.5} color="#ffd29a" />
    </group>
  );
}

function Floor() {
  const tex = useMemo(() => {
    const c = document.createElement("canvas");
    c.width = c.height = 512;
    const ctx = c.getContext("2d")!;
    ctx.fillStyle = "#1d1e20";
    ctx.fillRect(0, 0, 512, 512);
    // faint marble veins, fixed pattern so every load looks the same
    const st = { seed: 11 };
    const rnd = () => (st.seed = (st.seed * 16807) % 2147483647) / 2147483647;
    ctx.lineWidth = 1.5;
    for (let i = 0; i < 14; i++) {
      ctx.strokeStyle = `rgba(255,255,255,${0.03 + rnd() * 0.05})`;
      ctx.beginPath();
      let x = rnd() * 512;
      let y = 0;
      ctx.moveTo(x, y);
      while (y < 512) {
        x += (rnd() - 0.5) * 60;
        y += 30 + rnd() * 40;
        ctx.lineTo(x, y);
      }
      ctx.stroke();
    }
    ctx.strokeStyle = "#2c2d30";
    ctx.lineWidth = 3;
    ctx.strokeRect(0, 0, 512, 512);
    const t = new THREE.CanvasTexture(c);
    t.wrapS = t.wrapT = THREE.RepeatWrapping;
    t.repeat.set(6, 13);
    t.colorSpace = THREE.SRGBColorSpace;
    t.anisotropy = 8;
    return t;
  }, []);
  return (
    <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0, -12.75]} receiveShadow>
      <planeGeometry args={[12, 25.5]} />
      <meshStandardMaterial map={tex} roughness={0.18} metalness={0.25} />
    </mesh>
  );
}

const MOTTOS = [
  { n: "01", kicker: "Warm up", line: "No excuses." },
  { n: "02", kicker: "Build strength", line: "Stronger every day." },
  { n: "03", kicker: "Go heavy", line: "Earn it." },
  { n: "04", kicker: "Cool down", line: "Recover like a champion." },
];

export function GrandRoom({ m }: { m: Mats }) {
  const back = useTextTexture(1024, 384, (ctx, font) => {
    ctx.clearRect(0, 0, 1024, 384);
    ctx.textAlign = "center";
    ctx.fillStyle = "#f4f1ea";
    ctx.font = `900 190px ${font}`;
    ctx.fillText("FITLOCKER", 512, 210);
    ctx.fillStyle = "#ff5a1f";
    ctx.font = `800 64px ${font}`;
    ctx.fillText("YOUR HOME. YOUR RULES.", 512, 320);
  });
  const pilasters = [-3.9, -8.85, -13.8, -18.65, -23.4];
  return (
    <group>
      <Floor />
      {/* walls, back wall and ceiling */}
      {[-1, 1].map((d) => (
        <group key={d}>
          <mesh position={[d * 6, ROOM_H / 2, -12.75]} rotation={[0, -d * (Math.PI / 2), 0]} material={m.darkWall} receiveShadow>
            <planeGeometry args={[25.5, ROOM_H]} />
          </mesh>
          {/* orange baseboard and cornice */}
          {[0.14, ROOM_H - 0.3].map((y) => (
            <mesh key={y} position={[d * 5.98, y, -12.75]} rotation={[0, -d * (Math.PI / 2), 0]} material={m.copper}>
              <planeGeometry args={[25.5, 0.05]} />
            </mesh>
          ))}
          {pilasters.map((z) => (
            <group key={z} position={[d * 5.9, 0, z]}>
              <mesh material={m.wrought} position={[0, ROOM_H / 2, 0]}>
                <boxGeometry args={[0.18, ROOM_H, 0.36]} />
              </mesh>
              <mesh material={m.copper} position={[-d * 0.1, ROOM_H - 0.55, 0]}>
                <boxGeometry args={[0.02, 0.06, 0.38]} />
              </mesh>
            </group>
          ))}
        </group>
      ))}
      <mesh position={[0, ROOM_H / 2, -25.5]} material={m.darkWall}>
        <planeGeometry args={[12, ROOM_H]} />
      </mesh>
      {back && (
        <mesh position={[0, 2.6, -25.48]}>
          <planeGeometry args={[6, 2.25]} />
          <meshStandardMaterial map={back} transparent emissive="#ffffff" emissiveMap={back} emissiveIntensity={0.3} />
        </mesh>
      )}
      <mesh position={[0, ROOM_H, -12.75]} rotation={[Math.PI / 2, 0, 0]}>
        <planeGeometry args={[12, 25.5]} />
        <meshStandardMaterial color="#111214" roughness={0.9} />
      </mesh>
      {/* a motto over each station, a mirror on the wall opposite */}
      {STATION.map((s, i) => {
        const left = s.pos[0] < 0;
        const x = left ? -5.96 : 5.96;
        return (
          <group key={i}>
            <Motto {...MOTTOS[i]} position={[x, 2.75, s.pos[2] - (left ? 1.5 : 0)]} rotY={left ? Math.PI / 2 : -Math.PI / 2} />
            <Mirror m={m} position={[-x * 0.998, 1.75, s.pos[2]]} rotY={left ? -Math.PI / 2 : Math.PI / 2} />
          </group>
        );
      })}
      {[-4, -11.5, -19].map((z) => (
        <Chandelier key={z} m={m} z={z} />
      ))}
      {/* red runner down the middle with orange edges */}
      <mesh material={m.carpet} rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.004, -12.25]} receiveShadow>
        <planeGeometry args={[1.7, 24.5]} />
      </mesh>
      {[-0.87, 0.87].map((x) => (
        <mesh key={x} material={m.copper} rotation={[-Math.PI / 2, 0, 0]} position={[x, 0.005, -12.25]}>
          <planeGeometry args={[0.05, 24.5]} />
        </mesh>
      ))}
    </group>
  );
}

function Lantern({ m, position }: { m: Mats; position: [number, number, number] }) {
  return (
    <group position={position}>
      <mesh material={m.wrought} position={[0, 0.05, 0]}>
        <boxGeometry args={[0.34, 0.1, 0.34]} />
      </mesh>
      <mesh material={m.glow} position={[0, 0.33, 0]}>
        <boxGeometry args={[0.22, 0.42, 0.22]} />
      </mesh>
      {[[-1, -1], [1, -1], [-1, 1], [1, 1]].map(([x, z], i) => (
        <mesh key={i} material={m.wrought} position={[x * 0.12, 0.33, z * 0.12]}>
          <boxGeometry args={[0.025, 0.46, 0.025]} />
        </mesh>
      ))}
      <mesh material={m.wrought} position={[0, 0.64, 0]} rotation={[0, Math.PI / 4, 0]}>
        <coneGeometry args={[0.24, 0.22, 4]} />
      </mesh>
      <mesh material={m.copper} position={[0, 0.8, 0]}>
        <sphereGeometry args={[0.04, 12, 10]} />
      </mesh>
      <pointLight position={[0, 0.33, 0.3]} intensity={5} distance={9} decay={1.4} color="#ffcf8a" />
    </group>
  );
}

function Topiary({ m, x }: { m: Mats; x: number }) {
  return (
    <group position={[x, 0, 1.9]}>
      <mesh material={m.stone} position={[0, 0.3, 0]} castShadow>
        <boxGeometry args={[0.6, 0.6, 0.6]} />
      </mesh>
      <mesh material={m.copper} position={[0, 0.61, 0]}>
        <boxGeometry args={[0.64, 0.03, 0.64]} />
      </mesh>
      <mesh position={[0, 1.05, 0]} castShadow>
        <sphereGeometry args={[0.42, 24, 18]} />
        <meshStandardMaterial color="#1f3b2b" roughness={0.9} />
      </mesh>
      <mesh position={[0, 1.6, 0]} castShadow>
        <sphereGeometry args={[0.26, 20, 14]} />
        <meshStandardMaterial color="#24432f" roughness={0.9} />
      </mesh>
    </group>
  );
}

export function GrandFacade({ m }: { m: Mats }) {
  const sign = useTextTexture(1024, 256, (ctx, font) => {
    ctx.clearRect(0, 0, 1024, 256);
    ctx.textAlign = "center";
    const g = ctx.createLinearGradient(0, 30, 0, 170);
    g.addColorStop(0, "#ffb27a");
    g.addColorStop(0.5, "#ff5a1f");
    g.addColorStop(1, "#c23c0c");
    ctx.fillStyle = g;
    ctx.font = `900 150px ${font}`;
    ctx.fillText("FITLOCKER", 512, 160);
    ctx.fillStyle = "#e8e3d8";
    ctx.font = `700 40px ${font}`;
    ctx.fillText("H O M E   G Y M   ·   E S T .   2 0 2 6", 512, 230);
  });
  const arch = useMemo(() => curve(Array.from({ length: 21 }, (_, i) => {
    const x = -2 + i * 0.2;
    return [x, archH(2 - Math.abs(x)) + 0.12] as [number, number];
  }), 0.1), []);
  return (
    <group>
      {/* dark stone wall, taller for the arch */}
      {[-1, 1].map((d) => (
        <mesh key={d} position={[d * 9.45, 3.2, 0]} material={m.darkWall}>
          <boxGeometry args={[13.1, 6.4, 0.3]} />
        </mesh>
      ))}
      <mesh position={[0, 5.35, 0]} material={m.darkWall}>
        <boxGeometry args={[5.8, 2.1, 0.3]} />
      </mesh>
      {/* stone pillars with lanterns */}
      {[-1, 1].map((d) => (
        <group key={d} position={[d * 2.45, 0, 0.1]}>
          <mesh material={m.stone} position={[0, 0.2, 0]} castShadow>
            <boxGeometry args={[1.05, 0.4, 0.85]} />
          </mesh>
          <mesh material={m.stone} position={[0, 2.25, 0]} castShadow>
            <boxGeometry args={[0.9, 3.7, 0.7]} />
          </mesh>
          {[1.2, 2.25, 3.3].map((y) => (
            <mesh key={y} material={m.copper} position={[0, y, 0.36]}>
              <boxGeometry args={[0.7, 0.03, 0.02]} />
            </mesh>
          ))}
          <mesh material={m.stone} position={[0, 4.2, 0]}>
            <boxGeometry args={[1.05, 0.2, 0.85]} />
          </mesh>
          <Lantern m={m} position={[0, 4.3, 0]} />
        </group>
      ))}
      {/* orange arch over the gate and the stone beam above it */}
      <mesh material={m.copper}>
        <tubeGeometry args={[arch, 60, 0.06, 10, false]} />
      </mesh>
      <mesh material={m.stone} position={[0, 4.45, 0.15]}>
        <boxGeometry args={[6.6, 0.3, 0.8]} />
      </mesh>
      <mesh material={m.copper} position={[0, 4.62, 0.15]}>
        <boxGeometry args={[6.6, 0.04, 0.82]} />
      </mesh>
      {sign && (
        <mesh position={[0, 5.4, 0.16]}>
          <planeGeometry args={[4.8, 1.2]} />
          <meshStandardMaterial map={sign} transparent emissive="#ffffff" emissiveMap={sign} emissiveIntensity={0.45} roughness={0.4} metalness={0.3} />
        </mesh>
      )}
      {/* wall sconces */}
      {[-4.3, 4.3].map((x) => (
        <mesh key={x} material={m.glow} position={[x, 2.9, 0.2]}>
          <boxGeometry args={[0.14, 0.55, 0.1]} />
        </mesh>
      ))}
      {/* steps, red carpet and planters */}
      <mesh material={m.stone} position={[0, 0.06, 0.6]} receiveShadow>
        <boxGeometry args={[6.4, 0.12, 0.6]} />
      </mesh>
      <mesh material={m.stone} position={[0, 0.03, 1.2]} receiveShadow>
        <boxGeometry args={[7.2, 0.06, 0.6]} />
      </mesh>
      <mesh material={m.carpet} rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.125, 0.6]}>
        <planeGeometry args={[1.7, 0.6]} />
      </mesh>
      <mesh material={m.carpet} rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.065, 1.2]}>
        <planeGeometry args={[1.7, 0.6]} />
      </mesh>
      <mesh material={m.carpet} rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.004, 6]} receiveShadow>
        <planeGeometry args={[1.7, 9.4]} />
      </mesh>
      {[-0.87, 0.87].map((x) => (
        <mesh key={x} material={m.copper} rotation={[-Math.PI / 2, 0, 0]} position={[x, 0.005, 6]}>
          <planeGeometry args={[0.05, 9.4]} />
        </mesh>
      ))}
      <Topiary m={m} x={-3.6} />
      <Topiary m={m} x={3.6} />
      {/* paving outside */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -0.01, 12]} receiveShadow>
        <planeGeometry args={[60, 24]} />
        <meshStandardMaterial color="#2e2d2b" roughness={0.85} />
      </mesh>
    </group>
  );
}

export function GrandGate({ m, side, angleRef }: { m: Mats; side: "left" | "right"; angleRef: React.RefObject<number> }) {
  const g = useRef<THREE.Group>(null);
  const crest = useTextTexture(512, 512, (ctx, font) => {
    ctx.fillStyle = "#1d1f20";
    ctx.beginPath();
    ctx.arc(256, 256, 256, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = "#ff5a1f";
    ctx.lineWidth = 14;
    ctx.beginPath();
    ctx.arc(256, 256, 226, 0, Math.PI * 2);
    ctx.stroke();
    // laurel leaves round the lower half
    ctx.fillStyle = "#ff7a45";
    for (const dir of [-1, 1]) {
      for (let i = 0; i < 9; i++) {
        const a = Math.PI / 2 + dir * (0.35 + i * 0.2);
        const x = 256 + Math.cos(a) * 180;
        const y = 256 + Math.sin(a) * 180;
        ctx.save();
        ctx.translate(x, y);
        ctx.rotate(a + (dir * Math.PI) / 2.6);
        ctx.beginPath();
        ctx.ellipse(0, 0, 26, 10, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
      }
    }
    ctx.fillStyle = "#f4f1ea";
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.font = `900 190px ${font}`;
    ctx.fillText("FL", 256, 250);
  });
  useFrame(() => {
    if (g.current) g.current.rotation.y = (side === "left" ? 1 : -1) * angleRef.current;
  });
  const bars = Array.from({ length: 7 }, (_, i) => 0.25 + i * 0.25);
  const topRail = useMemo(() => curve(Array.from({ length: 11 }, (_, i) => {
    const lx = 0.05 + i * 0.19;
    return [lx, archH(lx) - 0.35] as [number, number];
  })), []);
  const left = side === "left";
  return (
    <group ref={g} position={[left ? -2 : 2, 0, 0]}>
      {/* the right gate is the left one mirrored */}
      <group scale={[left ? 1 : -1, 1, 1]}>
        <mesh material={m.wrought} position={[0.05, 1.55, 0]} castShadow>
          <boxGeometry args={[0.1, 3.1, 0.09]} />
        </mesh>
        <mesh material={m.wrought} position={[1.95, archH(1.95) / 2, 0]} castShadow>
          <boxGeometry args={[0.1, archH(1.95), 0.09]} />
        </mesh>
        {[0.12, 0.95, 1.12].map((y) => (
          <mesh key={y} material={y === 0.12 ? m.wrought : m.copper} position={[1, y, 0]} castShadow>
            <boxGeometry args={[1.95, 0.06, 0.07]} />
          </mesh>
        ))}
        <mesh material={m.copper}>
          <tubeGeometry args={[topRail, 30, 0.03, 8, false]} />
        </mesh>
        {bars.map((lx) => {
          const h = archH(lx);
          return (
            <group key={lx}>
              <mesh material={m.wrought} position={[lx, h / 2, 0]} castShadow>
                <cylinderGeometry args={[0.022, 0.022, h, 10]} />
              </mesh>
              {/* spear tip */}
              <mesh material={m.copper} position={[lx, h + 0.08, 0]}>
                <coneGeometry args={[0.05, 0.18, 8]} />
              </mesh>
              <mesh material={m.copper} position={[lx, 1.6, 0]} rotation={[Math.PI / 2, 0, 0]}>
                <torusGeometry args={[0.035, 0.012, 6, 16]} />
              </mesh>
            </group>
          );
        })}
        {/* scrollwork in the lower panel */}
        {bars.slice(0, -1).map((lx, i) => (
          <mesh key={lx} material={m.copper} position={[lx + 0.125, 0.53, 0]} rotation={[0, 0, i % 2 ? Math.PI * 0.2 : Math.PI * 1.2]}>
            <torusGeometry args={[0.09, 0.011, 6, 24, Math.PI * 1.5]} />
          </mesh>
        ))}
      </group>
      {/* half of the round crest; it splits as the gates open */}
      {crest && (
        <group position={[left ? 2 : -2, 2.1, 0.06]}>
          <mesh>
            <circleGeometry args={[0.45, 48, left ? Math.PI / 2 : -Math.PI / 2, Math.PI]} />
            <meshStandardMaterial map={crest} side={THREE.DoubleSide} roughness={0.5} metalness={0.2} />
          </mesh>
          <mesh material={m.copper} position={[0, 0, 0.01]}>
            <ringGeometry args={[0.45, 0.5, 48, 1, left ? Math.PI / 2 : -Math.PI / 2, Math.PI]} />
          </mesh>
        </group>
      )}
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
  const h = ROOM_H - 0.05;
  return (
    <group>
      <primitive object={target} />
      <spotLight position={top} target={target} angle={0.42} penumbra={0.7} intensity={80} distance={10} decay={1.5} color="#ffd8a8" />
      <mesh position={[top[0], h / 2, top[2]]}>
        <coneGeometry args={[Math.tan(0.42) * h, h, 32, 1, true]} />
        <meshBasicMaterial color="#ffd8a8" transparent opacity={0.045} depthWrite={false} side={THREE.DoubleSide} blending={THREE.AdditiveBlending} />
      </mesh>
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
