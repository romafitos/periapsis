// render/chart_view.js — the galaxy chart: 8 systems, 10 lanes, the ship's
// position, and for the selected lane the full price before you pay it:
// fuel, oxygen, the tier waiting there, open sites, relics and leads.

import { VIEW, COLORS } from '../config.js';
import { SYSTEMS, LANES, STAR_COLORS, systemById } from '../data/systems.js';
import { laneCost, systemOutlook, chartPoint } from '../jump.js';
import { drawBackdrop, hexAlpha } from './backdrop.js';
import { label, text, panel, gauge, font, wrap } from './text.js';
import { shipGlyph } from './ship.js';

/** Draw the chart with the lane choice panel. */
export function drawChart(ctx, game, clock) {
  drawBackdrop(ctx, 0, 0, 'white');
  const m = game.map;
  const target = m.options[m.cursor];
  label(ctx, 'GALAXY CHART', 40, 42, COLORS.amber, 34);
  label(ctx, m.armed ? 'LANE DRIVE ARMED — PICK A LANE, ENTER TO JUMP' : 'VIEW ONLY — FLY PAST THE OUTER ORBIT TO ARM THE LANE DRIVE', 40, 80, m.armed ? COLORS.lime : COLORS.amber, 17);
  label(ctx, 'DEEPER TIERS PAY MORE FOR EVERY FIND', 40, 106, COLORS.dim, 15);

  for (const [a, b] of LANES) {
    const pa = chartPoint(systemById(a));
    const pb = chartPoint(systemById(b));
    const active = (a === game.sysId && b === target) || (b === game.sysId && a === target);
    const fromHere = a === game.sysId || b === game.sysId;
    ctx.strokeStyle = active ? COLORS.amber : fromHere ? 'rgba(95,227,255,0.55)' : 'rgba(140,170,220,0.25)';
    ctx.lineWidth = active ? 4 : 2;
    ctx.setLineDash(active ? [] : [6, 6]);
    ctx.beginPath();
    ctx.moveTo(pa.x, pa.y);
    ctx.lineTo(pb.x, pb.y);
    ctx.stroke();
    if (active) {
      const cost = laneCost(game, target);
      // Price tag beside the lane, pushed off it along the normal.
      const len = Math.hypot(pb.x - pa.x, pb.y - pa.y) || 1;
      const nx = -(pb.y - pa.y) / len;
      const ny = (pb.x - pa.x) / len;
      const side = ny > 0 ? 1 : -1;
      const from = a === game.sysId ? pa : pb;
      const to = a === game.sysId ? pb : pa;
      const mx = from.x + (to.x - from.x) * 0.62 + nx * 58 * side;
      const my = from.y + (to.y - from.y) * 0.62 + ny * 58 * side;
      label(ctx, cost.fuel + ' FUEL · ' + cost.oxygen + '% O2', mx, my, COLORS.amber, 18, 'center');
    }
  }
  ctx.setLineDash([]);

  for (const def of SYSTEMS) {
    const pt = chartPoint(def);
    const c = STAR_COLORS[def.star];
    const out = systemOutlook(game, def.id);
    const r = 10 + def.tier * 3;
    const glow = ctx.createRadialGradient(pt.x, pt.y, 2, pt.x, pt.y, r * 3);
    glow.addColorStop(0, hexAlpha(c.glow, 0.7));
    glow.addColorStop(1, hexAlpha(c.glow, 0));
    ctx.fillStyle = glow;
    ctx.fillRect(pt.x - r * 3, pt.y - r * 3, r * 6, r * 6);
    ctx.fillStyle = c.core;
    ctx.beginPath();
    ctx.arc(pt.x, pt.y, r, 0, Math.PI * 2);
    ctx.fill();
    if (def.id === target) {
      ctx.strokeStyle = COLORS.amber;
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.arc(pt.x, pt.y, r + 9 + Math.sin(clock * 4) * 2, 0, Math.PI * 2);
      ctx.stroke();
    }
    label(ctx, def.name, pt.x, pt.y + r + 18, def.id === target ? COLORS.amber : COLORS.text, 18, 'center');
    label(ctx, 'TIER ' + def.tier + (out.visited ? ' · ' + out.open + ' OPEN' : ' · UNVISITED'), pt.x, pt.y + r + 40, COLORS.dim, 14, 'center');
    if (out.leads > 0) label(ctx, 'RELIC LEAD', pt.x, pt.y - r - 16, COLORS.flame, 16, 'center');
    if (def.id === game.sysId) shipGlyph(ctx, pt.x - r - 18, pt.y, 0, 14, '#ffffff');
  }
  drawLanePanel(ctx, game, target);
}

/** Right panel: the price of the selected lane and what waits there. */
function drawLanePanel(ctx, game, target) {
  const def = systemById(target);
  const cost = laneCost(game, target);
  const out = systemOutlook(game, target);
  const x = 880;
  const y = 120;
  const w = 380;
  panel(ctx, x, y, w, 500, COLORS.amber);
  text(ctx, 'LANE TO', x + 22, y + 28, COLORS.dim, 13);
  text(ctx, def.name, x + 22, y + 60, COLORS.amber, 28);
  font(ctx, 14, 'normal');
  const lines = wrap(ctx, def.blurb, w - 44);
  for (let i = 0; i < lines.length; i += 1) text(ctx, lines[i], x + 22, y + 94 + i * 20, COLORS.dim, 14, 'left', 'normal');
  const gy = y + 150;
  const ship = game.ship;
  gauge(ctx, x + 22, gy, w - 44, cost.fuel / ship.fuelMax, cost.fuel > ship.fuel ? COLORS.coral : COLORS.amber, 'FUEL COST', cost.fuel + '  (HAVE ' + Math.round(ship.fuel) + ')');
  gauge(ctx, x + 22, gy + 44, w - 44, cost.oxygen / 100, cost.oxygen >= game.oxygen ? COLORS.coral : COLORS.cyan, 'OXYGEN COST', cost.oxygen + '%  (HAVE ' + Math.round(game.oxygen) + '%)');
  const rows = [
    ['TIER', 'x' + def.tier + ' ON EVERY FIND'],
    ['OPEN SITES', String(out.open)],
    ['RELICS LEFT', String(out.relics)],
    ['RELIC LEADS', out.leads ? out.leads + ' POINT HERE' : 'NONE'],
    ['VISITED', out.visited ? 'YES' : 'NO — UNSCANNED'],
  ];
  for (let i = 0; i < rows.length; i += 1) {
    const ry = gy + 104 + i * 30;
    text(ctx, rows[i][0], x + 22, ry, COLORS.dim, 13);
    text(ctx, rows[i][1], x + w - 22, ry, i === 2 && out.relics ? COLORS.flame : COLORS.text, 14, 'right');
  }
  const ok = game.map.armed && cost.fuel <= ship.fuel;
  panel(ctx, x + 22, y + 430, w - 44, 46, ok ? COLORS.lime : COLORS.coral, ok ? 'rgba(40,80,30,0.6)' : 'rgba(80,20,30,0.5)');
  text(ctx, ok ? 'ENTER  JUMP — PAID ON COMMIT' : (game.map.armed ? 'NOT ENOUGH FUEL' : 'NOT ARMED — ESC TO FLY OUT'), x + w / 2, y + 453, ok ? COLORS.lime : COLORS.coral, 14, 'center');
  label(ctx, '←/→ CHOOSE LANE · ENTER JUMP · ESC BACK', VIEW.width / 2 - 200, VIEW.height - 50, COLORS.dim, 12, 'center');
}
