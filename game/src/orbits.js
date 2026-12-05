// orbits.js — where every orbiting thing is at time t. Worlds and relays run

export const ORBIT_RATE = 0.16;

export function angularSpeed(gm, orbit) {
  return ORBIT_RATE * Math.sqrt(gm / (orbit * orbit * orbit));
}

export function railPosition(body, t, out) {
  const a = body.phase + body.omega * t;
  out.x = Math.cos(a) * body.orbit;
  out.y = Math.sin(a) * body.orbit;
  return out;
}

export function railVelocity(body, t, out) {
  const a = body.phase + body.omega * t;
  const s = body.omega * body.orbit;
  out.x = -Math.sin(a) * s;
  out.y = Math.cos(a) * s;
  return out;
}

export function worldGm(kind, r) {
  const g = kind === 'gas' ? 64 : 34 + r * 0.25;
  return g * r * r;
}

export function circularSpeed(gm, d) {
  return Math.sqrt(gm / Math.max(d, 1));
}
