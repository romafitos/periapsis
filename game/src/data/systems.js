// data/systems.js — the 8 star systems and the 10 lanes between them.
// Tier is how far from home a system sits; deeper tiers pay more for every
// find (the map rewards going further). Map x/y place each system on the
// galaxy chart, which is 1000 x 560 units.

export const SYSTEMS = [
  { id: 'hearth', name: 'HEARTH', tier: 1, star: 'yellow', starRadius: 70, mass: 14e6, x: 120, y: 300,
    blurb: 'Home relay. Cheap oxygen, safe orbits, nothing left to find twice.' },
  { id: 'vesper', name: 'VESPER', tier: 1, star: 'orange', starRadius: 62, mass: 12e6, x: 300, y: 140,
    blurb: 'A ringed giant whose wake throws ships outward for free.' },
  { id: 'tallow', name: 'TALLOW', tier: 2, star: 'red', starRadius: 54, mass: 9e6, x: 320, y: 430,
    blurb: 'A dim red dwarf. Slow orbits, long coasts, cold finds.' },
  { id: 'meridian', name: 'MERIDIAN', tier: 2, star: 'white', starRadius: 66, mass: 16e6, x: 520, y: 250,
    blurb: 'Bright and busy: four worlds stacked close for a chain of passes.' },
  { id: 'ossuary', name: 'OSSUARY', tier: 3, star: 'blue', starRadius: 74, mass: 19e6, x: 600, y: 470,
    blurb: 'Wrecks everywhere. Something here kept the ones who came first.' },
  { id: 'lantern', name: 'LANTERN WAKE', tier: 3, star: 'cyan', starRadius: 60, mass: 13e6, x: 740, y: 120,
    blurb: 'A pulsar sweeps the lanes; its light shows what scans miss.' },
  { id: 'hollow', name: 'HOLLOW CROWN', tier: 4, star: 'violet', starRadius: 68, mass: 15e6, x: 860, y: 400,
    blurb: 'A crown of dead worlds around a violet star. Most relics end here.' },
  { id: 'ember', name: 'NINTH EMBER', tier: 4, star: 'deepred', starRadius: 92, mass: 22e6, x: 930, y: 210,
    blurb: 'A swollen giant star. Its flares reach the inner orbit.' },
];

/** Lanes are undirected; length comes from the map positions. */
export const LANES = [
  ['hearth', 'vesper'], ['hearth', 'tallow'], ['vesper', 'meridian'],
  ['tallow', 'meridian'], ['tallow', 'ossuary'], ['meridian', 'lantern'],
  ['ossuary', 'lantern'], ['ossuary', 'hollow'], ['lantern', 'ember'],
  ['hollow', 'ember'],
];

/** Star colours: core, glow and the tint its light gives to the frame. */
export const STAR_COLORS = {
  yellow: { core: '#fff6d0', glow: '#ffcf5a', tint: 'rgba(255,200,90,0.10)' },
  orange: { core: '#ffe3b8', glow: '#ff9a3c', tint: 'rgba(255,150,60,0.10)' },
  red: { core: '#ffc2a8', glow: '#ff5a3a', tint: 'rgba(255,90,60,0.09)' },
  white: { core: '#ffffff', glow: '#cfe4ff', tint: 'rgba(210,230,255,0.08)' },
  blue: { core: '#e6f1ff', glow: '#6aa8ff', tint: 'rgba(100,160,255,0.10)' },
  cyan: { core: '#e8ffff', glow: '#5fe3ff', tint: 'rgba(95,227,255,0.09)' },
  violet: { core: '#f1e6ff', glow: '#b07cff', tint: 'rgba(176,124,255,0.10)' },
  deepred: { core: '#ffd0b0', glow: '#ff4626', tint: 'rgba(255,70,40,0.12)' },
};

/** Look up a system by id. */
export function systemById(id) {
  for (let i = 0; i < SYSTEMS.length; i += 1) if (SYSTEMS[i].id === id) return SYSTEMS[i];
  return null;
}

/** Ids of the systems one lane away from `id`. */
export function neighbours(id) {
  const out = [];
  for (const [a, b] of LANES) {
    if (a === id) out.push(b);
    else if (b === id) out.push(a);
  }
  return out;
}

/** Map length of the lane between two systems (straight line on the chart). */
export function laneLength(a, b) {
  const sa = systemById(a);
  const sb = systemById(b);
  return Math.hypot(sa.x - sb.x, sa.y - sb.y);
}
