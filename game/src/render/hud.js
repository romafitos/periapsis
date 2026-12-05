// render/hud.js — instruments for flight and surface: the coast-chain badge
// with the one rule, fuel / oxygen / hull gauges, carried vs filed data,
// the discovery log, the system minimap, the context prompt and toasts.

import { VIEW, COLORS, SHIP, OXYGEN } from '../config.js';
import { SITE_KINDS } from '../data/sites.js';
import { ANOMALY_KINDS } from '../data/anomalies.js';
import { railPosition } from '../orbits.js';
import { currentSystem } from '../state.js';
import { logCounts } from '../logbook.js';
import { ringRadius } from '../scanner.js';
import { label, text, panel, gauge, fit, font, roundRect } from './text.js';
import { shipGlyph } from './ship.js';

const p = { x: 0, y: 0 };

/** Everything drawn over the flight view. */
export function drawFlightHud(ctx, game, clock) {
  drawTopBar(ctx, game);
  drawChainBadge(ctx, game, clock);
  drawGauges(ctx, game);
  drawLog(ctx, game, 1018, 76, 246, 318);
  drawMinimap(ctx, game, 1018, 404, 246, 230);
  drawPrompt(ctx, game);
  drawToast(ctx, game);
}

/** System name and tier, top left. */
export function drawTopBar(ctx, game) {
  const sys = currentSystem(game);
  label(ctx, 'PERIAPSIS', 22, 26, COLORS.amber, 22);
  label(ctx, sys.def.name + '  ·  TIER ' + sys.def.tier + '  ·  FINDS PAY x' + sys.def.tier, 22, 52, COLORS.text, 14);
}

/** The rule and the multiplier it gives, big and central. */
function drawChainBadge(ctx, game, clock) {
  const mult = 1 + game.chain;
  const cx = VIEW.width / 2;
  const w = 380;
  const pulse = game.chain > 0 ? 0.5 + 0.5 * Math.sin(clock * 5) : 0;
  panel(ctx, cx - w / 2, 10, w, 62, game.chain > 0 ? 'rgba(255,179,71,' + (0.6 + pulse * 0.4) + ')' : COLORS.panelEdge);
  text(ctx, 'COAST CHAIN', cx - w / 2 + 20, 31, COLORS.dim, 13);
  text(ctx, 'x' + mult, cx - w / 2 + 20, 55, game.chain > 0 ? COLORS.amber : COLORS.text, 28);
  for (let i = 0; i < 4; i += 1) {
    roundRect(ctx, cx - w / 2 + 92 + i * 22, 47, 16, 14, 3);
    ctx.fillStyle = i < game.chain ? COLORS.amber : 'rgba(255,255,255,0.1)';
    ctx.fill();
  }
  text(ctx, 'BURN AND YOU PAY.', cx + 30, 31, COLORS.coral, 14);
  text(ctx, 'COAST AND GRAVITY PAYS.', cx + 30, 53, COLORS.amber, 14);
}

/** Fuel, oxygen, hull, speed and data, top left panel. */
export function drawGauges(ctx, game) {
  const ship = game.ship;
  const x = 16;
  const y = 76;
  panel(ctx, x, y, 236, 228);
  gauge(ctx, x + 16, y + 20, 204, ship.fuel / ship.fuelMax, COLORS.amber, 'FUEL', Math.round(ship.fuel) + ' / ' + ship.fuelMax);
  const o2 = game.oxygen / OXYGEN.max;
  gauge(ctx, x + 16, y + 58, 204, o2, o2 < 0.2 ? COLORS.coral : COLORS.cyan, 'OXYGEN', Math.round(game.oxygen) + '%');
  text(ctx, 'HULL', x + 16, y + 98, COLORS.dim, 12);
  for (let i = 0; i < SHIP.hullMax; i += 1) {
    roundRect(ctx, x + 70 + i * 28, y + 90, 22, 16, 4);
    ctx.fillStyle = i < ship.hull ? COLORS.lime : 'rgba(255,95,109,0.35)';
    ctx.fill();
  }
  const speed = Math.round(Math.hypot(ship.vx, ship.vy));
  text(ctx, 'SPEED', x + 16, y + 128, COLORS.dim, 12);
  text(ctx, speed + ' m/s', x + 220, y + 128, COLORS.text, 15, 'right');
  ctx.fillStyle = 'rgba(255,255,255,0.08)';
  ctx.fillRect(x + 16, y + 144, 204, 1);
  text(ctx, 'CARRIED (AT RISK)', x + 16, y + 164, COLORS.amber, 12);
  text(ctx, String(game.carryData), x + 220, y + 164, COLORS.amber, 18, 'right');
  text(ctx, 'FILED IN BANK', x + 16, y + 192, COLORS.lime, 12);
  text(ctx, String(game.bankData), x + 220, y + 192, COLORS.lime, 18, 'right');
  text(ctx, 'RELICS ' + (game.relicsBanked.length + game.relicsCarried.length) + ' / 12', x + 16, y + 214, COLORS.flame, 12);
}

/** The discovery log: newest first, each tagged carried, filed or lost. */
export function drawLog(ctx, game, x, y, w, h) {
  panel(ctx, x, y, w, h);
  const c = logCounts(game);
  text(ctx, 'DISCOVERY LOG', x + 14, y + 20, COLORS.text, 15);
  text(ctx, c.carried + ' CARRIED · ' + c.filed + ' FILED' + (c.lost ? ' · ' + c.lost + ' LOST' : ''), x + 14, y + 40, COLORS.dim, 11);
  const rows = Math.floor((h - 58) / 26);
  if (game.log.length === 0) {
    text(ctx, 'Nothing yet. Scan (S), land (L),', x + 14, y + 72, COLORS.dim, 12, 'left', 'normal');
    text(ctx, 'fly through what the scan finds.', x + 14, y + 90, COLORS.dim, 12, 'left', 'normal');
    return;
  }
  for (let i = 0; i < Math.min(rows, game.log.length); i += 1) {
    const e = game.log[i];
    const ry = y + 66 + i * 26;
    const kind = SITE_KINDS[e.kind] || ANOMALY_KINDS[e.kind];
    ctx.beginPath();
    ctx.arc(x + 20, ry, 5, 0, Math.PI * 2);
    ctx.fillStyle = kind ? kind.color : COLORS.text;
    ctx.fill();
    font(ctx, 12);
    const title = fit(ctx, e.title, w - 112);
    text(ctx, title, x + 32, ry - 1, e.state === 'lost' ? COLORS.dim : COLORS.text, 12);
    const tag = e.state === 'carried' ? COLORS.amber : e.state === 'filed' ? COLORS.lime : COLORS.coral;
    text(ctx, '+' + e.value + (e.mult > 1 ? ' x' + e.mult : ''), x + w - 12, ry - 1, tag, 12, 'right');
  }
}

/** The whole system at a glance, with the ship, orbits and scan ring. */
function drawMinimap(ctx, game, x, y, w, h) {
  const sys = currentSystem(game);
  panel(ctx, x, y, w, h);
  text(ctx, 'SYSTEM ' + sys.def.name, x + 14, y + 18, COLORS.dim, 11);
  const cx = x + w / 2;
  const cy = y + h / 2 + 8;
  const k = (Math.min(w, h) / 2 - 18) / (sys.outer * 1.15);
  ctx.strokeStyle = 'rgba(140,170,220,0.25)';
  ctx.lineWidth = 1;
  for (const b of sys.bodies) {
    ctx.beginPath();
    ctx.arc(cx, cy, b.orbit * k, 0, Math.PI * 2);
    ctx.stroke();
  }
  ctx.setLineDash([4, 4]);
  ctx.strokeStyle = 'rgba(255,179,71,0.35)';
  ctx.beginPath();
  ctx.arc(cx, cy, sys.outer * 1.15 * k, 0, Math.PI * 2);
  ctx.stroke();
  ctx.setLineDash([]);
  ctx.fillStyle = '#ffe9a8';
  ctx.beginPath();
  ctx.arc(cx, cy, 5, 0, Math.PI * 2);
  ctx.fill();
  for (const a of sys.anomalies) {
    if (!a.revealed) continue;
    ctx.fillStyle = ANOMALY_KINDS[a.kind].color;
    ctx.globalAlpha = a.logged ? 0.35 : 0.9;
    ctx.beginPath();
    ctx.arc(cx + a.x * k, cy + a.y * k, Math.max(2.5, a.radius * k), 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.globalAlpha = 1;
  for (const b of sys.bodies) {
    railPosition(b, game.t, p);
    const open = b.sites.some((s) => !s.done);
    ctx.fillStyle = b.revealed ? (open ? COLORS.cyan : '#6f7d99') : '#4a5878';
    ctx.beginPath();
    ctx.arc(cx + p.x * k, cy + p.y * k, Math.max(3, b.r * k * 1.4), 0, Math.PI * 2);
    ctx.fill();
  }
  railPosition(sys.relay, game.t, p);
  ctx.strokeStyle = COLORS.lime;
  ctx.lineWidth = 2;
  ctx.strokeRect(cx + p.x * k - 3, cy + p.y * k - 3, 6, 6);
  const rr = ringRadius(game);
  if (rr > 0) {
    ctx.strokeStyle = 'rgba(150,240,255,0.7)';
    ctx.beginPath();
    ctx.arc(cx + game.scan.x * k, cy + game.scan.y * k, rr * k, 0, Math.PI * 2);
    ctx.stroke();
  }
  shipGlyph(ctx, cx + game.ship.x * k, cy + game.ship.y * k, game.ship.angle, 7, '#ffffff');
}

/** The action the current position allows, plus control hints. */
function drawPrompt(ctx, game) {
  if (game.prompt) {
    font(ctx, 17);
    const w = ctx.measureText(game.prompt).width + 40;
    panel(ctx, VIEW.width / 2 - w / 2, VIEW.height - 84, w, 36, COLORS.cyan);
    text(ctx, game.prompt, VIEW.width / 2, VIEW.height - 66, COLORS.cyan, 17, 'center');
  }
  label(ctx, 'W BURN · A/D TURN · B RETRO · S SCAN · L LAND · F DOCK · J LANE CHART · H HELP', VIEW.width / 2 - 120, VIEW.height - 20, COLORS.dim, 12, 'center');
}

/** The current toast, fading at the end. */
export function drawToast(ctx, game) {
  const t = game.toast;
  if (!t) return;
  const a = Math.min(1, t.time / 0.5);
  ctx.globalAlpha = a;
  font(ctx, 16);
  const w = Math.min(860, ctx.measureText(t.text).width + 36);
  panel(ctx, VIEW.width / 2 - w / 2, 82, w, 32, t.color, 'rgba(6,10,24,0.92)');
  text(ctx, fit(ctx, t.text, w - 24), VIEW.width / 2, 98, t.color, 16, 'center');
  ctx.globalAlpha = 1;
}
