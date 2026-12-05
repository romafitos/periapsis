// render/surface_view.js — the ground: a sky coloured by the world, the
// star and the system's giant hanging overhead, two ridgelines of parallax,
// the terrain with its props, the lander, the survey beacons and the rover.
// A surveyed site raises a discovery card that shows how its value is made.

import { VIEW, COLORS, SURFACE } from '../config.js';
import { SITE_KINDS } from '../data/sites.js';
import { STAR_COLORS } from '../data/systems.js';
import { currentSystem } from '../state.js';
import { groundAt } from '../terrain.js';
import { fbm1 } from '../rng.js';
import { paintWorld } from './planets.js';
import { hexAlpha } from './backdrop.js';
import { label, text, panel, roundRect, font, wrap } from './text.js';

const SKIES = {
  rock: ['#2a1d2e', '#8a5a4a', '#5a3f36', '#3a2a26'],
  ice: ['#16294a', '#8fc4e6', '#cfe9f7', '#9cc4dc'],
  ocean: ['#0d2140', '#3f7fb8', '#2f5f7a', '#1d4058'],
  lava: ['#1a0806', '#8a2a12', '#2a1410', '#140a08'],
  jungle: ['#0e2a24', '#5aa080', '#2f6a3a', '#1f4a2a'],
  crystal: ['#1d1236', '#9a6ad0', '#6a4aa0', '#3a2a66'],
  ash: ['#1e1e24', '#8a8680', '#6a6660', '#46433f'],
};

/** Draw the surface scene (world first, then HUD bits that belong to it). */
export function drawSurface(ctx, game, clock) {
  const s = game.surface;
  const sys = currentSystem(game);
  const kind = s.terrain.kind;
  const sky = SKIES[kind] || SKIES.rock;
  const cam = s.camera;

  const g = ctx.createLinearGradient(0, 0, 0, VIEW.height);
  g.addColorStop(0, sky[0]);
  g.addColorStop(0.7, sky[1]);
  g.addColorStop(1, sky[1]);
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, VIEW.width, VIEW.height);
  drawSkyStars(ctx, s.terrain.far, kind);
  drawSkyBodies(ctx, sys, cam);
  drawRidge(ctx, s.terrain.seed + 7, cam * 0.18, 330, 90, hexAlpha(sky[3], 0.55));
  drawRidge(ctx, s.terrain.seed + 13, cam * 0.4, 390, 70, sky[3]);
  drawGround(ctx, s.terrain, cam, sky, kind);
  drawProps(ctx, s.terrain, cam, kind, clock);
  drawLander(ctx, s.terrain, cam);
  for (const spot of s.sites) drawSite(ctx, s, spot, cam, clock);
  drawRover(ctx, s.rover, cam, clock);
  if (s.card) drawCard(ctx, s.card, s.rover.y);
  label(ctx, s.body.name + ' — ' + kind.toUpperCase() + ' WORLD · LANDED CHAIN x' + s.mult, VIEW.width / 2, VIEW.height - 80, COLORS.text, 18, 'center');
  const dist = Math.round(Math.abs(s.rover.x - s.terrain.lander) / 10);
  label(ctx, 'A/D DRIVE · HOLD E AT A SITE TO SURVEY · L AT THE LANDER TO LIFT OFF (' + dist + ' m BACK)', VIEW.width / 2, VIEW.height - 50, COLORS.dim, 12, 'center');
}

function drawSkyStars(ctx, far, kind) {
  if (kind === 'ice' || kind === 'jungle') return;
  ctx.fillStyle = 'rgba(255,255,255,0.7)';
  for (let i = 0; i < far.length; i += 1) {
    ctx.fillRect(far[i] * VIEW.width, ((far[(i + 7) % far.length] * 260) | 0) + 10, 1.6, 1.6);
  }
}

function drawSkyBodies(ctx, sys, cam) {
  const star = STAR_COLORS[sys.def.star];
  const sx = 980 - cam * 0.05;
  const glow = ctx.createRadialGradient(sx, 150, 10, sx, 150, 160);
  glow.addColorStop(0, star.glow);
  glow.addColorStop(1, hexAlpha(star.glow, 0));
  ctx.fillStyle = glow;
  ctx.fillRect(sx - 160, -10, 320, 320);
  ctx.fillStyle = star.core;
  ctx.beginPath();
  ctx.arc(sx, 150, 34, 0, Math.PI * 2);
  ctx.fill();
  const giant = sys.bodies.find((b) => b.kind === 'gas');
  if (giant) paintWorld(ctx, giant.world, 300 - cam * 0.08, 170, 110, 0.1);
}

function drawRidge(ctx, seed, offset, base, amp, color) {
  ctx.fillStyle = color;
  ctx.beginPath();
  ctx.moveTo(0, VIEW.height);
  for (let x = 0; x <= VIEW.width; x += 16) {
    ctx.lineTo(x, base - fbm1(seed, (x + offset) * 0.004, 4) * amp);
  }
  ctx.lineTo(VIEW.width, VIEW.height);
  ctx.closePath();
  ctx.fill();
}

function drawGround(ctx, terrain, cam, sky, kind) {
  const g = ctx.createLinearGradient(0, 380, 0, VIEW.height);
  g.addColorStop(0, sky[2]);
  g.addColorStop(1, sky[3]);
  ctx.fillStyle = g;
  ctx.beginPath();
  ctx.moveTo(0, VIEW.height);
  for (let x = 0; x <= VIEW.width; x += 8) ctx.lineTo(x, groundAt(terrain, x + cam));
  ctx.lineTo(VIEW.width, VIEW.height);
  ctx.closePath();
  ctx.fill();
  ctx.strokeStyle = kind === 'lava' ? '#ff7a2a' : 'rgba(255,255,255,0.35)';
  ctx.lineWidth = kind === 'lava' ? 3 : 2;
  ctx.beginPath();
  for (let x = 0; x <= VIEW.width; x += 8) {
    const y = groundAt(terrain, x + cam);
    if (x === 0) ctx.moveTo(x, y);
    else ctx.lineTo(x, y);
  }
  ctx.stroke();
}

function drawProps(ctx, terrain, cam, kind, clock) {
  for (const pr of terrain.props) {
    const x = pr.x - cam;
    if (x < -60 || x > VIEW.width + 60) continue;
    const y = groundAt(terrain, pr.x);
    const s = pr.s;
    if (kind === 'crystal') {
      ctx.fillStyle = pr.v > 0.5 ? '#e6b8ff' : '#a77de0';
      ctx.beginPath();
      ctx.moveTo(x - 8 * s, y + 2);
      ctx.lineTo(x - 2 * s, y - 46 * s);
      ctx.lineTo(x + 6 * s, y + 2);
      ctx.fill();
    } else if (kind === 'jungle') {
      ctx.fillStyle = '#1f4a2a';
      ctx.fillRect(x - 2, y - 40 * s, 4, 40 * s);
      ctx.fillStyle = pr.v > 0.5 ? '#3f8f3a' : '#5ab04a';
      ctx.beginPath();
      ctx.ellipse(x, y - 44 * s, 20 * s, 12 * s, 0, 0, Math.PI * 2);
      ctx.fill();
    } else if (kind === 'ice') {
      ctx.fillStyle = 'rgba(230,248,255,0.9)';
      ctx.beginPath();
      ctx.moveTo(x - 10 * s, y + 2);
      ctx.lineTo(x, y - 30 * s);
      ctx.lineTo(x + 10 * s, y + 2);
      ctx.fill();
    } else if (kind === 'lava') {
      ctx.fillStyle = 'rgba(255,' + (110 + Math.round(40 * Math.sin(clock * 3 + pr.v * 9))) + ',40,0.85)';
      ctx.beginPath();
      ctx.ellipse(x, y + 6, 22 * s, 4 * s, 0, 0, Math.PI * 2);
      ctx.fill();
    } else if (kind === 'ocean') {
      ctx.fillStyle = 'rgba(120,200,255,0.5)';
      ctx.fillRect(x - 18 * s, y + 4, 36 * s, 3);
    } else {
      ctx.fillStyle = pr.v > 0.5 ? 'rgba(40,30,30,0.6)' : 'rgba(200,190,180,0.35)';
      ctx.beginPath();
      ctx.ellipse(x, y, 12 * s, 7 * s, 0, Math.PI, 0);
      ctx.fill();
    }
  }
}

function drawLander(ctx, terrain, cam) {
  const x = terrain.lander - cam;
  const y = groundAt(terrain, terrain.lander);
  ctx.strokeStyle = '#c9d3e6';
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.moveTo(x - 30, y); ctx.lineTo(x - 16, y - 26);
  ctx.moveTo(x + 30, y); ctx.lineTo(x + 16, y - 26);
  ctx.stroke();
  ctx.fillStyle = COLORS.hull;
  roundRect(ctx, x - 24, y - 64, 48, 40, 10);
  ctx.fill();
  ctx.fillStyle = COLORS.stripe;
  ctx.fillRect(x - 24, y - 46, 48, 6);
  ctx.fillStyle = COLORS.cyan;
  ctx.beginPath();
  ctx.arc(x, y - 54, 7, 0, Math.PI * 2);
  ctx.fill();
  label(ctx, 'LANDER', x, y - 80, COLORS.text, 12, 'center');
}

function drawSite(ctx, s, spot, cam, clock) {
  const x = spot.x - cam;
  if (x < -80 || x > VIEW.width + 80) return;
  const y = groundAt(s.terrain, spot.x);
  const k = SITE_KINDS[spot.site.kind];
  const done = spot.site.done;
  const beam = ctx.createLinearGradient(0, y - 136, 0, y);
  beam.addColorStop(0, hexAlpha(k.color, 0));
  beam.addColorStop(1, hexAlpha(k.color, done ? 0.12 : 0.45 + 0.1 * Math.sin(clock * 4)));
  ctx.fillStyle = beam;
  ctx.fillRect(x - 10, y - 136, 20, 136);
  drawSiteShape(ctx, spot.site.kind, x, y, k.color);
  label(ctx, (done ? 'SURVEYED · ' : '') + k.label, x, y - 150, done ? COLORS.dim : k.color, 15, 'center');
  if (!done && spot.progress > 0) {
    ctx.strokeStyle = COLORS.text;
    ctx.lineWidth = 5;
    ctx.beginPath();
    ctx.arc(x, y - 96, 22, -Math.PI / 2, -Math.PI / 2 + spot.progress * Math.PI * 2);
    ctx.stroke();
    label(ctx, Math.round(spot.progress * 100) + '%', x, y - 96, COLORS.text, 12, 'center');
  }
}

function drawSiteShape(ctx, kind, x, y, color) {
  ctx.fillStyle = color;
  ctx.strokeStyle = 'rgba(0,0,0,0.5)';
  ctx.lineWidth = 2;
  ctx.beginPath();
  if (kind === 'relic') {
    ctx.moveTo(x, y - 58); ctx.lineTo(x + 16, y - 30); ctx.lineTo(x, y - 2); ctx.lineTo(x - 16, y - 30);
  } else if (kind === 'wreck') {
    ctx.moveTo(x - 34, y); ctx.lineTo(x - 10, y - 26); ctx.lineTo(x + 30, y - 18); ctx.lineTo(x + 36, y);
  } else if (kind === 'spire') {
    ctx.moveTo(x - 10, y); ctx.lineTo(x - 3, y - 70); ctx.lineTo(x + 3, y - 70); ctx.lineTo(x + 10, y);
  } else if (kind === 'signal') {
    ctx.moveTo(x - 3, y); ctx.lineTo(x - 3, y - 50); ctx.lineTo(x + 3, y - 50); ctx.lineTo(x + 3, y);
    ctx.moveTo(x + 14, y - 50); ctx.arc(x, y - 50, 14, 0, Math.PI * 2);
  } else if (kind === 'cave') {
    ctx.ellipse(x, y - 2, 30, 24, 0, Math.PI, 0);
  } else if (kind === 'geyser') {
    ctx.moveTo(x - 16, y); ctx.lineTo(x - 4, y - 10); ctx.lineTo(x + 4, y - 10); ctx.lineTo(x + 16, y);
  } else if (kind === 'fossil') {
    ctx.ellipse(x, y - 12, 24, 12, 0, 0, Math.PI * 2);
  } else {
    ctx.moveTo(x - 20, y); ctx.lineTo(x - 8, y - 18); ctx.lineTo(x + 6, y - 12); ctx.lineTo(x + 20, y);
  }
  ctx.closePath();
  ctx.fill();
  ctx.stroke();
}

function drawRover(ctx, rover, cam, clock) {
  const x = rover.x - cam;
  const y = rover.y;
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(rover.tilt);
  ctx.scale(ROVER_SCALE, ROVER_SCALE);
  const beam = ctx.createLinearGradient(24, -6, 160, 0);
  beam.addColorStop(0, 'rgba(255,250,210,0.35)');
  beam.addColorStop(1, 'rgba(255,250,210,0)');
  ctx.fillStyle = beam;
  ctx.beginPath();
  ctx.moveTo(26, -8); ctx.lineTo(170, -30); ctx.lineTo(170, 14); ctx.closePath();
  ctx.fill();
  ctx.fillStyle = COLORS.hull;
  ctx.strokeStyle = '#0a1020';
  ctx.lineWidth = 2;
  roundRect(ctx, -26, -20, 52, 16, 5);
  ctx.fill();
  ctx.stroke();
  ctx.fillStyle = COLORS.stripe;
  ctx.fillRect(-26, -12, 52, 3);
  ctx.fillStyle = COLORS.cyan;
  roundRect(ctx, 4, -30, 18, 11, 4);
  ctx.fill();
  ctx.strokeStyle = '#c9d3e6';
  ctx.beginPath();
  ctx.moveTo(-18, -20); ctx.lineTo(-22, -40);
  ctx.stroke();
  ctx.fillStyle = Math.sin(clock * 6) > 0 ? COLORS.coral : '#5a2a2a';
  ctx.beginPath();
  ctx.arc(-22, -41, 3, 0, Math.PI * 2);
  ctx.fill();
  for (const wx of [-17, 0, 17]) {
    ctx.fillStyle = '#20283a';
    ctx.beginPath();
    ctx.arc(wx, 0, 8, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = '#8ea3c8';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(wx + Math.cos(rover.wheel) * 6, Math.sin(rover.wheel) * 6);
    ctx.lineTo(wx - Math.cos(rover.wheel) * 6, -Math.sin(rover.wheel) * 6);
    ctx.stroke();
  }
  ctx.restore();
}

/** The discovery card: what was found and how its value was made.
 * It sits in whichever half of the screen the rover is not in. */
function drawCard(ctx, card, roverY) {
  const w = 640;
  const h = card.effect ? 206 : 172;
  const x = VIEW.width / 2 - w / 2;
  const y = roverY > 380 ? 96 : 418;
  ctx.globalAlpha = Math.min(1, card.time / 0.4);
  panel(ctx, x, y, w, h, card.color, 'rgba(8,12,28,0.94)');
  text(ctx, card.label, x + 24, y + 28, card.color, 18);
  text(ctx, card.title, x + 24, y + 64, COLORS.text, card.relic ? 32 : 26);
  font(ctx, 16, 'normal');
  const lines = wrap(ctx, card.line, w - 48);
  text(ctx, lines[0] || '', x + 24, y + 100, COLORS.dim, 16, 'left', 'normal');
  text(ctx, card.base + ' x T' + card.tier + ' x CHAIN x' + card.mult + ' = +' + card.value + ' DATA (CARRIED)', x + 24, y + 140, COLORS.amber, 19);
  if (card.effect) text(ctx, 'CHANGES YOUR NEXT MOVE: ' + card.effect, x + 24, y + 176, COLORS.lime, 18);
  ctx.globalAlpha = 1;
}

/** The rover is drawn larger than life so it reads as a vehicle at a glance. */
const ROVER_SCALE = 1.5;

export { SURFACE };
