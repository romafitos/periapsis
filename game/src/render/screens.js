// render/screens.js — the title card, the help overlay and the results
// screen. The results screen names the ending and its cause in one line,
// then shows what was filed, what was lost, and the run's numbers.

import { VIEW, COLORS, BANK } from '../config.js';
import { ENDINGS, endingText } from '../data/endings.js';
import { SITE_KINDS } from '../data/sites.js';
import { ANOMALY_KINDS } from '../data/anomalies.js';
import { finalScore } from '../rules.js';
import { drawBackdrop } from './backdrop.js';
import { paintWorld } from './planets.js';
import { drawShip } from './ship.js';
import { label, text, panel, font, fit } from './text.js';

const TITLE_GIANT = { name: 'OLD VESPER', kind: 'gas', sys: 'vesper', ring: true };

/** Title card: the ship slinging past a ringed giant, the rule, the keys. */
export function drawTitle(ctx, clock) {
  drawBackdrop(ctx, clock * 6, clock * 2, 'orange');
  paintWorld(ctx, TITLE_GIANT, 900, 400, 190, Math.PI * 1.15);
  const a = clock * 0.35;
  const px = 900 + Math.cos(a) * 300;
  const py = 400 + Math.sin(a) * 120;
  drawShip(ctx, px, py, a + Math.PI / 2 + 0.3, 1.6, true, 0, clock);
  label(ctx, 'PERIAPSIS', 80, 170, COLORS.amber, 84);
  label(ctx, 'BURN AND YOU PAY. COAST AND GRAVITY PAYS YOU.', 84, 236, COLORS.text, 22);
  const lines = [
    '8 systems · 32 worlds · 48 survey sites · 12 relics · 16 anomalies · 6 modules · 4 endings',
    'Every close pass of a world made without burning adds +1 to the coast chain (up to x5).',
    'Everything you find is multiplied by the chain. Burn the engine and the chain breaks.',
    'Finds are carried until a relay files them. Lose the ship, lose what you carried.',
  ];
  for (let i = 0; i < lines.length; i += 1) label(ctx, lines[i], 84, 290 + i * 28, i === 0 ? COLORS.cyan : COLORS.dim, 15, 'left', i === 0 ? 'bold' : 'normal');
  panel(ctx, 84, 430, 470, 150);
  const keys = [['W / ↑', 'burn'], ['A D / ← →', 'turn'], ['B', 'retro burn'], ['S / SPACE', 'scan pulse'], ['L', 'land / lift off'], ['F', 'dock at relay'], ['J', 'galaxy chart'], ['E', 'survey (hold)']];
  for (let i = 0; i < keys.length; i += 1) {
    const kx = 104 + (i % 2) * 230;
    const ky = 458 + Math.floor(i / 2) * 32;
    text(ctx, keys[i][0], kx, ky, COLORS.cyan, 14);
    text(ctx, keys[i][1], kx + 100, ky, COLORS.text, 14, 'left', 'normal');
  }
  const blink = Math.sin(clock * 4) > -0.3;
  if (blink) label(ctx, 'PRESS ENTER TO LAUNCH FROM HEARTH', 84, 626, COLORS.lime, 20);
}

/** Help overlay (H in flight). */
export function drawHelp(ctx) {
  ctx.fillStyle = 'rgba(4,7,18,0.82)';
  ctx.fillRect(0, 0, VIEW.width, VIEW.height);
  panel(ctx, 240, 110, 800, 500, COLORS.cyan);
  label(ctx, 'HOW PERIAPSIS PAYS', 640, 150, COLORS.amber, 26, 'center');
  const rows = [
    'Fly close past a world WITHOUT burning: +1 coast chain (max x5).',
    'Every find — survey site or anomaly flyby — pays base x tier x chain.',
    'Burning more than a moment breaks the chain. Hull hits break it too.',
    'Land with L when slow (under 46 m/s relative). The chain rides down.',
    'Hold E at a site to survey it. Drive back to the lander to lift off.',
    'Finds are CARRIED until you dock (F) at a relay and FILE them.',
    'Oxygen is the clock. Relays sell oxygen, fuel and 6 modules.',
    'Past the outer orbit, J opens the chart: every lane prints its price.',
    'Endings: HOMEWARD (file ' + BANK.homeTarget + ' and retire at Hearth), DEEP LISTENER',
    '(file all 12 relics), LOST TO THE DARK (oxygen), WRECKED (hull).',
  ];
  for (let i = 0; i < rows.length; i += 1) text(ctx, rows[i], 280, 200 + i * 36, i >= 8 ? COLORS.cyan : COLORS.text, 16, 'left', 'normal');
  label(ctx, 'H TO CLOSE', 640, 585, COLORS.dim, 14, 'center');
}

/** Results: ending, cause, score, the log split into filed and lost, stats. */
export function drawResults(ctx, game, clock) {
  const end = game.ending;
  const def = ENDINGS[end.id];
  drawBackdrop(ctx, clock * 3, 0, def.good ? 'yellow' : 'deepred');
  label(ctx, def.title, VIEW.width / 2, 70, def.good ? COLORS.lime : COLORS.coral, 54, 'center');
  label(ctx, endingText(end.id, end), VIEW.width / 2, 120, COLORS.text, 18, 'center');
  label(ctx, 'SCORE ' + finalScore(game) + '   =   ' + game.bankTotal + ' FILED  +  ' + game.relicsBanked.length + ' RELICS x 100', VIEW.width / 2, 158, COLORS.amber, 20, 'center');

  const x = 60;
  const y = 190;
  panel(ctx, x, y, 700, 400);
  text(ctx, 'DISCOVERY LOG', x + 20, y + 24, COLORS.text, 16);
  let filed = 0;
  let lost = 0;
  for (const e of game.log) {
    if (e.state === 'filed') filed += e.value;
    else if (e.state === 'lost') lost += e.value;
  }
  text(ctx, 'FILED ' + filed + '   ·   LOST ' + lost, x + 680, y + 24, COLORS.dim, 13, 'right');
  const rows = Math.min(12, game.log.length);
  for (let i = 0; i < rows; i += 1) {
    const e = game.log[i];
    const ry = y + 58 + i * 27;
    const kind = SITE_KINDS[e.kind] || ANOMALY_KINDS[e.kind];
    ctx.fillStyle = kind ? kind.color : COLORS.text;
    ctx.beginPath();
    ctx.arc(x + 28, ry, 6, 0, Math.PI * 2);
    ctx.fill();
    font(ctx, 14);
    text(ctx, fit(ctx, e.title, 330), x + 44, ry, e.state === 'lost' ? COLORS.dim : COLORS.text, 14);
    text(ctx, e.sys.toUpperCase(), x + 420, ry, COLORS.dim, 12);
    text(ctx, '+' + e.value + (e.mult > 1 ? ' (x' + e.mult + ')' : ''), x + 590, ry, COLORS.amber, 14, 'right');
    const tag = e.state === 'filed' ? ['FILED', COLORS.lime] : e.state === 'lost' ? ['LOST', COLORS.coral] : ['KEPT', COLORS.cyan];
    text(ctx, tag[0], x + 680, ry, tag[1], 13, 'right');
  }
  if (game.log.length > rows) text(ctx, '… and ' + (game.log.length - rows) + ' more', x + 44, y + 58 + rows * 27, COLORS.dim, 12, 'left', 'normal');

  const s = game.stats;
  const stats = [
    ['TIME FLOWN', fmtTime(end.time)],
    ['SYSTEMS REACHED', s.systems + ' / 8'],
    ['LANE JUMPS', String(s.jumps)],
    ['PASSES (PERIAPSIS)', String(s.passes)],
    ['BEST CHAIN', 'x' + Math.max(1, s.bestChain)],
    ['FREE SPEED FROM GRAVITY', Math.round(s.deltaVFree) + ' m/s'],
    ['BURN TIME', s.burnSeconds.toFixed(1) + ' s'],
    ['SCANS · LANDINGS', s.scans + ' · ' + s.landings],
    ['FINDS', String(s.finds)],
    ['RELICS FILED', game.relicsBanked.length + ' / 12'],
  ];
  panel(ctx, 800, y, 420, 400);
  text(ctx, 'RUN', 820, y + 24, COLORS.text, 16);
  for (let i = 0; i < stats.length; i += 1) {
    const ry = y + 60 + i * 33;
    text(ctx, stats[i][0], 820, ry, COLORS.dim, 13);
    text(ctx, stats[i][1], 1200, ry, COLORS.text, 15, 'right');
  }
  label(ctx, 'R  NEW RUN', VIEW.width / 2, 640, COLORS.lime, 22, 'center');
}

function fmtTime(sec) {
  const m = Math.floor(sec / 60);
  const s = Math.floor(sec % 60);
  return m + ':' + String(s).padStart(2, '0');
}
