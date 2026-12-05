// render/text.js — small drawing helpers shared by every view: labels with
// a dark halo so they read over planets, rounded panels, bars and fitting
// long text into a width.

import { FONT, COLORS } from '../config.js';

/** Set a bold or regular font of a pixel size. */
export function font(ctx, size, weight = 'bold') {
  ctx.font = weight + ' ' + size + 'px ' + FONT;
}

/** Text with a dark halo: legible over any background. */
export function label(ctx, text, x, y, color = COLORS.text, size = 14, align = 'left', weight = 'bold') {
  font(ctx, size, weight);
  ctx.textAlign = align;
  ctx.textBaseline = 'middle';
  ctx.lineJoin = 'round';
  ctx.lineWidth = Math.max(3, size * 0.28);
  ctx.strokeStyle = 'rgba(4, 7, 18, 0.85)';
  ctx.strokeText(text, x, y);
  ctx.fillStyle = color;
  ctx.fillText(text, x, y);
}

/** Plain text, no halo (inside panels). */
export function text(ctx, str, x, y, color = COLORS.text, size = 14, align = 'left', weight = 'bold') {
  font(ctx, size, weight);
  ctx.textAlign = align;
  ctx.textBaseline = 'middle';
  ctx.fillStyle = color;
  ctx.fillText(str, x, y);
}

/** Shorten a string with an ellipsis until it fits `width` at the current font. */
export function fit(ctx, str, width) {
  if (ctx.measureText(str).width <= width) return str;
  let s = str;
  while (s.length > 1 && ctx.measureText(s + '…').width > width) s = s.slice(0, -1);
  return s + '…';
}

/** Rounded rectangle path. */
export function roundRect(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}

/** A translucent instrument panel with a thin edge. */
export function panel(ctx, x, y, w, h, edge = COLORS.panelEdge, fill = COLORS.panel) {
  roundRect(ctx, x, y, w, h, 10);
  ctx.fillStyle = fill;
  ctx.fill();
  ctx.lineWidth = 1.5;
  ctx.strokeStyle = edge;
  ctx.stroke();
}

/** A horizontal gauge: label, bar and value. */
export function gauge(ctx, x, y, w, frac, color, name, value, size = 12) {
  text(ctx, name, x, y, COLORS.dim, size);
  const bx = x;
  const by = y + size - 1;
  const bh = Math.round(size * 0.75);
  roundRect(ctx, bx, by, w, bh, 4);
  ctx.fillStyle = 'rgba(255,255,255,0.08)';
  ctx.fill();
  const f = Math.max(0, Math.min(1, frac));
  if (f > 0) {
    roundRect(ctx, bx, by, Math.max(bh, w * f), bh, 4);
    ctx.fillStyle = color;
    ctx.fill();
  }
  text(ctx, value, x + w, y, COLORS.text, size + 1, 'right');
}

/** Wrap text into lines no wider than `width`; returns the lines. */
export function wrap(ctx, str, width) {
  const words = str.split(' ');
  const lines = [];
  let line = '';
  for (const w of words) {
    const test = line ? line + ' ' + w : w;
    if (ctx.measureText(test).width > width && line) {
      lines.push(line);
      line = w;
    } else {
      line = test;
    }
  }
  if (line) lines.push(line);
  return lines;
}
