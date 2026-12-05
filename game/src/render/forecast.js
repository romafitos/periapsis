// render/forecast.js — the failure forecast under the chain badge: which lanes
// out of here still leave a way home on this tank, and what a burn would cost.

import { VIEW, COLORS, CHAIN } from '../config.js';
import { wayHome } from '../jump.js';
import { laneVerdicts, airClock } from './route_card.js';
import { panel, text, font, fit } from './text.js';

/** The two forecast lines: the worst thing ahead, then what a burn costs. */
export function forecastLines(game) {
  const home = game.sysId === 'hearth' ? null : wayHome(game);
  const lanes = laneVerdicts(game);
  let head;
  let bad = false;
  let warn = false;
  if (home && home.fuel > Math.floor(game.ship.fuel)) {
    head = 'FORECAST: STRANDED — ' + (home.fuel - Math.floor(game.ship.fuel)) + ' FUEL SHORT OF HEARTH · RESUPPLY AT A RELAY';
    bad = true;
  } else if (home && home.oxygen > Math.floor(game.oxygen)) {
    head = 'FORECAST: O2 OUT IN ' + airClock(game) + ' — HEARTH IS ' + home.hops + ' JUMPS AWAY';
    bad = true;
  } else {
    const strand = lanes.filter((l) => !l.safe);
    const safe = lanes.length - strand.length;
    head = strand.length
      ? 'FORECAST: ' + strand.length + ' OF ' + lanes.length + ' LANES STRAND YOU · ' + strand[0].name + ': ' + (strand[0].airAfter < 0 ? -strand[0].airAfter + '% O2' : -strand[0].fuelAfter + ' FUEL') + ' SHORT'
      : 'FORECAST: ALL ' + lanes.length + ' LANES GET YOU HOME · O2 LASTS ' + airClock(game);
    bad = safe === 0;
    warn = strand.length > 0;
  }
  const mult = 1 + game.chain;
  const left = Math.max(0, CHAIN.burnForgive - game.burnSincePass).toFixed(2);
  const tail = game.chain > 0
    ? 'BURN ' + left + ' S → CHAIN x' + mult + ' DROPS TO x1' + (game.carryData ? ' · ' + game.carryData + ' DATA DIES WITH THE SHIP' : '')
    : (game.carryData ? game.carryData + ' DATA AT RISK · WRECK OR O2 OUT LOSES IT · FILE AT A RELAY' : 'COAST PAST A WORLD WITHOUT BURNING TO START A CHAIN');
  return { head, tail, bad, warn };
}

export function drawForecast(ctx, game, clock) {
  const f = forecastLines(game);
  const w = 648;
  const x = VIEW.width / 2 - w / 2;
  const y = 88;
  const edge = f.bad ? 'rgba(255,95,109,' + (0.65 + 0.35 * Math.sin(clock * 6)) + ')' : 'rgba(255,179,71,0.55)';
  panel(ctx, x, y, w, 58, edge, f.bad ? 'rgba(70,12,22,0.82)' : 'rgba(8,12,28,0.78)');
  font(ctx, 17);
  text(ctx, fit(ctx, f.head, w - 20), x + w / 2, y + 19, f.bad ? COLORS.coral : f.warn ? '#ffd166' : COLORS.lime, 17, 'center');
  font(ctx, 14);
  text(ctx, fit(ctx, f.tail, w - 20), x + w / 2, y + 42, COLORS.amber, 14, 'center');
}
