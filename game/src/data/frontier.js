// data/frontier.js — grows the 16 frontier systems around the 8 charted ones:
// seeded, so every run gets the same galaxy. Each frontier system is a real
// place: 4 worlds on rails (one gas giant to slingshot), 6 survey sites,
// 2 anomalies and lanes to its 2 nearest neighbours.

import { makeRng, hashString, range, pick } from '../rng.js';

export const FRONTIER_COUNT = 16;
export const FRONTIER = { systems: [], lanes: [], worlds: [], anomalies: [] };

const STARS = ['yellow', 'orange', 'red', 'white', 'blue', 'cyan', 'violet', 'deepred'];
const SOLID = ['rock', 'ice', 'ocean', 'lava', 'jungle', 'crystal', 'ash'];
const SITES = ['wreck', 'cave', 'geyser', 'fossil', 'ore', 'spire', 'signal'];
const FLYBYS = ['derelict', 'comet', 'storm', 'echo'];
const HEADS = ['KAL', 'VOR', 'SEL', 'DRAV', 'MIR', 'TOL', 'QUAR', 'BRE', 'NYX', 'ORI', 'HAL', 'ZEN', 'CAR', 'LUM', 'PYR', 'SOL', 'TEM', 'VAS', 'IRO', 'ULM', 'GAR', 'FEN', 'ROW', 'AST'];
const TAILS = ['RIS', 'DUN', 'MERE', 'HOLT', 'GARD', 'WICK', 'SPAR', 'FELL', 'TARN', 'VALE', 'MOOR', 'STEAD', 'COMB', 'LOW', 'REST', 'HAVEN'];
const BLURBS = [
  'Uncharted until you scan it. Nobody has filed a find here.',
  'A quiet star with long orbits: cheap to coast, slow to leave.',
  'Lane beacons dead for a century. Bring oxygen.',
  'Survey drones went in and came back empty-handed. Or so they said.',
  'Its giant swings ships hard: the best free turn this side of the chart.',
  'Old mining claims, never worked. The ore is still in the ground.',
];
const DESCS = {
  rock: 'Cratered and quiet; the old claims are still staked.',
  ice: 'A shell of ice over something warmer.',
  ocean: 'Storms the size of continents.',
  lava: 'The night side glows.',
  jungle: 'Green to the poles; landing is a gamble.',
  crystal: 'It rings when the lander touches down.',
  ash: 'Grey dunes over a buried city.',
  gas: 'A giant to bend your course around for free.',
};

/** Fill FRONTIER once from the charted systems' map positions. */
export function growFrontier(base) {
  if (FRONTIER.systems.length) return FRONTIER;
  const rng = makeRng(hashString('periapsis-frontier'));
  const placed = base.map((s) => ({ id: s.id, x: s.x, y: s.y }));
  const used = new Set();
  const name = () => {
    for (let k = 0; k < 40; k += 1) {
      const n = pick(rng, HEADS) + pick(rng, TAILS);
      if (!used.has(n)) { used.add(n); return n; }
    }
    return 'NAMELESS ' + used.size;
  };
  let tries = 0;
  while (FRONTIER.systems.length < FRONTIER_COUNT && tries < 4000) {
    tries += 1;
    const x = Math.round(range(rng, 30, 985));
    const y = Math.round(range(rng, 10, 520));
    if (placed.some((p) => Math.hypot(p.x - x, p.y - y) < 112)) continue;
    const id = 'f' + FRONTIER.systems.length;
    const tier = Math.max(2, Math.min(5, 1 + Math.floor((x - 60) / 210)));
    const def = { id, name: name(), tier, frontier: true, star: pick(rng, STARS), starRadius: Math.round(range(rng, 54, 90)),
      mass: Math.round(range(rng, 10, 20)) * 1e6, x, y, blurb: pick(rng, BLURBS) };
    FRONTIER.systems.push(def);
    placed.push({ id, x, y });
    growWorlds(rng, def, name);
    for (let a = 0; a < 2; a += 1) {
      FRONTIER.anomalies.push({ sys: id, kind: pick(rng, FLYBYS), dist: Math.round(range(rng, 480 + a * 500, 760 + a * 520)),
        angle: Math.round(range(rng, 0, 360)), radius: Math.round(range(rng, 50, 120)) });
    }
  }
  const lanes = new Set();
  for (const def of FRONTIER.systems) {
    const near = placed.filter((p) => p.id !== def.id)
      .sort((a, b) => Math.hypot(a.x - def.x, a.y - def.y) - Math.hypot(b.x - def.x, b.y - def.y));
    for (const n of near.slice(0, 2)) {
      const key = [def.id, n.id].sort().join('|');
      if (lanes.has(key)) continue;
      lanes.add(key);
      FRONTIER.lanes.push([n.id, def.id]);
    }
  }
  return FRONTIER;
}

function growWorlds(rng, def, name) {
  const orbits = [380, 680, 1000, 1340];
  for (let i = 0; i < 4; i += 1) {
    const gas = i === 2;
    const kind = gas ? 'gas' : pick(rng, SOLID);
    const sites = gas ? [] : [pick(rng, SITES), pick(rng, SITES)];
    FRONTIER.worlds.push({ name: name(), sys: def.id, kind, orbit: orbits[i] + Math.round(range(rng, -30, 40)),
      r: gas ? Math.round(range(rng, 82, 108)) : Math.round(range(rng, 28, 44)), phase: Math.round(range(rng, 0, 360)),
      ring: gas && rng() < 0.6, sites, desc: DESCS[kind] });
  }
}
