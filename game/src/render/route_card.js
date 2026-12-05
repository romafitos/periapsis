// render/route_card.js — the forecast on the flight screen. WAY HOME prices

import { COLORS } from '../config.js';
import { neighbours, systemById } from '../data/systems.js';
import { laneCost, systemOutlook, wayHome } from '../jump.js';
import { flightDrain } from '../flight.js';
import { text, panel, fit, font } from './text.js';

export function laneQuotes(game) {
  const quotes = [];
  for (const id of neighbours(game.sysId)) {
    const cost = laneCost(game, id);
    const look = systemOutlook(game, id);
    const fuelShort = Math.max(0, cost.fuel - Math.floor(game.ship.fuel));
    const airLeft = Math.floor(game.oxygen) - cost.oxygen;
    quotes.push({ id, name: systemById(id).name, cost, look, fuelShort, airLeft });
  }
  quotes.sort((a, b) => a.cost.fuel - b.cost.fuel);
  return quotes;
}

/** Every lane from here, judged: can you still reach HEARTH after taking it? */
export function laneVerdicts(game) {
  return laneQuotes(game).map((q) => {
    const back = q.id === 'hearth' ? { fuel: 0, oxygen: 0, hops: 0 } : wayHome(game, q.id);
    const fuelAfter = Math.floor(game.ship.fuel) - q.cost.fuel - back.fuel;
    const airAfter = Math.floor(game.oxygen) - q.cost.oxygen - back.oxygen;
    return { ...q, back, fuelAfter, airAfter, safe: fuelAfter >= 0 && airAfter >= 0 };
  });
}

export function airClock(game) {
  const s = Math.max(0, Math.floor(game.oxygen / flightDrain(game)));
  return Math.floor(s / 60) + ':' + String(s % 60).padStart(2, '0');
}

export function homeForecast(game) {
  if (game.sysId === 'hearth') return { route: 'YOU ARE AT HEARTH · RELAY IN SYSTEM', verdict: 'HOME · FILE AND RESUPPLY HERE', ok: true };
  const h = wayHome(game);
  const route = 'HEARTH ' + h.hops + (h.hops > 1 ? ' JUMPS' : ' JUMP') + ' · ' + h.fuel + ' FUEL · ' + h.oxygen + '% O2';
  const fuelShort = h.fuel - Math.floor(game.ship.fuel);
  const spare = Math.floor(game.oxygen) - h.oxygen;
  if (fuelShort > 0) return { route, verdict: 'SHORT ' + fuelShort + ' FUEL — FILE + REFUEL FIRST', ok: false };
  if (spare < 8) return { route, verdict: 'STRANDED SOON — ' + spare + '% O2 SPARE', ok: false };
  return { route, verdict: 'HOME IN RANGE · ' + spare + '% O2 TO SPARE', ok: true };
}

export function drawRouteCard(ctx, game, x, y, w) {
  const quotes = laneVerdicts(game).slice(0, 3);
  const h = 132 + quotes.length * 44;
  const r = x + w - 16;
  panel(ctx, x, y, w, h);
  const home = homeForecast(game);
  text(ctx, 'WAY HOME', x + 16, y + 22, COLORS.text, 16);
  text(ctx, 'O2 LASTS ' + airClock(game), r, y + 22, game.oxygen < 25 ? COLORS.coral : COLORS.cyan, 15, 'right');
  text(ctx, home.route, x + 16, y + 46, COLORS.cyan, 13);
  text(ctx, home.verdict, x + 16, y + 66, home.ok ? COLORS.lime : COLORS.coral, 13);
  const risk = game.carryData > 0 ? 'F AT RELAY: FILE ' + game.carryData + ' AT RISK' : 'NOTHING AT RISK · ALL FILED';
  text(ctx, risk, x + 16, y + 86, COLORS.amber, 13);
  ctx.fillStyle = 'rgba(255,255,255,0.1)';
  ctx.fillRect(x + 16, y + 98, w - 32, 1);
  text(ctx, 'YOUR MOVE', x + 16, y + 120, COLORS.text, 16);
  text(ctx, 'FUEL · O2', r, y + 120, COLORS.dim, 13, 'right');
  for (let i = 0; i < quotes.length; i += 1) {
    const q = quotes[i];
    const ry = y + 150 + i * 44;
    font(ctx, 15);
    text(ctx, 'ABC'[i] + '  ' + fit(ctx, q.name, w - 150), x + 16, ry, q.look.visited ? COLORS.dim : COLORS.text, 15);
    text(ctx, q.cost.fuel + ' · ' + q.cost.oxygen + '%', r, ry, COLORS.amber, 15, 'right');
    const pays = 'T' + q.look.tier + ' · ' + q.look.open + ' SITES' + (q.look.relics ? ' · ' + q.look.relics + ' RELIC' : '');
    const verdict = q.fuelShort ? 'SHORT ' + q.fuelShort + ' FUEL' : q.airLeft < 5 ? 'NO AIR' : !q.safe ? 'NO WAY HOME' : 'O2 ' + q.airLeft + '% LEFT';
    text(ctx, pays, x + 34, ry + 18, q.look.leads ? COLORS.flame : COLORS.cyan, 12);
    text(ctx, verdict, r, ry + 18, verdict.startsWith('O2') ? COLORS.lime : COLORS.coral, 12, 'right');
  }
  return h;
}
