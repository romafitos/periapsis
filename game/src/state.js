// state.js — the whole run in one object, and the moves between modes.
// Modes: title -> flight <-> surface, flight <-> relay, flight <-> map,
// any -> over. Every system keeps its own clock so its worlds keep moving.

import { SHIP, OXYGEN, SEED } from './config.js';
import { buildUniverse } from './universe.js';
import { railPosition, railVelocity, circularSpeed } from './orbits.js';

export const MODE = {
  TITLE: 'title',
  FLIGHT: 'flight',
  SURFACE: 'surface',
  RELAY: 'relay',
  MAP: 'map',
  OVER: 'over',
};

/** A fresh run, parked in orbit beside the Hearth relay. */
export function createGame(seed = SEED) {
  const game = {
    seed,
    mode: MODE.TITLE,
    universe: buildUniverse(),
    sysId: 'hearth',
    t: 0,
    runTime: 0,
    ship: {
      x: 0, y: 0, vx: 0, vy: 0, angle: 0,
      burning: false, turning: 0,
      fuel: SHIP.fuelMax, fuelMax: SHIP.fuelMax,
      hull: SHIP.hullMax, trail: [], hitFlash: 0,
    },
    oxygen: OXYGEN.max,
    chain: 0,
    burnSincePass: 0,
    carryData: 0,
    bankData: 0,
    bankTotal: 0,
    relicsCarried: [],
    relicsBanked: [],
    modules: {},
    log: [],
    popups: [],
    toast: null,
    scan: { active: false, t: 0, x: 0, y: 0, cooldown: 0 },
    hazardTick: 0,
    leads: [],
    map: { cursor: 0, options: [] },
    surface: null,
    relayMenu: { cursor: 0 },
    ending: null,
    stats: { jumps: 0, passes: 0, scans: 0, landings: 0, finds: 0, bestChain: 0, maxSpeed: 0, burnSeconds: 0, deltaVFree: 0, systems: 1 },
    prompt: '',
  };
  game.universe.hearth.visited = true;
  parkAtRelay(game);
  return game;
}

/** The live system the ship is in. */
export function currentSystem(game) {
  return game.universe[game.sysId];
}

/** Put the ship in a slow orbit beside the current relay. */
export function parkAtRelay(game) {
  const sys = currentSystem(game);
  const p = railPosition(sys.relay, game.t, { x: 0, y: 0 });
  const v = railVelocity(sys.relay, game.t, { x: 0, y: 0 });
  const ship = game.ship;
  const out = Math.hypot(p.x, p.y);
  ship.x = p.x + (p.x / out) * 60;
  ship.y = p.y + (p.y / out) * 60;
  ship.vx = v.x;
  ship.vy = v.y;
  ship.angle = Math.atan2(v.y, v.x);
  ship.trail.length = 0;
}

/** Arrive in a system from a lane: at the rim, heading in, on a curving path. */
export function arriveAt(game, sysId) {
  game.sysId = sysId;
  const sys = currentSystem(game);
  if (!sys.visited) game.stats.systems += 1;
  sys.visited = true;
  const ship = game.ship;
  const d = sys.outer * 1.05;
  const a = -2.2;
  ship.x = Math.cos(a) * d;
  ship.y = Math.sin(a) * d;
  const s = circularSpeed(sys.def.mass, d) * 0.82;
  ship.vx = -Math.sin(a) * s - Math.cos(a) * 18;
  ship.vy = Math.cos(a) * s - Math.sin(a) * 18;
  ship.angle = Math.atan2(ship.vy, ship.vx);
  ship.trail.length = 0;
  game.chain = 0;
  game.burnSincePass = 0;
}

/** Show a short message across the top of the screen. */
export function toast(game, text, color, seconds = 2.6) {
  game.toast = { text, color: color || '#eaf2ff', time: seconds, total: seconds };
}

/** A label that rises from a point in the world and fades. */
export function popup(game, x, y, text, color) {
  game.popups.push({ x, y, text, color: color || '#eaf2ff', age: 0 });
  if (game.popups.length > 14) game.popups.shift();
}

/** Has the ship bought this module? */
export function hasModule(game, id) {
  return !!game.modules[id];
}

/** Age the rising labels and the toast by one step. */
export function tickEffects(game, dt) {
  for (const p of game.popups) p.age += dt;
  while (game.popups.length && game.popups[0].age > 4) game.popups.shift();
  if (game.toast) {
    game.toast.time -= dt;
    if (game.toast.time <= 0) game.toast = null;
  }
}
