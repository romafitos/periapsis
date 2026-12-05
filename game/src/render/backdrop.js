// render/backdrop.js — deep space behind everything: three parallax star
// layers, a faint galactic band tinted by the local star, and the star
// itself with its corona. All seeded, so the sky is the same every visit.

import { VIEW, COLORS } from '../config.js';
import { makeRng, range } from '../rng.js';
import { STAR_COLORS } from '../data/systems.js';

const layers = [];
let band = null;

function buildLayers() {
  const rng = makeRng(77031);
  const specs = [[220, 0.08, 0.6, 1.0], [110, 0.2, 1.0, 1.4], [46, 0.42, 1.5, 2.0]];
  for (const [count, parallax, minR, maxR] of specs) {
    const stars = [];
    for (let i = 0; i < count; i += 1) {
      stars.push({ x: rng() * VIEW.width, y: rng() * VIEW.height, r: range(rng, minR, maxR), a: range(rng, 0.35, 1), hue: rng() });
    }
    layers.push({ parallax, stars });
  }
}

function buildBand() {
  band = document.createElement('canvas');
  band.width = VIEW.width;
  band.height = VIEW.height;
  const g = band.getContext('2d');
  const rng = makeRng(99101);
  g.translate(VIEW.width / 2, VIEW.height / 2);
  g.rotate(-0.42);
  for (let i = 0; i < 26; i += 1) {
    const x = range(rng, -900, 900);
    const y = range(rng, -90, 90);
    const r = range(rng, 90, 260);
    const grad = g.createRadialGradient(x, y, 0, x, y, r);
    const c = i % 3 === 0 ? '120,90,200' : i % 3 === 1 ? '60,110,200' : '200,120,160';
    grad.addColorStop(0, 'rgba(' + c + ',0.10)');
    grad.addColorStop(1, 'rgba(' + c + ',0)');
    g.fillStyle = grad;
    g.fillRect(x - r, y - r, r * 2, r * 2);
  }
}

/** Fill the stage with space and parallax stars for a camera position. */
export function drawBackdrop(ctx, camX, camY, starKind) {
  if (layers.length === 0) buildLayers();
  if (!band) buildBand();
  const bg = ctx.createLinearGradient(0, 0, 0, VIEW.height);
  bg.addColorStop(0, COLORS.voidHigh);
  bg.addColorStop(1, COLORS.void);
  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, VIEW.width, VIEW.height);
  ctx.drawImage(band, 0, 0);
  for (const layer of layers) {
    const ox = -camX * layer.parallax;
    const oy = -camY * layer.parallax;
    for (const s of layer.stars) {
      const x = ((s.x + ox) % VIEW.width + VIEW.width) % VIEW.width;
      const y = ((s.y + oy) % VIEW.height + VIEW.height) % VIEW.height;
      ctx.globalAlpha = s.a;
      ctx.fillStyle = s.hue < 0.15 ? '#ffd9a8' : s.hue > 0.85 ? '#a8c8ff' : '#ffffff';
      ctx.fillRect(x, y, s.r, s.r);
    }
  }
  ctx.globalAlpha = 1;
  const tint = STAR_COLORS[starKind];
  if (tint) {
    ctx.fillStyle = tint.tint;
    ctx.fillRect(0, 0, VIEW.width, VIEW.height);
  }
}

/** The local star: glow, corona spikes and a bright core. */
export function drawStar(ctx, px, py, pr, starKind, clock) {
  const c = STAR_COLORS[starKind] || STAR_COLORS.yellow;
  const glowR = pr * 4.2;
  const glow = ctx.createRadialGradient(px, py, pr * 0.4, px, py, glowR);
  glow.addColorStop(0, c.glow);
  glow.addColorStop(0.25, hexAlpha(c.glow, 0.45));
  glow.addColorStop(1, hexAlpha(c.glow, 0));
  ctx.fillStyle = glow;
  ctx.fillRect(px - glowR, py - glowR, glowR * 2, glowR * 2);
  ctx.save();
  ctx.translate(px, py);
  ctx.rotate(clock * 0.05);
  ctx.strokeStyle = hexAlpha(c.glow, 0.35);
  ctx.lineWidth = Math.max(1, pr * 0.06);
  for (let i = 0; i < 12; i += 1) {
    const a = (i / 12) * Math.PI * 2;
    const len = pr * (1.6 + 0.5 * Math.sin(i * 2.7 + clock));
    ctx.beginPath();
    ctx.moveTo(Math.cos(a) * pr, Math.sin(a) * pr);
    ctx.lineTo(Math.cos(a) * len, Math.sin(a) * len);
    ctx.stroke();
  }
  ctx.restore();
  const core = ctx.createRadialGradient(px - pr * 0.25, py - pr * 0.25, 0, px, py, pr);
  core.addColorStop(0, '#ffffff');
  core.addColorStop(0.6, c.core);
  core.addColorStop(1, c.glow);
  ctx.fillStyle = core;
  ctx.beginPath();
  ctx.arc(px, py, pr, 0, Math.PI * 2);
  ctx.fill();
}

/** '#rrggbb' plus alpha to an rgba() string. */
export function hexAlpha(hex, a) {
  const n = parseInt(hex.slice(1), 16);
  return 'rgba(' + ((n >> 16) & 255) + ',' + ((n >> 8) & 255) + ',' + (n & 255) + ',' + a + ')';
}
