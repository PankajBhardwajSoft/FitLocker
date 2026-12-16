"use client";

import type { Mats } from "./GymScene";

// Extra gym kit that makes the room feel used: platform, plate tree, cable machine, bottles, towels.

export function LiftingPlatform({ m }: { m: Mats }) {
  return (
    <group>
      <mesh material={m.rubber} position={[0, 0.02, 0]} receiveShadow>
        <boxGeometry args={[2.6, 0.04, 2.6]} />
      </mesh>
      <mesh position={[0, 0.042, 0]} receiveShadow>
        <boxGeometry args={[1.3, 0.005, 2.6]} />
        <meshStandardMaterial color="#b98a5a" roughness={0.7} />
      </mesh>
      <mesh material={m.signal} position={[0, 0.043, 1.29]}>
        <boxGeometry args={[2.6, 0.006, 0.03]} />
      </mesh>
    </group>
  );
}

export function PlateTree({ m }: { m: Mats }) {
  const pegs = [0.35, 0.75, 1.15];
  return (
    <group>
      <mesh material={m.iron} position={[0, 0.02, 0]}>
        <boxGeometry args={[0.6, 0.04, 0.6]} />
      </mesh>
      <mesh material={m.iron} position={[0, 0.7, 0]} castShadow>
        <boxGeometry args={[0.07, 1.4, 0.07]} />
      </mesh>
      {pegs.flatMap((y, i) =>
        [-1, 1].map((d) => (
          <group key={`${y}${d}`} position={[d * 0.12, y, 0]} rotation={[0, 0, Math.PI / 2]}>
            <mesh material={m.steel}>
              <cylinderGeometry args={[0.02, 0.02, 0.2, 8]} />
            </mesh>
            <mesh material={m.rubber} position={[0, -d * 0.03, 0]} castShadow>
              <cylinderGeometry args={[0.3 - i * 0.06, 0.3 - i * 0.06, 0.05, 32]} />
            </mesh>
            <mesh material={m.signal} position={[0, -d * 0.057, 0]} rotation={[d > 0 ? Math.PI : 0, 0, 0]}>
              <ringGeometry args={[(0.3 - i * 0.06) * 0.5, (0.3 - i * 0.06) * 0.56, 32]} />
            </mesh>
          </group>
        )),
      )}
    </group>
  );
}

// Two-tower cable crossover with orange weight stacks.
export function CableMachine({ m }: { m: Mats }) {
  return (
    <group>
      {[-0.8, 0.8].map((x) => (
        <group key={x} position={[x, 0, 0]}>
          {[-0.12, 0.12].map((z) => (
            <mesh key={z} material={m.iron} position={[0, 1.1, z]} castShadow>
              <boxGeometry args={[0.07, 2.2, 0.07]} />
            </mesh>
          ))}
          <mesh material={m.signal} position={[0, 0.45, 0]} castShadow>
            <boxGeometry args={[0.18, 0.7, 0.16]} />
          </mesh>
          {Array.from({ length: 6 }, (_, i) => (
            <mesh key={i} material={m.graphite} position={[0, 0.15 + i * 0.12, 0.081]}>
              <boxGeometry args={[0.19, 0.01, 0.005]} />
            </mesh>
          ))}
          <mesh material={m.steel} position={[0, 1.8, 0.1]} rotation={[0, 0, Math.PI / 2]}>
            <cylinderGeometry args={[0.06, 0.06, 0.04, 16]} />
          </mesh>
          <mesh material={m.graphite} position={[0, 1.4, 0.16]}>
            <cylinderGeometry args={[0.004, 0.004, 0.8, 4]} />
          </mesh>
          <mesh material={m.iron} position={[0, 0.02, 0]}>
            <boxGeometry args={[0.2, 0.04, 0.7]} />
          </mesh>
        </group>
      ))}
      <mesh material={m.iron} position={[0, 2.2, 0]} castShadow>
        <boxGeometry args={[1.67, 0.07, 0.07]} />
      </mesh>
      <mesh material={m.steel} position={[0, 2.12, 0]} rotation={[0, 0, Math.PI / 2]}>
        <cylinderGeometry args={[0.016, 0.016, 1.5, 10]} />
      </mesh>
    </group>
  );
}

export function Bottle({ m, color = "#2f8a8f" }: { m: Mats; color?: string }) {
  return (
    <group>
      <mesh position={[0, 0.11, 0]} castShadow>
        <cylinderGeometry args={[0.035, 0.035, 0.22, 16]} />
        <meshStandardMaterial color={color} roughness={0.4} />
      </mesh>
      <mesh material={m.graphite} position={[0, 0.24, 0]}>
        <cylinderGeometry args={[0.025, 0.03, 0.04, 12]} />
      </mesh>
    </group>
  );
}

export function Towel({ color = "#f4f1ea" }: { color?: string }) {
  return (
    <mesh castShadow>
      <boxGeometry args={[0.32, 0.03, 0.5]} />
      <meshStandardMaterial color={color} roughness={1} />
    </mesh>
  );
}
