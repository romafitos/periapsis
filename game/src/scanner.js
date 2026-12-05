// scanner.js — the pulse. Press S and a ring sweeps out from the ship; every
// world and anomaly it crosses answers with a label: how many survey sites,
// whether it can be landed on, what the anomaly is. Revealed things stay
// marked on the system and on the minimap.

import { SCAN } from './config.js';
import { SITE_KINDS } from './data/sites.js';
import { ANOMALY_KINDS } from './data/anomalies.js';
import { railPosition } from './orbits.js';
import { hasModule, popup } from './state.js';
import { playScan, playPing } from './audio.js';

const p = { x: 0, y: 0 };

/** Full reach of the ring with the current modules. */
export function scanReach(game) {
  return SCAN.radius * (hasModule(game, 'array') ? SCAN.deepBonus : 1);
}

/** Start a pulse if the scanner is ready. Returns true when it fired. */
export function startScan(game) {
  const scan = game.scan;
  if (scan.active || scan.cooldown > 0) return false;
  scan.active = true;
  scan.t = 0;
  scan.x = game.ship.x;
  scan.y = game.ship.y;
  scan.cooldown = SCAN.cooldown;
  game.stats.scans += 1;
  game.universe[game.sysId].scans += 1;
  playScan();
  return true;
}

/** What a revealed world says when the ring reaches it. */
export function worldAnswer(b) {
  if (!b.landable) return b.name + ' — GAS GIANT · BIG PASS';
  const open = b.sites.filter((s) => !s.done);
  if (open.length === 0) return b.name + ' — SURVEYED';
  const names = open.map((s) => SITE_KINDS[s.kind].label);
  return b.name + ' — ' + open.length + ' SITE' + (open.length > 1 ? 'S' : '') + ': ' + names.join(' + ');
}

/** Grow the ring; reveal what it crosses. */
export function updateScan(game, sys, dt) {
  const scan = game.scan;
  if (scan.cooldown > 0) scan.cooldown = Math.max(0, scan.cooldown - dt);
  if (!scan.active) return;
  scan.t += dt;
  const reach = scanReach(game);
  const radius = reach * Math.min(1, scan.t / SCAN.duration);
  for (const b of sys.bodies) {
    if (b.revealed) continue;
    railPosition(b, game.t, p);
    if (Math.hypot(p.x - scan.x, p.y - scan.y) - b.r <= radius) {
      b.revealed = true;
      const hasRelic = b.sites.some((s) => s.kind === 'relic' && !s.done);
      popup(game, p.x, p.y - b.r - 14, worldAnswer(b), hasRelic ? '#ffd46b' : '#5fe3ff');
      playPing(hasRelic ? 2 : 1);
    }
  }
  for (const a of sys.anomalies) {
    if (a.revealed) continue;
    if (Math.hypot(a.x - scan.x, a.y - scan.y) - a.radius <= radius) {
      a.revealed = true;
      const k = ANOMALY_KINDS[a.kind];
      popup(game, a.x, a.y - a.radius - 10, k.label + (k.hazard ? ' — HULL RISK, PAYS x' + k.value : ' — FLY THROUGH'), k.color);
      playPing(0);
    }
  }
  if (scan.t >= SCAN.duration + 0.5) scan.active = false;
}

/** Radius of the visible ring right now (0 when idle). */
export function ringRadius(game) {
  const scan = game.scan;
  if (!scan.active) return 0;
  return scanReach(game) * Math.min(1, scan.t / SCAN.duration);
}
