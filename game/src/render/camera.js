// render/camera.js — maps system coordinates to the 1280x720 stage. The
// camera follows the ship, leads a little along its velocity so you see
// where you are going, and eases toward its target so drift reads smoothly.

import { VIEW } from '../config.js';

export function makeCamera() {
  return { x: 0, y: 0, zoom: 0.72, targetZoom: 0.72 };
}

/** Ease the camera toward the ship plus a lead along its velocity. */
export function followShip(cam, ship, dt, snap = false) {
  const lead = 0.55;
  const tx = ship.x + ship.vx * lead;
  const ty = ship.y + ship.vy * lead;
  const k = snap ? 1 : Math.min(1, dt * 3);
  cam.x += (tx - cam.x) * k;
  cam.y += (ty - cam.y) * k;
  cam.zoom += (cam.targetZoom - cam.zoom) * (snap ? 1 : Math.min(1, dt * 2));
}

/** Stage x for a system x. */
export function sx(cam, x) {
  return VIEW.width / 2 + (x - cam.x) * cam.zoom;
}

/** Stage y for a system y. */
export function sy(cam, y) {
  return VIEW.height / 2 + (y - cam.y) * cam.zoom;
}

/** Is a stage point clear of the flight HUD's side panels? Labels under a
 * panel are skipped so no half-hidden text peeks out from behind one. */
export function clearOfHud(px, py) {
  if (px < 312 && py > 76 && py < 562) return false;
  if (px > 960 && py > 76 && py < 642) return false;
  return true;
}

/** Is a circle (system units) at least partly on screen? */
export function onScreen(cam, x, y, r) {
  const px = sx(cam, x);
  const py = sy(cam, y);
  const pr = r * cam.zoom;
  return px + pr > -40 && px - pr < VIEW.width + 40 && py + pr > -40 && py - pr < VIEW.height + 40;
}
