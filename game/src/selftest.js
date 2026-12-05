// selftest.js — checks that the numbers printed in the title are the

import { buildUniverse, universeCounts } from './universe.js';
import { MODULES } from './data/modules.js';
import { ENDING_ORDER } from './data/endings.js';
import { RELICS } from './data/sites.js';
import { LANES } from './data/systems.js';

export const TITLE_COUNTS = { systems: 24, worlds: 96, sites: 144, relics: 12, anomalies: 48, modules: 6, endings: 4 };

export function selfTest() {
  const c = universeCounts(buildUniverse());
  const found = { ...c, modules: MODULES.length, endings: ENDING_ORDER.length };
  const errors = [];
  for (const k of Object.keys(TITLE_COUNTS)) {
    if (found[k] !== TITLE_COUNTS[k]) errors.push(k + ': title says ' + TITLE_COUNTS[k] + ', data has ' + found[k]);
  }
  if (RELICS.length !== c.relics) errors.push('relic table ' + RELICS.length + ' vs relic sites ' + c.relics);
  if (LANES.length !== 36) errors.push('lanes: ' + LANES.length);
  return { ok: errors.length === 0, found, errors };
}
