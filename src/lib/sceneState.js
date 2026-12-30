import { Color } from 'three';

/**
 * Mutable per-frame state shared between the DOM world (pointer, scroll,
 * mood) and the WebGL world (useFrame). Writing to it never triggers React
 * re-renders, which keeps the render loop cheap.
 */
export const sceneState = {
  // Raw pointer in NDC (-1..1), written by usePointerTracking
  mouse: { x: 0, y: 0 },
  // Smoothed copy lerped inside useFrame
  mouseSmooth: { x: 0, y: 0 },
  // 0..1 progress of the hero scrolling out of view
  scroll: 0,
  // Accent colour driven by the selected mood (cyan by default)
  moodColor: new Color('#00F0FF'),
  moodColorTarget: new Color('#00F0FF'),
  // 1 → 0 burst when a mood is picked (brightens particles briefly)
  moodBurst: 0,
  reduced: false,
  perf: { fps: 60, frames: 0 },
};

/* Where the neural lattice sits (world units). Desktop: right of the copy.
   Narrow screens: a smaller ornament tucked behind the top HUD. */
export const LATTICE = {
  desktop: { x: 2.6, y: 0.35, scale: 0.9 },
  mobile: { x: 0, y: 2.9, scale: 0.6 },
};

export const lerp = (a, b, t) => a + (b - a) * t;
export const clamp01 = (v) => Math.min(1, Math.max(0, v));
export const smoothstep = (e0, e1, x) => {
  const t = clamp01((x - e0) / (e1 - e0));
  return t * t * (3 - 2 * t);
};

/** Deterministic PRNG so the neural mesh looks identical on every load. */
export function mulberry32(seed) {
  let a = seed >>> 0;
  return function () {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}
