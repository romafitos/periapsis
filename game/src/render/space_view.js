// render/space_view.js — the flight view: star, orbits, worlds, the relay,
// anomalies, the predicted path, the drift trail, the scan ring and the
// ship. What you see here is what the physics will do: the dotted path is
// the real future while you coast.

import { COLORS } from '../config.js';
import { SITE_KINDS } from '../data/sites.js';
import { ANOMALY_KINDS } from '../data/anomalies.js';
import { railPosition } from '../orbits.js';
import { currentSystem } from '../state.js';
import { predictPath } from '../trajectory.js';
import { ringRadius } from '../scanner.js';
import { sx, sy, onScreen, clearOfHud } from './camera.js';
import { drawBackdrop, drawStar, hexAlpha } from './backdrop.js';
import { paintWorld } from './planets.js';
import { drawShip } from './ship.js';
import { label, font } from './text.js';

const p = { x: 0, y: 0 };

/** Draw the whole flight scene for the current system. */
export function drawSpace(ctx, game, cam, clock) {
  const sys = currentSystem(game);
  drawBackdrop(ctx, cam.x * cam.zoom, cam.y * cam.zoom, sys.def.star);
  drawOrbits(ctx, sys, cam);
  if (sys.def.id === 'ember') drawFlareLine(ctx, cam, clock);
  drawStar(ctx, sx(cam, 0), sy(cam, 0), sys.def.starRadius * cam.zoom, sys.def.star, clock);
  drawAnomalies(ctx, sys, cam, clock);
  drawRelay(ctx, sys, game.t, cam, clock);
  drawWorlds(ctx, game, sys, cam);
  drawLeads(ctx, game, sys, cam, clock);
  drawPath(ctx, game, sys, cam);
  drawTrail(ctx, game.ship, cam);
  drawScanRing(ctx, game, cam);
  const ship = game.ship;
  drawShip(ctx, sx(cam, ship.x), sy(cam, ship.y), ship.angle, SHIP_SCALE, ship.burning, ship.turning, clock, ship.hitFlash);
  drawPopups(ctx, game, cam);
}

/** The hull is drawn big: it is the one silhouette the player steers. */
const SHIP_SCALE = 2.3;

function drawOrbits(ctx, sys, cam) {
  ctx.save();
  ctx.setLineDash([3, 7]);
  ctx.lineWidth = 1;
  ctx.strokeStyle = 'rgba(140,170,220,0.22)';
  for (const b of sys.bodies) {
    ctx.beginPath();
    ctx.arc(sx(cam, 0), sy(cam, 0), b.orbit * cam.zoom, 0, Math.PI * 2);
    ctx.stroke();
  }
  ctx.strokeStyle = 'rgba(95,227,255,0.18)';
  ctx.beginPath();
  ctx.arc(sx(cam, 0), sy(cam, 0), sys.relay.orbit * cam.zoom, 0, Math.PI * 2);
  ctx.stroke();
  ctx.setLineDash([10, 10]);
  ctx.strokeStyle = 'rgba(255,179,71,0.18)';
  ctx.beginPath();
  ctx.arc(sx(cam, 0), sy(cam, 0), sys.outer * 1.15 * cam.zoom, 0, Math.PI * 2);
  ctx.stroke();
  ctx.restore();
}

function drawFlareLine(ctx, cam, clock) {
  const r = 560 * cam.zoom;
  ctx.save();
  const g = ctx.createRadialGradient(sx(cam, 0), sy(cam, 0), r * 0.5, sx(cam, 0), sy(cam, 0), r);
  g.addColorStop(0, 'rgba(255,80,40,0)');
  g.addColorStop(1, 'rgba(255,80,40,' + (0.12 + 0.06 * Math.sin(clock * 2)) + ')');
  ctx.fillStyle = g;
  ctx.beginPath();
  ctx.arc(sx(cam, 0), sy(cam, 0), r, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}

function drawAnomalies(ctx, sys, cam, clock) {
  for (const a of sys.anomalies) {
    if (!a.revealed || !onScreen(cam, a.x, a.y, a.radius)) continue;
    const k = ANOMALY_KINDS[a.kind];
    const px = sx(cam, a.x);
    const py = sy(cam, a.y);
    const pr = a.radius * cam.zoom;
    ctx.save();
    if (a.kind === 'storm') {
      for (let i = 0; i < 4; i += 1) {
        ctx.beginPath();
        ctx.arc(px, py, pr * (0.4 + i * 0.2), clock * (0.6 + i * 0.2), clock * (0.6 + i * 0.2) + 4.2);
        ctx.strokeStyle = hexAlpha(k.color, 0.5 - i * 0.08);
        ctx.lineWidth = 3;
        ctx.stroke();
      }
    } else if (a.kind === 'comet') {
      const tail = ctx.createLinearGradient(px, py, px - Math.cos(Math.atan2(a.y, a.x)) * -pr * 3, py - Math.sin(Math.atan2(a.y, a.x)) * -pr * 3);
      tail.addColorStop(0, 'rgba(190,246,255,0.6)');
      tail.addColorStop(1, 'rgba(190,246,255,0)');
      ctx.strokeStyle = tail;
      ctx.lineWidth = pr * 0.5;
      ctx.beginPath();
      ctx.moveTo(px, py);
      ctx.lineTo(px + Math.cos(Math.atan2(a.y, a.x)) * pr * 3, py + Math.sin(Math.atan2(a.y, a.x)) * pr * 3);
      ctx.stroke();
      ctx.fillStyle = '#e8fdff';
      ctx.beginPath();
      ctx.arc(px, py, pr * 0.22, 0, Math.PI * 2);
      ctx.fill();
    } else if (a.kind === 'derelict') {
      ctx.translate(px, py);
      ctx.rotate(clock * 0.2);
      ctx.fillStyle = '#6b5a52';
      ctx.strokeStyle = k.color;
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.moveTo(pr * 0.5, 0);
      ctx.lineTo(-pr * 0.3, -pr * 0.25);
      ctx.lineTo(-pr * 0.45, pr * 0.1);
      ctx.lineTo(-pr * 0.1, pr * 0.3);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
    } else {
      for (let i = 0; i < 3; i += 1) {
        const rr = pr * (((clock * 0.5 + i / 3) % 1));
        ctx.beginPath();
        ctx.arc(px, py, rr, 0, Math.PI * 2);
        ctx.strokeStyle = hexAlpha(k.color, 0.6 * (1 - rr / pr));
        ctx.lineWidth = 2;
        ctx.stroke();
      }
    }
    ctx.restore();
    if (!a.logged && clearOfHud(px, py + pr + 14)) label(ctx, k.label, px, py + pr + 14, k.color, 15, 'center');
  }
}

function drawRelay(ctx, sys, t, cam, clock) {
  railPosition(sys.relay, t, p);
  if (!onScreen(cam, p.x, p.y, 40)) return;
  const px = sx(cam, p.x);
  const py = sy(cam, p.y);
  const s = Math.max(9, 18 * cam.zoom);
  ctx.save();
  ctx.translate(px, py);
  ctx.rotate(clock * 0.3);
  ctx.strokeStyle = '#cfe8ff';
  ctx.lineWidth = Math.max(2, s * 0.22);
  ctx.beginPath();
  ctx.arc(0, 0, s, 0, Math.PI * 2);
  ctx.stroke();
  for (let i = 0; i < 4; i += 1) {
    const a = (i / 4) * Math.PI * 2;
    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.lineTo(Math.cos(a) * s, Math.sin(a) * s);
    ctx.stroke();
  }
  ctx.fillStyle = '#7d8aa6';
  ctx.fillRect(-s * 0.3, -s * 0.3, s * 0.6, s * 0.6);
  ctx.restore();
  ctx.fillStyle = Math.sin(clock * 4) > 0 ? COLORS.lime : '#2f5a2a';
  ctx.beginPath();
  ctx.arc(px, py - s - 5, 3, 0, Math.PI * 2);
  ctx.fill();
  if (clearOfHud(px, py + s + 16)) label(ctx, 'RELAY · FILE + RESUPPLY', px, py + s + 16, COLORS.lime, 15, 'center');
}

function drawWorlds(ctx, game, sys, cam) {
  for (const b of sys.bodies) {
    railPosition(b, game.t, p);
    if (!onScreen(cam, p.x, p.y, b.r * 2.4)) continue;
    const px = sx(cam, p.x);
    const py = sy(cam, p.y);
    const pr = b.r * cam.zoom;
    paintWorld(ctx, b.world, px, py, pr, Math.atan2(-p.y, -p.x));
    if (!clearOfHud(px, py + pr + 16)) continue;
    label(ctx, b.name, px, py + pr + 16, COLORS.text, 17, 'center');
    if (b.revealed && b.sites.length) {
      const n = b.sites.length;
      for (let i = 0; i < n; i += 1) {
        const s = b.sites[i];
        const dx = px + (i - (n - 1) / 2) * 20;
        const dy = py + pr + 36;
        ctx.beginPath();
        ctx.arc(dx, dy, 7, 0, Math.PI * 2);
        ctx.fillStyle = s.done ? 'rgba(120,130,150,0.6)' : SITE_KINDS[s.kind].color;
        ctx.fill();
        if (s.kind === 'relic' && !s.done) {
          ctx.strokeStyle = '#fff3c4';
          ctx.lineWidth = 1.5;
          ctx.stroke();
        }
      }
    } else if (!b.revealed && b.landable) {
      label(ctx, 'UNSCANNED', px, py + pr + 34, COLORS.dim, 14, 'center');
    }
  }
}

function drawLeads(ctx, game, sys, cam, clock) {
  for (const lead of game.leads) {
    if (lead.sys !== sys.def.id) continue;
    const b = sys.bodies.find((x) => x.name === lead.world);
    if (!b || b.sites.every((s) => s.done)) continue;
    railPosition(b, game.t, p);
    const px = sx(cam, p.x);
    const py = sy(cam, p.y);
    const r = b.r * cam.zoom + 14 + Math.sin(clock * 3) * 3;
    ctx.strokeStyle = COLORS.flame;
    ctx.lineWidth = 2;
    for (let i = 0; i < 4; i += 1) {
      const a = i * Math.PI / 2 + clock * 0.4;
      ctx.beginPath();
      ctx.arc(px, py, r, a, a + 0.8);
      ctx.stroke();
    }
    label(ctx, 'RELIC LEAD', px, py - r - 10, COLORS.flame, 12, 'center');
  }
}

function drawPath(ctx, game, sys, cam) {
  const path = predictPath(sys, game.t, game.ship, 7.5);
  const pts = path.points;
  const crash = path.impact !== null;
  const n = pts.length / 2;
  for (let i = 1; i < n; i += 1) {
    const a = 1 - i / n;
    ctx.fillStyle = crash ? 'rgba(255,95,109,' + (0.25 + a * 0.75) + ')' : 'rgba(95,227,255,' + (0.2 + a * 0.8) + ')';
    ctx.beginPath();
    ctx.arc(sx(cam, pts[i * 2]), sy(cam, pts[i * 2 + 1]), 1.8 + a * 2.4, 0, Math.PI * 2);
    ctx.fill();
  }
  if (crash) {
    const x = sx(cam, pts[pts.length - 2]);
    const y = sy(cam, pts[pts.length - 1]);
    ctx.strokeStyle = COLORS.coral;
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(x - 8, y - 8); ctx.lineTo(x + 8, y + 8);
    ctx.moveTo(x + 8, y - 8); ctx.lineTo(x - 8, y + 8);
    ctx.stroke();
    label(ctx, 'IMPACT', x, y - 18, COLORS.coral, 13, 'center');
  } else if (path.closest && path.closest.d < path.closest.body.r * 3.4) {
    const x = sx(cam, path.closest.x);
    const y = sy(cam, path.closest.y);
    ctx.strokeStyle = COLORS.amber;
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.arc(x, y, 7, 0, Math.PI * 2);
    ctx.stroke();
    label(ctx, 'PERIAPSIS ' + Math.round(path.closest.d - path.closest.body.r) + ' km', x + 14, y - 14, COLORS.amber, 16);
  }
}

function drawTrail(ctx, ship, cam) {
  const t = ship.trail;
  const n = t.length / 2;
  if (n < 2) return;
  ctx.lineCap = 'round';
  for (let i = 1; i < n; i += 1) {
    const a = i / n;
    ctx.strokeStyle = 'rgba(255,180,90,' + a * 0.8 + ')';
    ctx.lineWidth = 2 + a * 5;
    ctx.beginPath();
    ctx.moveTo(sx(cam, t[i * 2 - 2]), sy(cam, t[i * 2 - 1]));
    ctx.lineTo(sx(cam, t[i * 2]), sy(cam, t[i * 2 + 1]));
    ctx.stroke();
  }
}

function drawScanRing(ctx, game, cam) {
  const r = ringRadius(game);
  if (r <= 0) return;
  const px = sx(cam, game.scan.x);
  const py = sy(cam, game.scan.y);
  const pr = r * cam.zoom;
  const g = ctx.createRadialGradient(px, py, pr * 0.7, px, py, pr);
  g.addColorStop(0, 'rgba(95,227,255,0)');
  g.addColorStop(1, 'rgba(95,227,255,0.16)');
  ctx.fillStyle = g;
  ctx.beginPath();
  ctx.arc(px, py, pr, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = 'rgba(150,240,255,0.9)';
  ctx.lineWidth = 3;
  ctx.stroke();
  ctx.strokeStyle = 'rgba(150,240,255,0.35)';
  ctx.lineWidth = 1;
  ctx.beginPath();
  ctx.arc(px, py, pr * 0.82, 0, Math.PI * 2);
  ctx.stroke();
}

function drawPopups(ctx, game, cam) {
  const placed = [];
  for (let i = game.popups.length - 1; i >= 0; i -= 1) {
    const pop = game.popups[i];
    const a = Math.max(0, 1 - pop.age / 4);
    font(ctx, 19);
    const half = ctx.measureText(pop.text).width / 2 + 6;
    // Keep each popup inside the open middle of the stage, between the panels.
    const x = Math.max(320 + half, Math.min(956 - half, sx(cam, pop.x)));
    let y = sy(cam, pop.y) - pop.age * 10;
    // Newest label keeps its place; older ones step up so none overlap.
    for (const q of placed) if (Math.abs(q.x - x) < 360 && Math.abs(q.y - y) < 28) y = q.y - 30;
    placed.push({ x, y });
    ctx.globalAlpha = Math.min(1, a * 1.6);
    label(ctx, pop.text, x, y, pop.color, 19, 'center');
  }
  ctx.globalAlpha = 1;
}
