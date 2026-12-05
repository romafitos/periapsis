// surface.js — on the ground. The lander sets down on a pad; the rover
// drives out to the two survey sites (hold E to survey), and must drive back
// to the lander to lift off. Oxygen drains twice as fast down here, and the
// coast chain you landed with multiplies everything you find.

import { SURFACE, OXYGEN } from './config.js';
import { SITE_KINDS, relicFor } from './data/sites.js';
import { railPosition, railVelocity, circularSpeed } from './orbits.js';
import { makeTerrain, groundAt, slopeAt } from './terrain.js';
import { currentSystem, hasModule, toast, MODE } from './state.js';
import { chainMultiplier } from './slingshot.js';
import { addEntry } from './logbook.js';
import { playLand, playFind, setEngine } from './audio.js';
import { addLead, endRun } from './rules.js';

/** Set down on a world and switch to the surface. */
export function beginLanding(game, body) {
  const terrain = makeTerrain(body.world);
  game.surface = {
    body,
    terrain,
    rover: { x: terrain.lander + 50, y: groundAt(terrain, terrain.lander + 50) - 12, vx: 0, vy: 0, tilt: 0, wheel: 0 },
    sites: body.sites.map((site, i) => ({ site, x: terrain.spots[i], progress: site.done ? 1 : 0 })),
    mult: chainMultiplier(game),
    time: 0,
    card: null,
    camera: terrain.lander - 300,
  };
  body.visited = true;
  game.stats.landings += 1;
  game.mode = MODE.SURFACE;
  setEngine(false);
  playLand();
  toast(game, 'TOUCHDOWN ' + body.name + ' — CHAIN x' + game.surface.mult + ' LOCKED FOR THIS LANDING', '#9cff6b');
}

/** Gravity on this surface, scaled from the world's pull. */
function surfaceGravity(body) {
  return 120 + body.r * 2.2;
}

/** One fixed step on the ground. */
export function updateSurface(game, input, dt) {
  const s = game.surface;
  const sys = currentSystem(game);
  const rover = s.rover;
  const terrain = s.terrain;
  game.t += dt;
  game.runTime += dt;
  s.time += dt;

  const drive = (input.right ? 1 : 0) - (input.left ? 1 : 0);
  rover.vx += drive * SURFACE.roverAccel * dt;
  rover.vx *= drive === 0 ? 1 - 2.2 * dt : 1;
  rover.vx = Math.max(-SURFACE.roverMax, Math.min(SURFACE.roverMax, rover.vx));
  rover.x = Math.max(40, Math.min(SURFACE.width - 40, rover.x + rover.vx * dt));
  const ground = groundAt(terrain, rover.x) - 12;
  rover.vy += surfaceGravity(s.body) * dt;
  rover.y += rover.vy * dt;
  if (rover.y >= ground) {
    // Wheels on the ground: ride the terrain, no launch off crests.
    rover.y = ground;
    rover.vy = 0;
  }
  const slope = Math.max(-0.45, Math.min(0.45, slopeAt(terrain, rover.x)));
  rover.tilt += (slope - rover.tilt) * Math.min(1, dt * 10);
  rover.wheel += rover.vx * dt / 9;
  s.camera += (rover.x - 520 - s.camera) * Math.min(1, dt * 4);
  s.camera = Math.max(0, Math.min(SURFACE.width - 1280, s.camera));

  // Survey: hold E at a site.
  for (const spot of s.sites) {
    if (spot.site.done) continue;
    const near = Math.abs(rover.x - spot.x) < 46;
    if (near && input.useHeld) {
      spot.progress = Math.min(1, spot.progress + dt / SURFACE.surveyTime);
      if (spot.progress >= 1) completeSurvey(game, sys, spot);
    } else if (!near) {
      spot.progress = Math.max(0, spot.progress - dt * 0.5);
    }
  }
  if (s.card) {
    s.card.time -= dt;
    if (s.card.time <= 0) s.card = null;
  }

  game.oxygen -= OXYGEN.surfaceDrain * (hasModule(game, 'lung') ? 0.7 : 1) * dt;
  if (game.oxygen <= 0) {
    game.oxygen = 0;
    endRun(game, 'dark', {});
    return;
  }
  if (input.pressed.has('land') || input.pressed.has('back')) {
    if (Math.abs(rover.x - terrain.lander) < SURFACE.liftRange) liftOff(game);
    else toast(game, 'DRIVE BACK TO THE LANDER TO LIFT OFF  (' + Math.round(Math.abs(rover.x - terrain.lander) / 10) + ' m)', '#ffb347');
  }
}

/** A site is surveyed: log it at the landing's chain. */
function completeSurvey(game, sys, spot) {
  const s = game.surface;
  const kind = SITE_KINDS[spot.site.kind];
  spot.site.done = true;
  const relic = spot.site.kind === 'relic' ? relicFor(s.body.name) : null;
  const entry = addEntry(game, {
    kind: spot.site.kind,
    title: relic ? relic.name : kind.label + ' · ' + s.body.name,
    sub: relic ? relic.line : kind.line,
    sys: sys.def.id,
    base: kind.base,
    tier: sys.def.tier,
    mult: s.mult,
    relic: !!relic,
  });
  s.card = { title: entry.title, label: relic ? 'RELIC FOUND' : kind.label + ' SURVEYED', line: entry.sub, value: entry.value, mult: s.mult, tier: sys.def.tier, base: kind.base, color: kind.color, time: 3.6, relic: !!relic };
  playFind(!!relic);
  if (spot.site.kind === 'signal') addLead(game);
}

/** Back to orbit, two radii up, moving with the world. */
export function liftOff(game) {
  const s = game.surface;
  const b = s.body;
  const p = railPosition(b, game.t, { x: 0, y: 0 });
  const v = railVelocity(b, game.t, { x: 0, y: 0 });
  const out = Math.hypot(p.x, p.y) || 1;
  const ux = p.x / out;
  const uy = p.y / out;
  const d = b.r * 2.2;
  const sp = circularSpeed(b.gm, d);
  const ship = game.ship;
  ship.x = p.x + ux * d;
  ship.y = p.y + uy * d;
  ship.vx = v.x - uy * sp;
  ship.vy = v.y + ux * sp;
  ship.angle = Math.atan2(ship.vy - v.y, ship.vx - v.x);
  ship.trail.length = 0;
  game.surface = null;
  game.mode = MODE.FLIGHT;
  game.chain = 0;
  game.burnSincePass = 0;
  toast(game, 'LIFT-OFF ' + b.name + ' — CHAIN RESETS, FIND A PASS', '#5fe3ff');
}
