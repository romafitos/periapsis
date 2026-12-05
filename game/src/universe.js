// universe.js — turns the data tables into live systems: bodies on rails with
// their gravity, survey sites with their state, the relay station and the
// anomalies. Built once per run; each system keeps what you found in it.

import { SYSTEMS } from './data/systems.js';
import { worldsOf } from './data/worlds.js';
import { anomaliesOf } from './data/anomalies.js';
import { angularSpeed, worldGm } from './orbits.js';

const DEG = Math.PI / 180;

/** Build one system's live state from its table rows. */
function buildSystem(def) {
  const bodies = worldsOf(def.id).map((w) => ({
    world: w,
    name: w.name,
    kind: w.kind,
    orbit: w.orbit,
    r: w.r,
    gm: worldGm(w.kind, w.r),
    phase: w.phase * DEG,
    omega: angularSpeed(def.mass, w.orbit),
    landable: w.kind !== 'gas',
    sites: w.sites.map((kind, i) => ({ kind, index: i, done: false })),
    revealed: false,
    visited: false,
    pass: { inside: false, minD: Infinity, speedIn: 0, burnAtEntry: 0 },
  }));
  const relayOrbit = Math.round((bodies[0].orbit + bodies[1].orbit) / 2);
  const relay = {
    orbit: relayOrbit,
    phase: (bodies[0].phase + Math.PI * 0.85) % (Math.PI * 2),
    omega: angularSpeed(def.mass, relayOrbit),
  };
  const anomalies = anomaliesOf(def.id).map((a) => ({
    kind: a.kind,
    radius: a.radius,
    x: Math.cos(a.angle * DEG) * a.dist,
    y: Math.sin(a.angle * DEG) * a.dist,
    revealed: false,
    logged: false,
  }));
  const outer = bodies[bodies.length - 1].orbit;
  return { def, bodies, relay, anomalies, outer, visited: false, scans: 0 };
}

/** Every system of a fresh run, keyed by id. */
export function buildUniverse() {
  const out = {};
  for (const def of SYSTEMS) out[def.id] = buildSystem(def);
  return out;
}

/** Counts used by the self-test and the title line. */
export function universeCounts(universe) {
  let worlds = 0;
  let sites = 0;
  let relics = 0;
  let anomalies = 0;
  for (const id of Object.keys(universe)) {
    const s = universe[id];
    worlds += s.bodies.length;
    anomalies += s.anomalies.length;
    for (const b of s.bodies) {
      sites += b.sites.length;
      for (const site of b.sites) if (site.kind === 'relic') relics += 1;
    }
  }
  return { systems: Object.keys(universe).length, worlds, sites, relics, anomalies };
}
