// terrain.js — a world's surface as a heightline plus props. Every world
// seeds its own ground from its name, and its kind sets the shape: jagged
// crystal, rolling jungle, flat ash, cracked lava, smooth ice, sea shelves.

import { SURFACE } from './config.js';
import { hashString, makeRng, fbm1, range } from './rng.js';

const CELL = 8;

/** Shape parameters per world kind: roughness, height, ridge sharpness. */
const SHAPES = {
  rock: { amp: 150, freq: 0.0024, sharp: 0.3, base: 470 },
  ice: { amp: 110, freq: 0.0016, sharp: 0.1, base: 490 },
  ocean: { amp: 70, freq: 0.0018, sharp: 0.0, base: 520 },
  lava: { amp: 130, freq: 0.003, sharp: 0.5, base: 480 },
  jungle: { amp: 120, freq: 0.002, sharp: 0.05, base: 480 },
  crystal: { amp: 170, freq: 0.0032, sharp: 0.8, base: 470 },
  ash: { amp: 80, freq: 0.0014, sharp: 0.15, base: 500 },
};

/** Build the surface of a world: heights, site spots, props and sky seeds. */
export function makeTerrain(world) {
  const seed = hashString(world.name);
  const shape = SHAPES[world.kind] || SHAPES.rock;
  const n = Math.ceil(SURFACE.width / CELL) + 2;
  const heights = new Float32Array(n);
  for (let i = 0; i < n; i += 1) {
    const x = i * CELL;
    let v = fbm1(seed, x * shape.freq, 5) - 0.5;
    if (shape.sharp > 0) v = v * (1 - shape.sharp) + Math.sign(v) * Math.abs(v) ** 0.6 * shape.sharp;
    heights[i] = shape.base - v * shape.amp * 2;
  }
  // Flatten pads for the lander and the two sites so they read as places.
  const rng = makeRng(seed ^ 0x9e3779b9);
  const lander = 320;
  const spots = [Math.round(range(rng, 1050, 1500)), Math.round(range(rng, 2500, 3200))];
  for (const x of [lander, ...spots]) flatten(heights, x, 90);
  const props = [];
  for (let i = 0; i < 70; i += 1) {
    props.push({ x: range(rng, 0, SURFACE.width), s: range(rng, 0.5, 1.4), v: rng() });
  }
  const far = [];
  for (let i = 0; i < 40; i += 1) far.push(range(rng, 0, 1));
  return { seed, heights, lander, spots, props, far, kind: world.kind };
}

function flatten(heights, x, half) {
  const c = Math.round(x / CELL);
  const h = Math.round(half / CELL);
  const level = heights[Math.max(0, Math.min(heights.length - 1, c))];
  for (let i = c - h; i <= c + h; i += 1) {
    if (i < 0 || i >= heights.length) continue;
    const edge = Math.abs(i - c) / h;
    const w = edge < 0.6 ? 1 : 1 - (edge - 0.6) / 0.4;
    heights[i] = heights[i] * (1 - w) + level * w;
  }
}

/** Ground height at x (linear between cells). */
export function groundAt(terrain, x) {
  const f = Math.max(0, Math.min(terrain.heights.length - 2, x / CELL));
  const i = Math.floor(f);
  const t = f - i;
  return terrain.heights[i] * (1 - t) + terrain.heights[i + 1] * t;
}

/** Slope angle of the ground at x, for tilting the rover. */
export function slopeAt(terrain, x) {
  return Math.atan2(groundAt(terrain, x + 12) - groundAt(terrain, x - 12), 24);
}
