// orbits.js — where every orbiting thing is at time t. Worlds and relays run
// on circular rails around their star (deterministic, so a predicted path is
// exact); only the ship feels gravity. Angular speed follows Kepler's third
// law, slowed by ORBIT_RATE so worlds drift at a pace a pilot can chase.

export const ORBIT_RATE = 0.16;

/** Angular speed for a circular orbit of radius `orbit` around mass `gm`. */
export function angularSpeed(gm, orbit) {
  return ORBIT_RATE * Math.sqrt(gm / (orbit * orbit * orbit));
}

/** Position of a railed body at time t, written into `out` ({x, y}). */
export function railPosition(body, t, out) {
  const a = body.phase + body.omega * t;
  out.x = Math.cos(a) * body.orbit;
  out.y = Math.sin(a) * body.orbit;
  return out;
}

/** Velocity of a railed body at time t, written into `out` ({x, y}). */
export function railVelocity(body, t, out) {
  const a = body.phase + body.omega * t;
  const s = body.omega * body.orbit;
  out.x = -Math.sin(a) * s;
  out.y = Math.cos(a) * s;
  return out;
}

/** Surface gravity times radius squared: how hard a world pulls. */
export function worldGm(kind, r) {
  const g = kind === 'gas' ? 64 : 34 + r * 0.25;
  return g * r * r;
}

/** Speed of a circular orbit at distance d around mass gm. */
export function circularSpeed(gm, d) {
  return Math.sqrt(gm / Math.max(d, 1));
}
