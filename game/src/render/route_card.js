// render/route_card.js — the lane prices from the current system, always on
// the flight screen: fuel and oxygen each lane costs, what waits at the far
// end (tier, open sites, relics, leads) and whether the tanks can pay it now.
// A route is a decision you make with these numbers in front of you.

import { COLORS } from '../config.js';
import { neighbours, systemById } from '../data/systems.js';
import { laneCost, systemOutlook } from '../jump.js';
import { text, panel, fit, font } from './text.js';

/** Price every lane out of here, cheapest first. */
export function laneQuotes(game) {
  const quotes = [];
  for (const id of neighbours(game.sysId)) {
    const cost = laneCost(game, id);
    const look = systemOutlook(game, id);
    const fuelShort = Math.max(0, cost.fuel - Math.floor(game.ship.fuel));
    const airShort = Math.max(0, cost.oxygen - Math.floor(game.oxygen) + 1);
    quotes.push({ id, name: systemById(id).name, cost, look, fuelShort, airShort });
  }
  quotes.sort((a, b) => a.cost.fuel - b.cost.fuel);
  return quotes;
}

/** The card: one row per lane, priced, with the verdict the tanks give. */
export function drawRouteCard(ctx, game, x, y, w) {
  const quotes = laneQuotes(game).slice(0, 3);
  const h = 52 + quotes.length * 44;
  panel(ctx, x, y, w, h);
  text(ctx, 'LANES FROM HERE', x + 16, y + 22, COLORS.text, 16);
  text(ctx, 'FUEL · O2', x + w - 16, y + 22, COLORS.dim, 13, 'right');
  for (let i = 0; i < quotes.length; i += 1) {
    const q = quotes[i];
    const ry = y + 54 + i * 44;
    font(ctx, 15);
    text(ctx, fit(ctx, q.name, w - 132), x + 16, ry, q.look.visited ? COLORS.dim : COLORS.text, 15);
    text(ctx, q.cost.fuel + ' · ' + q.cost.oxygen + '%', x + w - 16, ry, COLORS.amber, 15, 'right');
    const pays = 'T' + q.look.tier + ' x' + q.look.tier + ' · ' + q.look.open + ' SITES' + (q.look.relics ? ' · ' + q.look.relics + ' RELIC' : '');
    const verdict = q.fuelShort ? 'SHORT ' + q.fuelShort + ' FUEL' : q.airShort ? 'SHORT ' + q.airShort + '% O2' : 'IN RANGE';
    text(ctx, pays, x + 16, ry + 18, q.look.leads ? COLORS.flame : COLORS.cyan, 12);
    text(ctx, verdict, x + w - 16, ry + 18, verdict === 'IN RANGE' ? COLORS.lime : COLORS.coral, 12, 'right');
  }
  return h;
}
