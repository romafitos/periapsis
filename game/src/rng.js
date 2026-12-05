// rng.js — seeded randomness and value noise. Nothing in PERIAPSIS calls
// Math.random: every star, crater and ridge comes from a seed, so the same
// seed always draws the same frame (the screenshots depend on it).

/** mulberry32: a small, fast 32-bit generator. Returns a function giving [0,1). */
export function makeRng(seed) {
  let a = seed >>> 0;
  return function next() {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/** Hash a string to a 32-bit seed, so names can seed their own worlds. */
export function hashString(text) {
  let h = 2166136261;
  for (let i = 0; i < text.length; i += 1) {
    h ^= text.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return h >>> 0;
}

/** A number in [lo, hi) from a generator. */
export function range(rng, lo, hi) {
  return lo + (hi - lo) * rng();
}

/** One element of a list, picked by a generator. */
export function pick(rng, list) {
  return list[Math.floor(rng() * list.length) % list.length];
}

/** Integer lattice hash for value noise. */
function lattice(seed, x) {
  let h = Math.imul(x ^ seed, 0x27d4eb2d);
  h ^= h >>> 15;
  h = Math.imul(h, 0x85ebca6b);
  h ^= h >>> 13;
  return (h >>> 0) / 4294967296;
}

/** Smooth 1-D value noise in [0,1): used for ridgelines and planet bands. */
export function noise1(seed, x) {
  const i = Math.floor(x);
  const f = x - i;
  const u = f * f * (3 - 2 * f);
  return lattice(seed, i) * (1 - u) + lattice(seed, i + 1) * u;
}

/** Fractal sum of noise1 octaves, normalised to [0,1). */
export function fbm1(seed, x, octaves = 4) {
  let sum = 0;
  let amp = 0.5;
  let norm = 0;
  let freq = 1;
  for (let o = 0; o < octaves; o += 1) {
    sum += amp * noise1(seed + o * 101, x * freq);
    norm += amp;
    amp *= 0.5;
    freq *= 2.03;
  }
  return sum / norm;
}
