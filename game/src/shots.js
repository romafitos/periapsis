// shots.js — the four screenshot scenes behind ?shot=1..4. Each builds a
// run with the real rules: earlier finds are logged with addEntry and filed
// with fileAll, then the scene plays steps forward with scripted input
// (coast, scan, drive, survey) so the frame is what play really shows.
// Same code, same seed, same frame, every time.

import { createGame, MODE, arriveAt, tickEffects } from './state.js';
import { updateFlight } from './flight.js';
import { updateSurface, beginLanding } from './surface.js';
import { blankInput } from './input.js';
import { addEntry, fileAll } from './logbook.js';
import { railPosition, railVelocity } from './orbits.js';
import { startScan } from './scanner.js';
import { openMap } from './jump.js';
import { endRun, addLead } from './rules.js';
import { makeCamera } from './render/camera.js';
import { relicFor } from './data/sites.js';

const DT = 1 / 60;

/** Finds made before the scene starts, logged through the real logbook. */
function history(game, upto) {
  const past = [
    { kind: 'fossil', title: 'FOSSIL · MOTHERWELL', sys: 'hearth', base: 80, tier: 1, mult: 1 },
    { kind: 'comet', title: 'COMET FLYBY', sys: 'hearth', base: 30, tier: 1, mult: 2 },
    { kind: 'spire', title: 'SPIRE · FROSTLAMP', sys: 'hearth', base: 60, tier: 1, mult: 2 },
    { kind: 'wreck', title: 'WRECK · SALT MARROW', sys: 'vesper', base: 70, tier: 1, mult: 2 },
    { kind: 'echo', title: 'ECHO FLYBY', sys: 'vesper', base: 36, tier: 1, mult: 3 },
    { kind: 'relic', title: 'THE GLASS COMPASS', sys: 'vesper', base: 150, tier: 1, mult: 3, relic: true },
    { kind: 'fossil', title: 'FOSSIL · CLOVER REACH', sys: 'meridian', base: 80, tier: 2, mult: 3 },
    { kind: 'relic', title: 'THE NOON LENS', sys: 'meridian', base: 150, tier: 2, mult: 4, relic: true },
    { kind: 'storm', title: 'ION STORM FLYBY', sys: 'meridian', base: 54, tier: 2, mult: 2 },
    { kind: 'derelict', title: 'DERELICT FLYBY', sys: 'ossuary', base: 42, tier: 3, mult: 3 },
    { kind: 'wreck', title: 'WRECK · BONEFIELD', sys: 'ossuary', base: 70, tier: 3, mult: 4 },
    { kind: 'signal', title: 'SIGNAL · LAST HARBOR', sys: 'ossuary', base: 65, tier: 3, mult: 2 },
  ];
  for (let i = 0; i < Math.min(upto, past.length); i += 1) {
    addEntry(game, past[i]);
    if (i === 2 || i === 5 || i === 8) fileAll(game);
  }
  for (const id of ['hearth', 'vesper', 'meridian', 'ossuary']) {
    const sys = game.universe[id];
    if (upto > 3 || id === 'hearth') sys.visited = true;
  }
}

/** Mark the worlds behind logged finds as surveyed, so the map agrees with the log. */
function markDone(game, names) {
  for (const id of Object.keys(game.universe)) {
    for (const b of game.universe[id].bodies) {
      for (const n of names) {
        const [world, kind] = n;
        if (b.name === world) for (const s of b.sites) if (s.kind === kind) s.done = true;
      }
    }
  }
}

/** Shot 1 — the cover: a coasting slingshot round Meridian Blue, chain x3, scan answering. */
function shotFlight() {
  const game = createGame();
  history(game, 7);
  markDone(game, [['MOTHERWELL', 'fossil'], ['FROSTLAMP', 'spire'], ['SALT MARROW', 'wreck'], ['GLASSWATER', 'relic'], ['CLOVER REACH', 'fossil']]);
  game.mode = MODE.FLIGHT;
  arriveAt(game, 'meridian');
  game.t = 20;
  const sys = game.universe.meridian;
  const giant = sys.bodies[2];
  const p = railPosition(giant, game.t, { x: 0, y: 0 });
  const v = railVelocity(giant, game.t, { x: 0, y: 0 });
  const ship = game.ship;
  ship.x = p.x - 320; ship.y = p.y - 230;
  ship.vx = v.x + 180; ship.vy = v.y + 30;
  ship.angle = Math.atan2(ship.vy, ship.vx);
  ship.fuel = 64;
  game.oxygen = 71;
  game.chain = 2;
  let frames = 0;
  for (; frames < SHOT1_FRAMES; frames += 1) {
    const inp = blankInput();
    if (frames === SHOT1_SCAN) inp.pressed.add('scan');
    updateFlight(game, inp, DT);
    tickEffects(game, DT);
  }
  const cam = makeCamera();
  const q = railPosition(giant, game.t, { x: 0, y: 0 });
  cam.zoom = SHOT1_ZOOM;
  cam.targetZoom = SHOT1_ZOOM;
  // Frame the giant left of centre, so the ship leaving it, its trail and
  // the path ahead all sit in the open middle of the stage, clear of panels.
  cam.x = q.x + SHOT1_GIANT_DX / SHOT1_ZOOM;
  cam.y = q.y + SHOT1_GIANT_DY / SHOT1_ZOOM;
  return { game, cam, clock: frames * DT };
}

const SHOT1_FRAMES = 292;
const SHOT1_SCAN = 236;
const SHOT1_ZOOM = 1.1;
const SHOT1_GIANT_DX = 120;
const SHOT1_GIANT_DY = 30;

/** Shot 2 — on Glasswater: the rover has just surveyed the relic, card up. */
function shotSurface() {
  const game = createGame();
  history(game, 5);
  game.mode = MODE.FLIGHT;
  arriveAt(game, 'vesper');
  game.t = 60;
  game.oxygen = 58;
  game.ship.fuel = 51;
  game.chain = 2;
  const glass = game.universe.vesper.bodies[2];
  glass.revealed = true;
  beginLanding(game, glass);
  const s = game.surface;
  const target = s.sites[0].x;
  let frames = 0;
  for (; frames < 2000; frames += 1) {
    const inp = blankInput();
    const gap = target - s.rover.x;
    if (gap > 70) inp.right = true;
    else if (gap < -40) inp.left = true;
    else inp.useHeld = true;
    updateSurface(game, inp, DT);
    tickEffects(game, DT);
    if (s.card && s.card.time < 3.1) break;
  }
  return { game, cam: makeCamera(), clock: frames * DT };
}

/** Shot 3 — the galaxy chart from Meridian: lane prices, a relic lead, tiers. */
function shotChart() {
  const game = createGame();
  history(game, 8);
  markDone(game, [['MOTHERWELL', 'fossil'], ['FROSTLAMP', 'spire'], ['SALT MARROW', 'wreck'], ['GLASSWATER', 'relic'], ['CLOVER REACH', 'fossil'], ['NOONSTONE', 'relic']]);
  arriveAt(game, 'meridian');
  game.stats.jumps = 2;
  game.modules.lens = true;
  game.ship.fuel = 72;
  game.oxygen = 63;
  addLead(game);
  addLead(game);
  game.toast = null;
  game.mode = MODE.FLIGHT;
  openMap(game, true);
  const i = game.map.options.indexOf('lantern');
  game.map.cursor = i < 0 ? 0 : i;
  return { game, cam: makeCamera(), clock: 3.2 };
}

/** Shot 4 — the end: wrecked in an Ossuary ion storm with finds still carried. */
function shotResults() {
  const game = createGame();
  history(game, 12);
  game.relicsBanked.length = 0;
  for (const e of game.log) if (e.relic && e.state === 'filed') game.relicsBanked.push(e.title);
  arriveAt(game, 'ossuary');
  Object.assign(game.stats, { jumps: 4, passes: 17, scans: 23, landings: 7, bestChain: 4, burnSeconds: 41.6, deltaVFree: 612, systems: 4 });
  game.runTime = 1312;
  game.oxygen = 22;
  void relicFor;
  endRun(game, 'wreck', { cause: 'in an ion storm' });
  return { game, cam: makeCamera(), clock: 2 };
}

/** Build the scene for ?shot=N. */
export function runShot(n) {
  if (n === '2') return shotSurface();
  if (n === '3') return shotChart();
  if (n === '4') return shotResults();
  return shotFlight();
}
