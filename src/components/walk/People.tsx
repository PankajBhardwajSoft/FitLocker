"use client";

import { useFrame } from "@react-three/fiber";
import { useMemo, useRef } from "react";
import * as THREE from "three";

// Stylised, faceless mannequin figures that work out on a loop. Built from capsules, no models.

type J = Record<"root" | "hips" | "torso" | "head" | "lArm" | "lElbow" | "rArm" | "rElbow" | "lLeg" | "lKnee" | "rLeg" | "rKnee", THREE.Group | null>;
type Animate = (t: number, j: J) => void;

const skin = new THREE.MeshStandardMaterial({ color: "#8a8580", roughness: 0.6 });
const shirt = new THREE.MeshStandardMaterial({ color: "#ff5a1f", roughness: 0.7 });
const shorts = new THREE.MeshStandardMaterial({ color: "#1d1f20", roughness: 0.8 });
const shoe = new THREE.MeshStandardMaterial({ color: "#f4f1ea", roughness: 0.6 });

function Limb({ len, r, mat }: { len: number; r: number; mat: THREE.Material }) {
  return (
    <mesh material={mat} position={[0, -len / 2, 0]} castShadow>
      <capsuleGeometry args={[r, len - 2 * r, 4, 10]} />
    </mesh>
  );
}

function Figure({ animate, activeRef, hands, phase }: { animate: Animate; activeRef: React.RefObject<boolean>; hands?: React.ReactNode; phase: number }) {
  const root = useRef<THREE.Group>(null);
  const hips = useRef<THREE.Group>(null);
  const torso = useRef<THREE.Group>(null);
  const head = useRef<THREE.Group>(null);
  const lArm = useRef<THREE.Group>(null);
  const lElbow = useRef<THREE.Group>(null);
  const rArm = useRef<THREE.Group>(null);
  const rElbow = useRef<THREE.Group>(null);
  const lLeg = useRef<THREE.Group>(null);
  const lKnee = useRef<THREE.Group>(null);
  const rLeg = useRef<THREE.Group>(null);
  const rKnee = useRef<THREE.Group>(null);
  useFrame((state) => {
    if (!activeRef.current) return;
    animate(state.clock.elapsedTime + phase, {
      root: root.current, hips: hips.current, torso: torso.current, head: head.current,
      lArm: lArm.current, lElbow: lElbow.current, rArm: rArm.current, rElbow: rElbow.current,
      lLeg: lLeg.current, lKnee: lKnee.current, rLeg: rLeg.current, rKnee: rKnee.current,
    });
    state.invalidate(); // keep animating while the walk-through is on screen
  });
  const arm = (side: 1 | -1) => (
    <group ref={side < 0 ? lArm : rArm} position={[side * 0.21, 0.46, 0]}>
      <Limb len={0.29} r={0.045} mat={skin} />
      <group ref={side < 0 ? lElbow : rElbow} position={[0, -0.29, 0]}>
        <Limb len={0.27} r={0.04} mat={skin} />
        <group position={[0, -0.29, 0]}>{hands}</group>
      </group>
    </group>
  );
  const leg = (side: 1 | -1) => (
    <group ref={side < 0 ? lLeg : rLeg} position={[side * 0.1, 0, 0]}>
      <Limb len={0.44} r={0.065} mat={shorts} />
      <group ref={side < 0 ? lKnee : rKnee} position={[0, -0.44, 0]}>
        <Limb len={0.43} r={0.05} mat={skin} />
        <mesh material={shoe} position={[0, -0.45, 0.05]} castShadow>
          <boxGeometry args={[0.1, 0.07, 0.25]} />
        </mesh>
      </group>
    </group>
  );
  return (
    <group ref={root}>
      <group ref={hips} position={[0, 0.93, 0]}>
        <mesh material={shorts} castShadow>
          <capsuleGeometry args={[0.13, 0.08, 4, 10]} />
        </mesh>
        <group ref={torso} position={[0, 0.06, 0]}>
          <mesh material={shirt} position={[0, 0.25, 0]} castShadow>
            <capsuleGeometry args={[0.16, 0.3, 4, 12]} />
          </mesh>
          <group ref={head} position={[0, 0.62, 0]}>
            <mesh material={skin} position={[0, -0.06, 0]}>
              <cylinderGeometry args={[0.045, 0.05, 0.1, 10]} />
            </mesh>
            <mesh material={skin} position={[0, 0.07, 0]} castShadow>
              <sphereGeometry args={[0.11, 18, 14]} />
            </mesh>
          </group>
          {arm(-1)}
          {arm(1)}
        </group>
        {leg(-1)}
        {leg(1)}
      </group>
    </group>
  );
}

const rx = (g: THREE.Group | null, a: number) => {
  if (g) g.rotation.x = a;
};

// Jogging: legs and arms swing in opposite pairs, with a small bounce.
const jog: Animate = (t, j) => {
  const p = t * 2 * Math.PI * 1.4;
  const s = Math.sin(p);
  rx(j.lLeg, -0.6 * s);
  rx(j.rLeg, 0.6 * s);
  rx(j.lKnee, 0.25 + 0.7 * Math.max(0, Math.sin(p + 1.6)));
  rx(j.rKnee, 0.25 + 0.7 * Math.max(0, Math.sin(p + 1.6 + Math.PI)));
  rx(j.lArm, 0.55 * s);
  rx(j.rArm, -0.55 * s);
  rx(j.lElbow, -1.4);
  rx(j.rElbow, -1.4);
  rx(j.torso, 0.12);
  if (j.hips) j.hips.position.y = 0.93 + 0.035 * Math.abs(Math.sin(p));
};

// Alternating dumbbell curls.
const curl: Animate = (t, j) => {
  const p = t * 2 * Math.PI * 0.45;
  const l = 0.5 - 0.5 * Math.cos(p);
  const r = 0.5 - 0.5 * Math.cos(p + Math.PI);
  rx(j.lArm, -0.1);
  rx(j.rArm, -0.1);
  rx(j.lElbow, -0.15 - 2.0 * l);
  rx(j.rElbow, -0.15 - 2.0 * r);
  if (j.lArm) j.lArm.rotation.z = -0.08;
  if (j.rArm) j.rArm.rotation.z = 0.08;
  if (j.lLeg) j.lLeg.rotation.z = 0.06;
  if (j.rLeg) j.rLeg.rotation.z = -0.06;
};

// Bodyweight squats with arms held forward.
const squat: Animate = (t, j) => {
  const k = 0.5 - 0.5 * Math.cos(t * 2 * Math.PI * 0.35);
  rx(j.lLeg, -1.35 * k);
  rx(j.rLeg, -1.35 * k);
  rx(j.lKnee, 2.1 * k);
  rx(j.rKnee, 2.1 * k);
  rx(j.torso, 0.55 * k);
  rx(j.lArm, -1.5);
  rx(j.rArm, -1.5);
  rx(j.lElbow, 0);
  rx(j.rElbow, 0);
  if (j.hips) j.hips.position.y = 0.93 - 0.4 * k;
};

// Seated forward fold on the mat, easing in and out.
const stretch: Animate = (t, j) => {
  const k = 0.5 - 0.5 * Math.cos(t * 2 * Math.PI * 0.18);
  rx(j.lLeg, -Math.PI / 2);
  rx(j.rLeg, -Math.PI / 2);
  rx(j.lKnee, 0);
  rx(j.rKnee, 0);
  rx(j.torso, 0.35 + 0.65 * k);
  rx(j.lArm, -1.2 - 0.6 * k);
  rx(j.rArm, -1.2 - 0.6 * k);
  rx(j.lElbow, 0);
  rx(j.rElbow, 0);
  if (j.hips) j.hips.position.y = 0.14;
};

function MiniDumbbell() {
  const iron = useMemo(() => new THREE.MeshStandardMaterial({ color: "#18191b", roughness: 0.7 }), []);
  return (
    <group rotation={[0, 0, Math.PI / 2]}>
      <mesh material={iron} position={[0, 0.07, 0]} rotation={[0, Math.PI / 6, 0]}>
        <cylinderGeometry args={[0.05, 0.05, 0.07, 6]} />
      </mesh>
      <mesh material={iron} position={[0, -0.07, 0]} rotation={[0, Math.PI / 6, 0]}>
        <cylinderGeometry args={[0.05, 0.05, 0.07, 6]} />
      </mesh>
    </group>
  );
}

export function Runner({ activeRef }: { activeRef: React.RefObject<boolean> }) {
  return <Figure animate={jog} phase={0} activeRef={activeRef} />;
}
export function Curler({ activeRef }: { activeRef: React.RefObject<boolean> }) {
  return <Figure animate={curl} phase={1.3} activeRef={activeRef} hands={<MiniDumbbell />} />;
}
export function Squatter({ activeRef }: { activeRef: React.RefObject<boolean> }) {
  return <Figure animate={squat} phase={2.1} activeRef={activeRef} />;
}
export function Stretcher({ activeRef }: { activeRef: React.RefObject<boolean> }) {
  return <Figure animate={stretch} phase={0.7} activeRef={activeRef} />;
}
