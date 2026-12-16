// One scroll timeline (0 to 1) shared by the 3D camera and the HTML panels.
export type V3 = [number, number, number];
export type Key = { t: number; pos: V3; look: V3 };

// Gate doors swing open between these two points.
export const DOORS: [number, number] = [0.03, 0.15];

// When each workout stop's panel is fully shown (same order as STOPS).
export const DWELL: [number, number][] = [
  [0.25, 0.31],
  [0.45, 0.51],
  [0.65, 0.71],
  [0.85, 1.01],
];

// Which side of the screen each stop's panel sits on (the equipment is on the other side).
export const PANEL_SIDE: ("left" | "right")[] = ["right", "left", "right", "left"];

// Where each station stands in the room.
export const STATION: { pos: V3; rot: number }[] = [
  { pos: [-3.5, 0, -6.4], rot: 2.5 },
  { pos: [3.9, 0, -11.3], rot: -Math.PI / 2 },
  { pos: [-3.7, 0, -16.3], rot: Math.PI / 2 },
  { pos: [3.4, 0, -21], rot: -Math.PI / 2 - 0.15 },
];

// Camera at each stop: eye level, 3.6 m in from the station and a little nearer the gate,
// looking past it so the equipment sits on one side of the screen and the panel on the other.
function stationView(i: number, back: number): { pos: V3; look: V3 } {
  const [sx, , sz] = STATION[i].pos;
  const w = Math.sign(sx);
  return { pos: [sx - w * 3.7, 1.6, sz + 1.7 + back], look: [sx, i === 3 ? 1.15 : 1.45, sz - 0.9] };
}

// Camera path: each pair of keys around a stop is a slow drift while its panel is shown.
export const KEYS: Key[] = [
  { t: 0, pos: [-2.1, 1.9, 9.6], look: [-2.1, 2.7, 0] },
  { t: DOORS[0], pos: [-1.8, 1.85, 9.0], look: [-1.8, 2.6, 0] },
  { t: 0.14, pos: [0, 1.65, 3.4], look: [0, 1.6, -4] },
  { t: 0.19, pos: [0, 1.65, -0.8], look: [-1.2, 1.4, -6] },
  ...DWELL.flatMap(([a, b], i) => [
    { t: a, ...stationView(i, 0) },
    { t: Math.min(b, 1), ...stationView(i, 0.45) },
  ]),
];

export const clamp01 = (x: number) => Math.min(1, Math.max(0, x));
export const smooth = (a: number, b: number, x: number) => {
  const u = clamp01((x - a) / (b - a));
  return u * u * (3 - 2 * u);
};

// Camera position and look-at point for scroll progress p.
export function poseAt(p: number): { pos: V3; look: V3 } {
  let i = 0;
  while (i < KEYS.length - 2 && p > KEYS[i + 1].t) i++;
  const a = KEYS[i];
  const b = KEYS[i + 1];
  const e = smooth(a.t, b.t, p);
  const mix = (x: V3, y: V3): V3 => [x[0] + (y[0] - x[0]) * e, x[1] + (y[1] - x[1]) * e, x[2] + (y[2] - x[2]) * e];
  return { pos: mix(a.pos, b.pos), look: mix(a.look, b.look) };
}

// How visible stop i's panel is at progress p (fades in and out around its dwell).
export function panelOpacity(i: number, p: number) {
  const [a, b] = DWELL[i];
  return smooth(a - 0.05, a, p) * (1 - smooth(b, b + 0.05, p));
}
