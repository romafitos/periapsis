// jump.js — the galaxy chart and the lane drive. Every lane prints its fuel
// and oxygen price, the tier of what waits at the far end and any relic
// lead before you commit; past the outer orbit, Enter pays and jumps.

import { JUMP, OXYGEN } from './config.js';
import { SYSTEMS, neighbours, laneLength, systemById } from './data/systems.js';
import { currentSystem, arriveAt, hasModule, toast, MODE } from './state.js';
import { playJump, setEngine } from './audio.js';
import { endRun } from './rules.js';

/** Price of the lane from `from` (default: here) to `to`: { fuel, oxygen, length }. */
export function laneCost(game, to, from = game.sysId) {
  const length = laneLength(from, to);
  const k = hasModule(game, 'coil') ? JUMP.coilDiscount : 1;
  return {
    length,
    fuel: Math.round(length * JUMP.fuelPerUnit * k),
    oxygen: Math.round((OXYGEN.jumpCost + length * JUMP.oxygenPerUnit) * k),
  };
}

/** What waits in a system: open sites, relics left, leads pointing there. */
export function systemOutlook(game, id) {
  const sys = game.universe[id];
  let open = 0;
  let relics = 0;
  for (const b of sys.bodies) {
    for (const s of b.sites) {
      if (s.done) continue;
      open += 1;
      if (s.kind === 'relic') relics += 1;
    }
  }
  const leads = game.leads.filter((l) => l.sys === id).length;
  return { open, relics, leads, visited: sys.visited, tier: sys.def.tier };
}

/** Cheapest lane route from here to Hearth: { hops, fuel, oxygen } (Dijkstra on fuel). */
export function wayHome(game) {
  const best = { [game.sysId]: { hops: 0, fuel: 0, oxygen: 0 } };
  const open = [game.sysId];
  while (open.length) {
    open.sort((a, b) => best[a].fuel - best[b].fuel);
    const at = open.shift();
    for (const n of neighbours(at)) {
      const c = laneCost(game, n, at);
      const r = { hops: best[at].hops + 1, fuel: best[at].fuel + c.fuel, oxygen: best[at].oxygen + c.oxygen };
      if (!best[n] || r.fuel < best[n].fuel) { best[n] = r; open.push(n); }
    }
  }
  return best.hearth;
}

/** Open the chart; `armed` says whether a jump can be made from here. */
export function openMap(game, armed) {
  const options = neighbours(game.sysId);
  game.map = { cursor: 0, options, armed, from: game.sysId };
  game.mode = MODE.MAP;
  setEngine(false);
}

/** One step on the chart: pick a lane, commit or close. */
export function updateMap(game, input) {
  const m = game.map;
  const p = input.pressed;
  const n = m.options.length;
  if (p.has('left') || p.has('up')) m.cursor = (m.cursor + n - 1) % n;
  if (p.has('right') || p.has('down') || p.has('scan')) m.cursor = (m.cursor + 1) % n;
  for (let i = 0; i < n; i += 1) if (p.has('n' + (i + 1))) m.cursor = i;
  if (input.mouse.clicked) {
    for (let i = 0; i < n; i += 1) {
      const s = systemById(m.options[i]);
      const pt = chartPoint(s);
      if (Math.hypot(input.mouse.x - pt.x, input.mouse.y - pt.y) < 36) m.cursor = i;
    }
  }
  if (p.has('back') || p.has('map')) {
    game.mode = MODE.FLIGHT;
    return;
  }
  if (p.has('confirm') || p.has('jump')) commitJump(game, m.options[m.cursor]);
}

/** Pay for the lane and arrive at the rim of the next system. */
export function commitJump(game, to) {
  const m = game.map;
  if (!m.armed) {
    toast(game, 'LANE DRIVE NOT ARMED — FLY PAST THE OUTER ORBIT FIRST', '#ffb347');
    return false;
  }
  const cost = laneCost(game, to);
  if (game.ship.fuel < cost.fuel) {
    toast(game, 'NOT ENOUGH FUEL FOR THIS LANE (' + cost.fuel + ' NEEDED)', '#ff5f6d');
    return false;
  }
  game.ship.fuel -= cost.fuel;
  game.oxygen -= cost.oxygen;
  game.stats.jumps += 1;
  arriveAt(game, to);
  game.mode = MODE.FLIGHT;
  playJump();
  if (game.oxygen <= 0) {
    game.oxygen = 0;
    endRun(game, 'dark', {});
    return true;
  }
  toast(game, 'ARRIVED: ' + currentSystem(game).def.name + ' — TIER ' + currentSystem(game).def.tier + ' FINDS PAY x' + currentSystem(game).def.tier, '#5fe3ff', 3);
  return true;
}

/** Where a system sits on the 1280x720 chart screen. */
export function chartPoint(def) {
  return { x: 70 + def.x * 0.8, y: 150 + def.y * 0.92 };
}

export { SYSTEMS };
