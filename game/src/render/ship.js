// render/ship.js — the survey ship PERIWINKLE: a white swept-wing hull with
// an orange spine stripe, twin engine pods and a cyan canopy. Drawn at a
// fixed screen size so its silhouette always reads, with a layered flame
// when the engine burns and side puffs when it turns.

import { COLORS } from '../config.js';

/** Draw the ship at stage (x, y) pointing along `angle`. */
export function drawShip(ctx, x, y, angle, scale, burning, turning, clock, flash = 0) {
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(angle);
  ctx.scale(scale, scale);
  if (burning) drawFlame(ctx, clock);
  if (turning) {
    ctx.fillStyle = 'rgba(200,240,255,0.8)';
    const side = turning > 0 ? -1 : 1;
    ctx.beginPath();
    ctx.ellipse(14, side * 9, 4, 2, side * 0.6, 0, Math.PI * 2);
    ctx.fill();
  }
  // Soft glow so the hull separates from dark space.
  ctx.shadowColor = 'rgba(160,220,255,0.55)';
  ctx.shadowBlur = 10;
  // Wings.
  ctx.fillStyle = '#c9d3e6';
  ctx.strokeStyle = '#0a1020';
  ctx.lineWidth = 1.6;
  for (const side of [-1, 1]) {
    ctx.beginPath();
    ctx.moveTo(4, side * 5);
    ctx.lineTo(-11, side * 21);
    ctx.lineTo(-19, side * 21);
    ctx.lineTo(-12, side * 6);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
  }
  ctx.shadowBlur = 0;
  // Engine pods.
  ctx.fillStyle = '#7d8aa6';
  for (const side of [-1, 1]) {
    ctx.beginPath();
    ctx.rect(-22, side * 8 - 3, 12, 6);
    ctx.fill();
    ctx.stroke();
  }
  // Hull.
  ctx.fillStyle = COLORS.hull;
  ctx.beginPath();
  ctx.moveTo(26, 0);
  ctx.lineTo(11, -5.5);
  ctx.lineTo(-6, -7.5);
  ctx.lineTo(-17, -6);
  ctx.lineTo(-19, 0);
  ctx.lineTo(-17, 6);
  ctx.lineTo(-6, 7.5);
  ctx.lineTo(11, 5.5);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();
  // Spine stripe.
  ctx.strokeStyle = COLORS.stripe;
  ctx.lineWidth = 2.4;
  ctx.beginPath();
  ctx.moveTo(18, 0);
  ctx.lineTo(-16, 0);
  ctx.stroke();
  // Canopy.
  ctx.fillStyle = COLORS.cyan;
  ctx.beginPath();
  ctx.ellipse(10, 0, 5, 2.8, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = 'rgba(255,255,255,0.8)';
  ctx.beginPath();
  ctx.ellipse(11.5, -0.9, 1.8, 0.9, 0, 0, Math.PI * 2);
  ctx.fill();
  if (flash > 0) {
    ctx.globalAlpha = Math.min(1, flash) * 0.6;
    ctx.fillStyle = COLORS.coral;
    ctx.beginPath();
    ctx.arc(0, 0, 24, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.restore();
}

/** The engine flame: three nested tongues that flicker with the clock. */
function drawFlame(ctx, clock) {
  const f = 0.8 + 0.2 * Math.sin(clock * 47) + 0.1 * Math.sin(clock * 83);
  const layers = [
    ['rgba(255,110,40,0.55)', 30, 7],
    ['rgba(255,190,80,0.85)', 21, 4.6],
    ['rgba(255,250,220,0.95)', 12, 2.4],
  ];
  for (const side of [-1, 1]) {
    for (const [color, len, w] of layers) {
      ctx.fillStyle = color;
      ctx.beginPath();
      ctx.moveTo(-22, side * 8 - w);
      ctx.quadraticCurveTo(-22 - len * f * 0.6, side * 8 - w * 0.8, -22 - len * f, side * 8);
      ctx.quadraticCurveTo(-22 - len * f * 0.6, side * 8 + w * 0.8, -22, side * 8 + w);
      ctx.closePath();
      ctx.fill();
    }
  }
}

/** A tiny ship glyph for the minimap and chart. */
export function shipGlyph(ctx, x, y, angle, size = 7, color = COLORS.hull) {
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(angle);
  ctx.fillStyle = color;
  ctx.beginPath();
  ctx.moveTo(size, 0);
  ctx.lineTo(-size * 0.7, -size * 0.6);
  ctx.lineTo(-size * 0.35, 0);
  ctx.lineTo(-size * 0.7, size * 0.6);
  ctx.closePath();
  ctx.fill();
  ctx.restore();
}
