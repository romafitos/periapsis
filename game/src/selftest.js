// selftest.js — checks that the numbers printed in the title are the
// numbers in the data: 8 systems, 32 worlds, 48 sites, 12 relics,
// 16 anomalies, 6 modules, 4 endings. Runs at boot; result on window.

import { buildUniverse, universeCounts } from './universe.js';
import { MODULES } from './data/modules.js';
import { ENDING_ORDER } from './data/endings.js';
import { RELICS } from './data/sites.js';
import { LANES } from './data/systems.js';

export const TITLE_COUNTS = { systems: 8, worlds: 32, sites: 48, relics: 12, anomalies: 16, modules: 6, endings: 4 };

export function selfTest() {
  const c = universeCounts(buildUniverse());
  const found = { ...c, modules: MODULES.length, endings: ENDING_ORDER.length };
  const errors = [];
  for (const k of Object.keys(TITLE_COUNTS)) {
    if (found[k] !== TITLE_COUNTS[k]) errors.push(k + ': title says ' + TITLE_COUNTS[k] + ', data has ' + found[k]);
  }
  if (RELICS.length !== c.relics) errors.push('relic table ' + RELICS.length + ' vs relic sites ' + c.relics);
  if (LANES.length !== 10) errors.push('lanes: ' + LANES.length);
  return { ok: errors.length === 0, found, errors };
}
