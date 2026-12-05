// data/sites.js — what a survey site can be, what it pays, and the 12 relics.
// A site's value = base x system tier x the coast chain held when you landed.

export const SITE_KINDS = {
  relic: { label: 'RELIC', base: 150, color: '#ffd46b', line: 'An object no one in the lanes has made.' },
  wreck: { label: 'WRECK', base: 70, color: '#ff8a5c', line: 'A hull, a name plate, a last log.' },
  cave: { label: 'CAVE', base: 55, color: '#9fb4ff', line: 'Dark, deep and dry.' },
  geyser: { label: 'GEYSER', base: 45, color: '#7ff0ff', line: 'Vents on a timer you can read.' },
  fossil: { label: 'FOSSIL', base: 80, color: '#f4e1b0', line: 'Something lived here and left its shape.' },
  ore: { label: 'ORE VEIN', base: 40, color: '#c9a36b', line: 'Metal close to the surface.' },
  spire: { label: 'SPIRE', base: 60, color: '#d8b8ff', line: 'A tower grown, not built.' },
  signal: { label: 'SIGNAL', base: 65, color: '#9cff6b', line: 'A transmitter, still on.' },
};

/** The 12 relics, in the order their worlds appear in data/worlds.js. */
export const RELICS = [
  { name: 'THE GLASS COMPASS', world: 'GLASSWATER', line: 'Points at the next relic, never north.' },
  { name: 'THE HOLLOW KEY', world: 'WICKHOLLOW', line: 'Fits the door no one built.' },
  { name: 'THE NOON LENS', world: 'NOONSTONE', line: 'Focuses starlight into a map.' },
  { name: 'THE HALF MASK', world: 'HALFLIGHT', line: 'One side warm, one side frozen.' },
  { name: 'THE BONE ENGINE', world: 'BONEFIELD', line: 'A drive made of something grown.' },
  { name: 'THE GRAVE BELL', world: 'GRAVEGLASS', line: 'Rings once for every ship lost here.' },
  { name: 'THE SWEEP CROWN', world: 'SWEEPLIGHT', line: 'Lights up when the beam crosses.' },
  { name: 'THE TIDE STONE', world: 'TIDECALL', line: 'Heavy only when the beam is up.' },
  { name: 'THE CROWN SHARD', world: 'CROWNSHARD', line: 'A piece of a world, cut clean.' },
  { name: 'THE ASH THRONE SEAL', world: 'THRONE ASH', line: 'Stamped with eight stars and one gap.' },
  { name: 'THE FLARE HEART', world: 'FLARESIDE', line: 'Warm. Beating. Not alive.' },
  { name: 'THE FAR LIGHT', world: 'FARWATCH', line: 'Someone left it on for whoever came last.' },
];

/** Relic record for a world name, or null. */
export function relicFor(worldName) {
  for (const r of RELICS) if (r.world === worldName) return r;
  return null;
}
