// flight.js — one step of flying a system: turn, burn, fall, pass, scan,
// fly through anomalies, take hazard damage, and offer the three actions a
// position allows: L to land, F to dock at the relay, J to take a lane.

import { SHIP, OXYGEN, JUMP, BANK, CHAIN } from './config.js';
import { ANOMALY_KINDS } from './data/anomalies.js';
import { railPosition, railVelocity } from './orbits.js';
import { integrate, collide } from './physics.js';
import { currentSystem, hasModule, toast, popup, MODE } from './state.js';
import { noteBurn, updatePasses, chainMultiplier } from './slingshot.js';
import { startScan, updateScan } from './scanner.js';
import { addEntry } from './logbook.js';
import { setEngine, playHit, playFind, playAlarm } from './audio.js';
import { beginLanding } from './surface.js';
import { openRelay } from './economy.js';
import { openMap } from './jump.js';
import { endRun } from './rules.js';

const scratch = { x: 0, y: 0, near: null, nearD: 0, starD: 0 };
const pos = { x: 0, y: 0 };
const vel = { x: 0, y: 0 };
const velOf = (b, t) => railVelocity(b, t, { x: 0, y: 0 });

/** Oxygen drain per second in flight with the current modules. */
export function flightDrain(game) {
  return OXYGEN.flightDrain * (hasModule(game, 'lung') ? 0.7 : 1);
}

/** What L would land on right now: { body, speed } or null. */
export function landingTarget(game, sys) {
  const ship = game.ship;
  for (const b of sys.bodies) {
    railPosition(b, game.t, pos);
    const d = Math.hypot(ship.x - pos.x, ship.y - pos.y);
    if (d < b.r * 2.1 + 24) {
      railVelocity(b, game.t, vel);
      return { body: b, speed: Math.hypot(ship.vx - vel.x, ship.vy - vel.y), d };
    }
  }
  return null;
}

/** Distance and relative speed to the relay. */
export function relayGap(game, sys) {
  railPosition(sys.relay, game.t, pos);
  railVelocity(sys.relay, game.t, vel);
  const ship = game.ship;
  return {
    d: Math.hypot(ship.x - pos.x, ship.y - pos.y),
    speed: Math.hypot(ship.vx - vel.x, ship.vy - vel.y),
    x: pos.x, y: pos.y,
  };
}

/** Is the lane drive armed (ship far enough from the star)? */
export function laneArmed(game, sys) {
  return Math.hypot(game.ship.x, game.ship.y) > sys.outer * JUMP.edgeFactor;
}

/** One fixed step of flight. */
export function updateFlight(game, input, dt) {
  const sys = currentSystem(game);
  const ship = game.ship;
  game.t += dt;
  game.runTime += dt;

  // Turn and burn.
  ship.turning = (input.right ? 1 : 0) - (input.left ? 1 : 0);
  ship.angle += ship.turning * SHIP.turn * dt;
  let ax = 0;
  let ay = 0;
  ship.burning = false;
  if ((input.up || input.brake) && ship.fuel > 0) {
    let dir = ship.angle;
    if (input.brake && !input.up) dir = Math.atan2(-ship.vy, -ship.vx);
    ax = Math.cos(dir) * SHIP.thrust;
    ay = Math.sin(dir) * SHIP.thrust;
    ship.fuel = Math.max(0, ship.fuel - SHIP.burnRate * dt);
    ship.burning = true;
    noteBurn(game, dt);
  }
  setEngine(ship.burning);

  integrate(ship, sys, game.t, dt, ax, ay, scratch);
  const speed = Math.hypot(ship.vx, ship.vy);
  game.stats.maxSpeed = Math.max(game.stats.maxSpeed, speed);
  ship.trail.push(ship.x, ship.y);
  if (ship.trail.length > SHIP.trailLength * 2) ship.trail.splice(0, 2);
  if (ship.hitFlash > 0) ship.hitFlash -= dt;

  // Impacts.
  const hit = collide(sys, game.t, ship, velOf);
  if (hit) {
    if (hit.star) {
      ship.hull = 0;
      endRun(game, 'wreck', { cause: 'in the corona of ' + sys.def.name });
      return;
    }
    handleImpact(game, hit);
    if (game.mode !== MODE.FLIGHT) return;
  }

  updatePasses(game, sys);
  if (input.pressed.has('scan')) startScan(game);
  updateScan(game, sys, dt);
  updateAnomalies(game, sys, dt);
  updateFlare(game, sys, dt);
  if (game.mode !== MODE.FLIGHT) return;

  // Oxygen is the clock.
  game.oxygen -= flightDrain(game) * dt;
  if (game.oxygen <= 15 && game.oxygen + flightDrain(game) * dt > 15) {
    toast(game, 'OXYGEN 15% — FIND A RELAY', '#ff5f6d');
    playAlarm();
  }
  if (game.oxygen <= 0) {
    game.oxygen = 0;
    endRun(game, 'dark', {});
    return;
  }

  // Context actions.
  const land = landingTarget(game, sys);
  const relay = relayGap(game, sys);
  game.prompt = '';
  if (relay.d < BANK.dockRange) {
    game.prompt = relay.speed <= BANK.dockSpeed ? 'F  DOCK AT RELAY — FILE ' + game.carryData + ' DATA' : 'RELAY: SLOW TO ' + BANK.dockSpeed + ' TO DOCK (' + Math.round(relay.speed) + ')';
    if (input.pressed.has('dock') && relay.speed <= BANK.dockSpeed) {
      openRelay(game);
      return;
    }
  } else if (land) {
    game.prompt = landPrompt(game, land);
    if (input.pressed.has('land')) tryLand(game, land);
    if (game.mode !== MODE.FLIGHT) return;
  } else if (laneArmed(game, sys)) {
    game.prompt = 'J  LANE DRIVE ARMED — OPEN THE GALAXY CHART';
  }
  if (input.pressed.has('jump') || input.pressed.has('map')) {
    openMap(game, laneArmed(game, sys));
  }
}

function landPrompt(game, land) {
  const b = land.body;
  if (!b.landable) return b.name + ' — NO SURFACE, USE IT FOR A PASS';
  if (b.kind === 'lava' && !hasModule(game, 'shield')) return b.name + ' — TOO HOT: NEEDS HEAT SHIELD';
  if (land.speed > SHIP.landSpeed) return 'L  LAND ' + b.name + ' — SLOW DOWN (' + Math.round(land.speed) + ' / ' + SHIP.landSpeed + ')';
  return 'L  LAND ON ' + b.name + ' — CHAIN x' + chainMultiplier(game) + ' RIDES DOWN WITH YOU';
}

function tryLand(game, land) {
  const b = land.body;
  if (!b.landable || land.speed > SHIP.landSpeed) return;
  if (b.kind === 'lava' && !hasModule(game, 'shield')) return;
  beginLanding(game, b);
}

/** Bounce off a world; crack the hull when the hit is hard. */
function handleImpact(game, hit) {
  const ship = game.ship;
  const b = hit.body;
  ship.x = hit.bx + hit.nx * (b.r + 2);
  ship.y = hit.by + hit.ny * (b.r + 2);
  const rvx = ship.vx - hit.bvx;
  const rvy = ship.vy - hit.bvy;
  const dot = rvx * hit.nx + rvy * hit.ny;
  ship.vx = hit.bvx + (rvx - 1.6 * dot * hit.nx) * 0.5;
  ship.vy = hit.bvy + (rvy - 1.6 * dot * hit.ny) * 0.5;
  if (hit.speed > SHIP.crashSpeed || !b.landable) {
    damage(game, 'against ' + b.name);
  } else {
    toast(game, 'SCRAPED ' + b.name + ' — LAND WITH L, DON\'T RAM', '#ffb347');
  }
}

/** Take one point of hull damage; the run ends at zero. */
export function damage(game, cause) {
  const ship = game.ship;
  if (ship.hitFlash > 0) return;
  ship.hull -= 1;
  ship.hitFlash = 1.2;
  playHit();
  if (game.chain > 0) {
    toast(game, 'HULL HIT — CHAIN LOST', '#ff5f6d');
    game.chain = 0;
  } else {
    toast(game, 'HULL HIT ' + cause.toUpperCase(), '#ff5f6d');
  }
  if (ship.hull <= 0) endRun(game, 'wreck', { cause });
}

/** Fly through revealed anomalies to log them; storms bite while inside. */
function updateAnomalies(game, sys, dt) {
  const ship = game.ship;
  for (const a of sys.anomalies) {
    const d = Math.hypot(ship.x - a.x, ship.y - a.y);
    if (d > a.radius) continue;
    const k = ANOMALY_KINDS[a.kind];
    if (k.hazard) {
      game.hazardTick += dt;
      if (game.hazardTick > 1.6) {
        game.hazardTick = 0;
        damage(game, 'in an ion storm');
        if (game.mode !== MODE.FLIGHT) return;
      }
    }
    if (a.revealed && !a.logged) {
      a.logged = true;
      const mult = chainMultiplier(game);
      const e = addEntry(game, { kind: a.kind, title: k.label + ' FLYBY', sub: sys.def.name, sys: sys.def.id, base: CHAIN.flybyValue * k.value, tier: sys.def.tier, mult });
      if (a.kind === 'comet') ship.fuel = Math.min(ship.fuelMax, ship.fuel + 20);
      if (a.kind === 'derelict') ship.fuel = Math.min(ship.fuelMax, ship.fuel + 14);
      if (a.kind === 'echo') game.oxygen = Math.min(OXYGEN.max, game.oxygen + 6);
      popup(game, a.x, a.y, '+' + e.value + ' DATA  (x' + mult + ')' + flybyBonus(a.kind), k.color);
      playFind(false);
    }
  }
}

function flybyBonus(kind) {
  if (kind === 'comet') return '  +20 FUEL';
  if (kind === 'derelict') return '  +14 FUEL SALVAGED';
  if (kind === 'echo') return '  +6% O2';
  return '';
}

/** Ninth Ember's flares scorch the inner orbit unless shielded. */
function updateFlare(game, sys, dt) {
  if (sys.def.id !== 'ember' || hasModule(game, 'shield')) return;
  const d = Math.hypot(game.ship.x, game.ship.y);
  if (d < 560) {
    game.hazardTick += dt;
    if (game.hazardTick > 2) {
      game.hazardTick = 0;
      damage(game, 'in a stellar flare');
    }
  }
}
