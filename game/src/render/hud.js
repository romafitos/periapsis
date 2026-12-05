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
import { drawRouteCard } from './route_card.js';
import { universeCounts } from '../universe.js';
import { MODULES } from '../data/modules.js';
import { ENDING_ORDER } from '../data/endings.js';

const p = { x: 0, y: 0 };

/** Everything drawn over the flight view. */
export function drawFlightHud(ctx, game, clock) {
  drawTopBar(ctx, game);
  drawChainBadge(ctx, game, clock);
  drawGauges(ctx, game);
  drawRouteCard(ctx, game, 16, 372, 290);
  drawLog(ctx, game, 966, 84, 298, 336);
  drawMinimap(ctx, game, 966, 430, 298, 206);
  drawPrompt(ctx, game);
  drawScaleBar(ctx, game);
  drawToast(ctx, game);
}

let scale = '';

/** The size of the whole run, counted from the live data, along the bottom. */
export function drawScaleBar(ctx, game) {
  if (!scale) {
    const c = universeCounts(game.universe);
    scale = [c.systems + ' SYSTEMS', c.worlds + ' WORLDS', c.sites + ' SURVEY SITES', c.relics + ' RELICS', c.anomalies + ' ANOMALIES', MODULES.length + ' MODULES', ENDING_ORDER.length + ' ENDINGS'].join('  ·  ');
  }
  ctx.fillStyle = 'rgba(6,10,24,0.88)';
  ctx.fillRect(0, VIEW.height - 34, VIEW.width, 34);
  ctx.fillStyle = COLORS.amber;
  ctx.fillRect(0, VIEW.height - 34, VIEW.width, 2);
  label(ctx, scale, VIEW.width / 2, VIEW.height - 15, COLORS.amber, 19, 'center');
}

/** System name and tier, top left. */
export function drawTopBar(ctx, game) {
  const sys = currentSystem(game);
  label(ctx, 'PERIAPSIS', 22, 30, COLORS.amber, 32);
  label(ctx, sys.def.name + ' · TIER ' + sys.def.tier + ' · FINDS PAY x' + sys.def.tier, 22, 62, COLORS.text, 17);
}

/** The rule and the multiplier it gives, big and central. */
function drawChainBadge(ctx, game, clock) {
  const mult = 1 + game.chain;
  const cx = VIEW.width / 2;
  const w = 470;
  const pulse = game.chain > 0 ? 0.5 + 0.5 * Math.sin(clock * 5) : 0;
  panel(ctx, cx - w / 2, 10, w, 72, game.chain > 0 ? 'rgba(255,179,71,' + (0.6 + pulse * 0.4) + ')' : COLORS.panelEdge);
  text(ctx, 'COAST CHAIN', cx - w / 2 + 18, 30, COLORS.dim, 15);
  text(ctx, 'x' + mult, cx - w / 2 + 18, 61, game.chain > 0 ? COLORS.amber : COLORS.text, 36);
  for (let i = 0; i < 4; i += 1) {
    roundRect(ctx, cx - w / 2 + 94 + i * 26, 52, 20, 18, 4);
    ctx.fillStyle = i < game.chain ? COLORS.amber : 'rgba(255,255,255,0.1)';
    ctx.fill();
  }
  text(ctx, 'BURN AND YOU PAY.', cx + 10, 32, COLORS.coral, 19);
  text(ctx, 'COAST AND GRAVITY PAYS.', cx + 10, 60, COLORS.amber, 19);
}

/** Fuel, oxygen, hull, speed and data, top left panel. */
export function drawGauges(ctx, game) {
  const ship = game.ship;
  const x = 16;
  const y = 84;
  const w = 290;
  const r = x + w - 16;
  panel(ctx, x, y, w, 278);
  gauge(ctx, x + 16, y + 24, w - 32, ship.fuel / ship.fuelMax, COLORS.amber, 'FUEL', Math.round(ship.fuel) + ' / ' + ship.fuelMax, 16);
  const o2 = game.oxygen / OXYGEN.max;
  gauge(ctx, x + 16, y + 70, w - 32, o2, o2 < 0.2 ? COLORS.coral : COLORS.cyan, 'OXYGEN', Math.round(game.oxygen) + '%', 16);
  text(ctx, 'HULL', x + 16, y + 118, COLORS.dim, 15);
  for (let i = 0; i < SHIP.hullMax; i += 1) {
    roundRect(ctx, x + 84 + i * 34, y + 108, 28, 20, 5);
    ctx.fillStyle = i < ship.hull ? COLORS.lime : 'rgba(255,95,109,0.35)';
    ctx.fill();
  }
  const speed = Math.round(Math.hypot(ship.vx, ship.vy));
  text(ctx, 'SPEED', x + 16, y + 150, COLORS.dim, 15);
  text(ctx, speed + ' m/s', r, y + 150, COLORS.text, 18, 'right');
  ctx.fillStyle = 'rgba(255,255,255,0.08)';
  ctx.fillRect(x + 16, y + 168, w - 32, 1);
  text(ctx, 'CARRIED · AT RISK', x + 16, y + 190, COLORS.amber, 15);
  text(ctx, String(game.carryData), r, y + 190, COLORS.amber, 24, 'right');
  text(ctx, 'FILED IN BANK', x + 16, y + 222, COLORS.lime, 15);
  text(ctx, String(game.bankData), r, y + 222, COLORS.lime, 24, 'right');
  text(ctx, 'RELICS ' + (game.relicsBanked.length + game.relicsCarried.length) + ' / 12', x + 16, y + 254, COLORS.flame, 15);
}

/** The discovery log: newest first, each tagged carried, filed or lost. */
export function drawLog(ctx, game, x, y, w, h) {
  panel(ctx, x, y, w, h);
  const c = logCounts(game);
  text(ctx, 'DISCOVERY LOG', x + 14, y + 22, COLORS.text, 19);
  text(ctx, 'WHAT EACH FIND CHANGED', x + 14, y + 46, COLORS.cyan, 13);
  text(ctx, c.carried + ' AT RISK', x + w - 12, y + 46, COLORS.amber, 12, 'right');
  const rows = Math.floor((h - 60) / 40);
  if (game.log.length === 0) {
    text(ctx, 'Nothing yet. Scan (S), land (L),', x + 14, y + 72, COLORS.dim, 12, 'left', 'normal');
    text(ctx, 'fly through what the scan finds.', x + 14, y + 90, COLORS.dim, 12, 'left', 'normal');
    return;
  }
  for (let i = 0; i < Math.min(rows, game.log.length); i += 1) {
    const e = game.log[i];
    const ry = y + 74 + i * 40;
    const kind = SITE_KINDS[e.kind] || ANOMALY_KINDS[e.kind];
    ctx.beginPath();
    ctx.arc(x + 20, ry, 6, 0, Math.PI * 2);
    ctx.fillStyle = kind ? kind.color : COLORS.text;
    ctx.fill();
    font(ctx, 15);
    const title = fit(ctx, e.title, w - 128);
    text(ctx, title, x + 34, ry - 1, e.state === 'lost' ? COLORS.dim : COLORS.text, 15);
    const tag = e.state === 'carried' ? COLORS.amber : e.state === 'filed' ? COLORS.lime : COLORS.coral;
    text(ctx, '+' + e.value + (e.mult > 1 ? ' x' + e.mult : ''), x + w - 12, ry - 1, tag, 15, 'right');
    if (e.effect) {
      font(ctx, 12);
      text(ctx, '→ ' + fit(ctx, e.effect, w - 52), x + 34, ry + 16, e.state === 'lost' ? COLORS.dim : COLORS.cyan, 12);
    }
  }
}

/** The whole system at a glance, with the ship, orbits and scan ring. */
function drawMinimap(ctx, game, x, y, w, h) {
  const sys = currentSystem(game);
  panel(ctx, x, y, w, h);
  text(ctx, 'SYSTEM MAP · ' + sys.def.name, x + 14, y + 20, COLORS.dim, 14);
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
    panel(ctx, VIEW.width / 2 - w / 2, VIEW.height - 116, w, 36, COLORS.cyan);
    text(ctx, game.prompt, VIEW.width / 2, VIEW.height - 98, COLORS.cyan, 17, 'center');
  }
  label(ctx, 'W BURN · A/D TURN · B RETRO · S SCAN · L LAND · F DOCK · J CHART · H HELP', 636, VIEW.height - 52, COLORS.dim, 14, 'center');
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
