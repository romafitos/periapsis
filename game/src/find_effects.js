// find_effects.js — what each find changes for the next move: ice and
// salvage refill the tanks, a cave patches the hull, a spire charts the
// worlds, a fossil bed the flybys, a signal points at an unfound relic.

import { SHIP, OXYGEN } from './config.js';
import { addLead } from './rules.js';
import { RELICS } from './data/sites.js';

/** Apply the side effect of a find of `kind`; return the line the log shows. */
export function applyFind(game, entry) {
  const ship = game.ship;
  const sys = game.universe[entry.sys];
  const fuel = (n, why) => {
    ship.fuel = Math.min(ship.fuelMax, ship.fuel + n);
    return '+' + n + ' FUEL ' + why;
  };
  const air = (n, why) => {
    game.oxygen = Math.min(OXYGEN.max, game.oxygen + n);
    return '+' + n + '% O2 ' + why;
  };
  const lead = (fallback) => {
    const l = addLead(game, entry.title);
    return l ? 'LEAD: RELIC ON ' + l.world : fallback;
  };
  switch (entry.kind) {
    case 'comet': return fuel(20, 'FROM COMET ICE');
    case 'derelict': return fuel(14, 'SALVAGED');
    case 'geyser': return fuel(12, 'FROM VENT ICE');
    case 'ore': return fuel(10, 'REFINED');
    case 'echo': return air(6, 'FROM THE ECHO');
    case 'wreck': return air(8, 'FROM ITS TANKS');
    case 'storm': return 'HULL RISK PAID x1.8';
    case 'cave':
      if (ship.hull >= SHIP.hullMax) return 'SHELTER · HULL ALREADY FULL';
      ship.hull += 1;
      return '+1 HULL PATCHED IN SHELTER';
    case 'spire': {
      let n = 0;
      for (const b of sys.bodies) if (!b.revealed) { b.revealed = true; n += 1; }
      return n ? 'CHARTS ' + n + ' MORE WORLDS HERE' : 'SYSTEM ALREADY CHARTED';
    }
    case 'fossil': {
      let n = 0;
      for (const a of sys.anomalies) if (!a.revealed) { a.revealed = true; n += 1; }
      return n ? 'SHOWS ' + n + ' FLYBYS HERE' : 'NO FLYBYS LEFT HERE';
    }
    case 'signal': return lead('NO RELIC LEFT TO POINT AT');
    case 'relic': {
      const n = game.relicsBanked.length + game.relicsCarried.length + 1;
      if (entry.title === RELICS[0].name) return lead('RELIC ' + n + '/12');
      return 'RELIC ' + n + '/12 · +100 WHEN FILED';
    }
    default: return '';
  }
}
