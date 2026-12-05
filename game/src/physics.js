// physics.js — gravity and motion. The ship is pulled by the star and by
// every world (worlds on rails, so their pull at any future time is known).
// Semi-implicit Euler at a fixed step: stable orbits, honest drift.

import { railPosition } from './orbits.js';

const tmp = { x: 0, y: 0 };
const SOFT = 400; // softening (units^2) so a grazing pass never divides by ~0

/**
 * Gravity acceleration at (x, y) at system time t, written into `out`.
 * Also reports the nearest body and its distance in out.near / out.nearD.
 */
export function gravityAt(sys, t, x, y, out) {
  let ax = 0;
  let ay = 0;
  const d2s = x * x + y * y + SOFT;
  const ds = Math.sqrt(d2s);
  const ks = sys.def.mass / (d2s * ds);
  ax -= x * ks;
  ay -= y * ks;
  let near = null;
  let nearD = Infinity;
  for (let i = 0; i < sys.bodies.length; i += 1) {
    const b = sys.bodies[i];
    railPosition(b, t, tmp);
    const dx = tmp.x - x;
    const dy = tmp.y - y;
    const d2 = dx * dx + dy * dy + SOFT;
    const d = Math.sqrt(d2);
    const k = b.gm / (d2 * d);
    ax += dx * k;
    ay += dy * k;
    const surface = d - b.r;
    if (surface < nearD) {
      nearD = surface;
      near = b;
    }
  }
  out.x = ax;
  out.y = ay;
  out.near = near;
  out.nearD = nearD;
  out.starD = ds;
  return out;
}

/** Advance a point mass one step under gravity plus an extra acceleration. */
export function integrate(body, sys, t, dt, extraX, extraY, scratch) {
  gravityAt(sys, t, body.x, body.y, scratch);
  body.vx += (scratch.x + extraX) * dt;
  body.vy += (scratch.y + extraY) * dt;
  body.x += body.vx * dt;
  body.y += body.vy * dt;
  return scratch;
}

/**
 * Does the point touch a world or the star? Returns null, or a hit record
 * with the body, the impact speed relative to it and the outward normal.
 */
export function collide(sys, t, ship, velOf) {
  const sr = sys.def.starRadius;
  const ds = Math.hypot(ship.x, ship.y);
  if (ds < sr) return { star: true, speed: Math.hypot(ship.vx, ship.vy), nx: ship.x / ds, ny: ship.y / ds };
  for (let i = 0; i < sys.bodies.length; i += 1) {
    const b = sys.bodies[i];
    railPosition(b, t, tmp);
    const dx = ship.x - tmp.x;
    const dy = ship.y - tmp.y;
    const d = Math.hypot(dx, dy);
    if (d < b.r) {
      const v = velOf(b, t);
      const speed = Math.hypot(ship.vx - v.x, ship.vy - v.y);
      return { body: b, speed, nx: dx / d, ny: dy / d, bx: tmp.x, by: tmp.y, bvx: v.x, bvy: v.y };
    }
  }
  return null;
}
