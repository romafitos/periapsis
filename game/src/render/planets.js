// render/planets.js — paints a world so it reads as a place at a glance:

import { hashString, makeRng, range } from '../rng.js';

const PALETTES = {
  rock: ['#a08570', '#6e5a4d', '#c4ab92'],
  ash: ['#aaa6a2', '#76726e', '#d6d0c8'],
  ocean: ['#2368b8', '#17447f', '#46a0e6'],
  jungle: ['#42963c', '#2a6528', '#86cc62'],
  ice: ['#dcf2ff', '#a6cfea', '#ffffff'],
  lava: ['#3c1b14', '#1f0e0a', '#ff6a2a'],
  crystal: ['#ad82e6', '#6b48b0', '#f4ccff'],
};

const GAS = {
  hearth: ['#dba65e', '#b5763b', '#f4d69e', '#8f5a2e'],
  vesper: ['#eadab4', '#c9a878', '#f8eed6', '#a9825a'],
  tallow: ['#cc684c', '#8f3a2c', '#eca47e', '#6a2a22'],
  meridian: ['#6194e4', '#3a62b8', '#aecbff', '#2b4a8f'],
  ossuary: ['#cdc9c0', '#9c978c', '#efebdf', '#77736a'],
  lantern: ['#62d3db', '#2f9aa8', '#bcf6f6', '#1f6f7a'],
  hollow: ['#9e7cdc', '#6a4ab0', '#d6c0ff', '#4a3088'],
  ember: ['#ec8e3c', '#b8561f', '#ffc67e', '#8a3a14'],
};

const ATMOS = {
  ocean: 'rgba(120,190,255,0.55)',
  jungle: 'rgba(150,240,170,0.45)',
  ice: 'rgba(210,240,255,0.5)',
  gas: 'rgba(255,255,255,0.28)',
  lava: 'rgba(255,120,60,0.45)',
  crystal: 'rgba(230,180,255,0.45)',
};

const cache = new Map();

function texture(world, pr) {
  const size = Math.max(8, Math.ceil(pr * 2));
  const key = world.name + ':' + size;
  let c = cache.get(key);
  if (c) return c;
  c = document.createElement('canvas');
  c.width = size;
  c.height = size;
  const g = c.getContext('2d');
  const rng = makeRng(hashString(world.name));
  g.save();
  g.beginPath();
  g.arc(size / 2, size / 2, size / 2, 0, Math.PI * 2);
  g.clip();
  if (world.kind === 'gas') paintGas(g, size, rng, gasPalette(world));
  else paintSolid(g, size, rng, world.kind);
  g.restore();
  cache.set(key, c);
  if (cache.size > 120) cache.delete(cache.keys().next().value);
  return c;
}

function paintGas(g, s, rng, pal) {
  g.fillStyle = pal[0];
  g.fillRect(0, 0, s, s);
  const bands = 9 + Math.floor(rng() * 5);
  for (let i = 0; i < bands; i += 1) {
    const y0 = (i / bands) * s;
    const h = s / bands * range(rng, 0.5, 1.1);
    const amp = s * range(rng, 0.006, 0.02);
    const freq = range(rng, 2, 5);
    const ph = rng() * 6.28;
    g.beginPath();
    g.moveTo(0, y0);
    for (let x = 0; x <= s; x += s / 24) g.lineTo(x, y0 + Math.sin(x / s * freq * 6.28 + ph) * amp);
    for (let x = s; x >= 0; x -= s / 24) g.lineTo(x, y0 + h + Math.sin(x / s * freq * 6.28 + ph + 1) * amp);
    g.closePath();
    g.fillStyle = pal[1 + (i % 3)];
    g.globalAlpha = range(rng, 0.35, 0.8);
    g.fill();
  }
  g.globalAlpha = 1;
  const cx = s * range(rng, 0.3, 0.7);
  const cy = s * range(rng, 0.55, 0.72);
  g.beginPath();
  g.ellipse(cx, cy, s * 0.11, s * 0.055, 0, 0, Math.PI * 2);
  g.fillStyle = pal[3];
  g.fill();
  g.beginPath();
  g.ellipse(cx, cy, s * 0.06, s * 0.028, 0, 0, Math.PI * 2);
  g.fillStyle = pal[2];
  g.fill();
}

function blob(g, cx, cy, r, rng, lumps = 9) {
  g.beginPath();
  for (let i = 0; i <= lumps; i += 1) {
    const a = (i / lumps) * Math.PI * 2;
    const rr = r * range(rng, 0.65, 1.2);
    const x = cx + Math.cos(a) * rr;
    const y = cy + Math.sin(a) * rr;
    if (i === 0) g.moveTo(x, y);
    else g.lineTo(x, y);
  }
  g.closePath();
}

function paintSolid(g, s, rng, kind) {
  const pal = PALETTES[kind] || PALETTES.rock;
  const grad = g.createLinearGradient(0, 0, s, s);
  grad.addColorStop(0, pal[2]);
  grad.addColorStop(0.5, pal[0]);
  grad.addColorStop(1, pal[1]);
  g.fillStyle = grad;
  g.fillRect(0, 0, s, s);
  if (kind === 'ocean' || kind === 'jungle') {
    const land = kind === 'ocean' ? ['#5f9c4a', '#c8b27a'] : ['#24581f', '#5a8f3a'];
    for (let i = 0; i < 6; i += 1) {
      blob(g, range(rng, 0, s), range(rng, 0, s), s * range(rng, 0.1, 0.24), rng, 11);
      g.fillStyle = land[i % 2];
      g.globalAlpha = 0.9;
      g.fill();
    }
    g.globalAlpha = 0.5;
    g.fillStyle = '#ffffff';
    for (let i = 0; i < 7; i += 1) {
      g.beginPath();
      g.ellipse(range(rng, 0, s), range(rng, 0, s), s * range(rng, 0.12, 0.3), s * range(rng, 0.02, 0.05), range(rng, -0.4, 0.4), 0, Math.PI * 2);
      g.fill();
    }
  } else if (kind === 'ice') {
    g.strokeStyle = 'rgba(90,150,200,0.55)';
    g.lineWidth = Math.max(1, s * 0.012);
    for (let i = 0; i < 9; i += 1) {
      g.beginPath();
      let x = range(rng, 0, s);
      let y = range(rng, 0, s);
      g.moveTo(x, y);
      for (let k = 0; k < 4; k += 1) {
        x += range(rng, -s * 0.18, s * 0.18);
        y += range(rng, -s * 0.18, s * 0.18);
        g.lineTo(x, y);
      }
      g.stroke();
    }
    g.fillStyle = 'rgba(255,255,255,0.85)';
    g.beginPath();
    g.ellipse(s / 2, 0, s * 0.5, s * 0.16, 0, 0, Math.PI * 2);
    g.fill();
  } else if (kind === 'lava') {
    g.strokeStyle = '#ff7a2a';
    g.shadowColor = '#ffb347';
    g.shadowBlur = s * 0.04;
    g.lineWidth = Math.max(1.2, s * 0.02);
    for (let i = 0; i < 12; i += 1) {
      g.beginPath();
      let x = range(rng, 0, s);
      let y = range(rng, 0, s);
      g.moveTo(x, y);
      for (let k = 0; k < 5; k += 1) {
        x += range(rng, -s * 0.14, s * 0.14);
        y += range(rng, -s * 0.14, s * 0.14);
        g.lineTo(x, y);
      }
      g.stroke();
    }
    g.shadowBlur = 0;
    for (let i = 0; i < 5; i += 1) {
      blob(g, range(rng, 0, s), range(rng, 0, s), s * range(rng, 0.04, 0.09), rng, 7);
      g.fillStyle = '#ff9a3c';
      g.fill();
    }
  } else if (kind === 'crystal') {
    for (let i = 0; i < 16; i += 1) {
      const cx = range(rng, 0, s);
      const cy = range(rng, 0, s);
      const r = s * range(rng, 0.08, 0.2);
      g.beginPath();
      const sides = 3 + Math.floor(rng() * 3);
      for (let k = 0; k < sides; k += 1) {
        const a = rng() * 6.28;
        g.lineTo(cx + Math.cos(a) * r, cy + Math.sin(a) * r);
      }
      g.closePath();
      g.fillStyle = i % 3 === 0 ? pal[2] : i % 3 === 1 ? pal[1] : '#8a5fd0';
      g.globalAlpha = 0.65;
      g.fill();
    }
    g.globalAlpha = 1;
  }
  if (kind === 'rock' || kind === 'ash' || kind === 'ice' || kind === 'crystal') {
    const n = kind === 'crystal' ? 3 : 10;
    for (let i = 0; i < n; i += 1) {
      const cx = range(rng, 0, s);
      const cy = range(rng, 0, s);
      const r = s * range(rng, 0.025, 0.09);
      g.beginPath();
      g.arc(cx, cy, r, 0, Math.PI * 2);
      g.fillStyle = 'rgba(0,0,0,0.22)';
      g.fill();
      g.beginPath();
      g.arc(cx - r * 0.2, cy - r * 0.2, r * 0.8, 0, Math.PI * 2);
      g.strokeStyle = 'rgba(255,255,255,0.22)';
      g.lineWidth = Math.max(1, r * 0.2);
      g.stroke();
    }
  }
}

function ring(ctx, px, py, pr, front, tint) {
  ctx.save();
  ctx.translate(px, py);
  ctx.rotate(-0.38);
  ctx.beginPath();
  if (front) ctx.rect(-pr * 2.6, 0, pr * 5.2, pr * 2);
  else ctx.rect(-pr * 2.6, -pr * 2, pr * 5.2, pr * 2);
  ctx.clip();
  const bands = [[1.35, 0.1, 0.55], [1.55, 0.14, 0.75], [1.8, 0.06, 0.35], [1.98, 0.1, 0.6], [2.2, 0.05, 0.3]];
  for (const [rr, w, a] of bands) {
    ctx.beginPath();
    ctx.ellipse(0, 0, pr * rr, pr * rr * 0.3, 0, 0, Math.PI * 2);
    ctx.lineWidth = pr * w;
    ctx.strokeStyle = tint;
    ctx.globalAlpha = a;
    ctx.stroke();
  }
  ctx.restore();
}

/**
 * Paint a world at stage position (px, py) with pixel radius pr, lit from
 * direction `light` (radians, pointing from the world toward its star).
 */
export function paintWorld(ctx, world, px, py, pr, light) {
  const ringTint = world.kind === 'gas' ? gasPalette(world)[2] : '#ddd';
  const lx = Math.cos(light);
  const ly = Math.sin(light);
  if (pr > 10) halo(ctx, world, px, py, pr, lx, ly);
  if (world.ring) ring(ctx, px, py, pr, false, ringTint);
  const tex = texture(world, pr);
  ctx.drawImage(tex, px - pr, py - pr, pr * 2, pr * 2);
  ctx.save();
  ctx.beginPath();
  ctx.arc(px, py, pr, 0, Math.PI * 2);
  ctx.clip();
  const shade = ctx.createLinearGradient(px + lx * pr, py + ly * pr, px - lx * pr, py - ly * pr);
  shade.addColorStop(0, 'rgba(255,250,235,0.16)');
  shade.addColorStop(0.42, 'rgba(0,0,0,0)');
  shade.addColorStop(0.62, 'rgba(3,5,14,0.55)');
  shade.addColorStop(1, 'rgba(3,5,14,0.9)');
  ctx.fillStyle = shade;
  ctx.fillRect(px - pr, py - pr, pr * 2, pr * 2);
  const vol = ctx.createRadialGradient(px + lx * pr * 0.45, py + ly * pr * 0.45, pr * 0.05, px, py, pr);
  vol.addColorStop(0, 'rgba(255,255,255,0.28)');
  vol.addColorStop(0.35, 'rgba(255,255,255,0.04)');
  vol.addColorStop(0.8, 'rgba(0,0,0,0)');
  vol.addColorStop(1, 'rgba(0,0,10,0.45)');
  ctx.fillStyle = vol;
  ctx.fillRect(px - pr, py - pr, pr * 2, pr * 2);
  ctx.restore();
  const atmos = ATMOS[world.kind];
  if (atmos && pr > 6) {
    ctx.beginPath();
    ctx.arc(px, py, pr + Math.max(1.5, pr * 0.05), light - 1.4, light + 1.4);
    ctx.strokeStyle = atmos;
    ctx.lineWidth = Math.max(2, pr * 0.08);
    ctx.stroke();
  }
  if (world.ring) ring(ctx, px, py, pr, true, ringTint);
}

function gasPalette(world) {
  return GAS[world.sys] || Object.values(GAS)[hashString(world.sys) % 8];
}

function halo(ctx, world, px, py, pr, lx, ly) {
  const tint = world.kind === 'gas' ? gasPalette(world)[0] : (PALETTES[world.kind] || PALETTES.rock)[2];
  const g = ctx.createRadialGradient(px + lx * pr * 0.2, py + ly * pr * 0.2, pr * 0.9, px, py, pr * 1.9);
  g.addColorStop(0, hexA(tint, 0.32));
  g.addColorStop(1, hexA(tint, 0));
  ctx.fillStyle = g;
  ctx.fillRect(px - pr * 2, py - pr * 2, pr * 4, pr * 4);
}

function hexA(hex, a) {
  const n = parseInt(hex.slice(1), 16);
  return 'rgba(' + (n >> 16) + ',' + ((n >> 8) & 255) + ',' + (n & 255) + ',' + a + ')';
}

export function clearPlanetCache() {
  cache.clear();
}
