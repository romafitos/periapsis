// trajectory.js — the predicted path drawn ahead of the ship. It runs the
// same physics forward (worlds are on rails, so the future is exact while
// you coast) and stops at the first world it would hit. The line turns
// coral when it ends in an impact: the route warns you before you fly it.

import { integrate } from './physics.js';
import { railPosition } from './orbits.js';

const scratch = { x: 0, y: 0, near: null, nearD: 0, starD: 0 };
const pos = { x: 0, y: 0 };

/**
 * Predict `seconds` of coasting from the ship's state. Returns
 * { points: [x0, y0, x1, y1, ...], impact: body|null|'star', closest }.
 */
export function predictPath(sys, t, ship, seconds = 7, dt = 1 / 30) {
  const probe = { x: ship.x, y: ship.y, vx: ship.vx, vy: ship.vy };
  const points = [probe.x, probe.y];
  let impact = null;
  let closest = null;
  let closestD = Infinity;
  const steps = Math.round(seconds / dt);
  for (let i = 1; i <= steps; i += 1) {
    const time = t + i * dt;
    integrate(probe, sys, time, dt, 0, 0, scratch);
    if (i % 2 === 0) points.push(probe.x, probe.y);
    if (scratch.starD < sys.def.starRadius) {
      impact = 'star';
      break;
    }
    const b = scratch.near;
    if (b) {
      railPosition(b, time, pos);
      const d = Math.hypot(probe.x - pos.x, probe.y - pos.y);
      if (d < b.r) {
        impact = b;
        points.push(probe.x, probe.y);
        break;
      }
      if (d - b.r < closestD) {
        closestD = d - b.r;
        closest = { body: b, x: probe.x, y: probe.y, d };
      }
    }
  }
  return { points, impact, closest };
}
