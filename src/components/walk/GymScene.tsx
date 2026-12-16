"use client";

import { Canvas, useFrame, useThree, type RootState } from "@react-three/fiber";
import { useEffect, useMemo, useRef } from "react";
import * as THREE from "three";
import { RoomEnvironment } from "three/examples/jsm/environments/RoomEnvironment.js";
import { DOORS, STATION, poseAt, smooth } from "./timeline";
import { GrandFacade, GrandGate, GrandRoom, StationLights } from "./Grand";
import { Bottle, CableMachine, LiftingPlatform, PlateTree, Towel } from "./Kit";
import { Curler, Runner, Squatter, Stretcher } from "./People";

// Everything here is built from three.js shapes in the browser: no models or images are downloaded.

export type Mats = ReturnType<typeof makeMats>;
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
    // the grand look: polished orange metal trim, wrought iron, stone, a dark polished floor
    copper: std({ color: "#ff6a2a", metalness: 0.85, roughness: 0.28, emissive: "#ff5a1f", emissiveIntensity: 0.08 }),
    wrought: std({ color: "#141516", metalness: 0.75, roughness: 0.35 }),
    stone: std({ color: "#d9d2c3", roughness: 0.8 }),
    darkWall: std({ color: "#1b1c1e", roughness: 0.7 }),
    mirror: std({ color: "#b9c0c6", metalness: 1, roughness: 0.04 }),
    carpet: std({ color: "#5e1512", roughness: 1 }),
    glow: new THREE.MeshBasicMaterial({ color: "#ffd9a8" }),
    glass: new THREE.MeshPhysicalMaterial({ color: "#cfe3ea", metalness: 0, roughness: 0.04, transparent: true, opacity: 0.18, depthWrite: false, side: THREE.DoubleSide }),
  };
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
      <Kettlebell m={m} x={-0.75} z={0.5} />
      <Kettlebell m={m} x={-0.45} z={0.58} s={0.85} />
      <Kettlebell m={m} x={0.78} z={0.5} s={1.1} />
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

export default function GymScene({ progressRef, activeRef }: { progressRef: React.RefObject<number>; activeRef: React.RefObject<boolean> }) {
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
      <color attach="background" args={["#17181b"]} />
      <fog attach="fog" args={["#17181b", 26, 60]} />
      <hemisphereLight args={["#ffe8cc", "#202224", 0.55]} />
      <directionalLight
        position={[5, 9, 4]}
        intensity={0.9}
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
      <StationLights />
      <Rig progressRef={progressRef} doorRef={doorRef} />
      <GrandRoom m={m} />
      <GrandFacade m={m} />
      <GrandGate m={m} side="left" angleRef={doorRef} />
      <GrandGate m={m} side="right" angleRef={doorRef} />
      <group position={pos[0]} rotation={[0, rot[0], 0]}>
        <Treadmill m={m} />
        <group position={[0, 0.18, 0.3]} rotation={[0, Math.PI, 0]}>
          <Runner activeRef={activeRef} />
        </group>
        <group position={[0.65, 0, 0.9]}>
          <Bottle m={m} />
        </group>
      </group>
      <group position={[-4.6, 0, -8.4]} rotation={[0, 2.0, 0]}>
        <Bike m={m} />
      </group>
      <group position={[-5.3, 0, -11.3]} rotation={[0, Math.PI / 2, 0]}>
        <CableMachine m={m} />
      </group>
      <group position={pos[1]} rotation={[0, rot[1], 0]}>
        <DumbbellRack m={m} />
        <group position={[0.15, 0, 0.72]} rotation={[0, Math.PI, 0]}>
          <Curler activeRef={activeRef} />
        </group>
        <group position={[0.95, 0, 0.9]}>
          <Bottle m={m} color="#ff5a1f" />
        </group>
      </group>
      <group position={pos[2]} rotation={[0, rot[2], 0]}>
        <group position={[0, 0, -0.05]}>
          <LiftingPlatform m={m} />
        </group>
        <PowerRack m={m} />
        <group position={[0, 0, -0.1]}>
          <Squatter activeRef={activeRef} />
        </group>
        <group position={[-1.3, 0, -0.3]}>
          <PlateTree m={m} />
        </group>
        <group position={[0.02, 0.505, 1.35]}>
          <Towel />
        </group>
        <group position={[0.35, 0, 1.7]}>
          <Bottle m={m} />
        </group>
      </group>
      <group position={pos[3]} rotation={[0, rot[3], 0]}>
        <CoolDown m={m} />
        <group position={[0, 0.008, -0.6]}>
          <Stretcher activeRef={activeRef} />
        </group>
        <group position={[0.75, 0.016, 0.95]}>
          <Towel color="#ff5a1f" />
        </group>
      </group>
    </Canvas>
  );
}
