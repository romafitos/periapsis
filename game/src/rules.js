// rules.js — how a run ends and what a signal site tells you. Endings are
// checked where they happen (oxygen, hull, docking); this file writes the
// record the results screen reads, and marks every unfiled find as lost.

import { ENDINGS } from './data/endings.js';
import { RELICS } from './data/sites.js';
import { WORLDS } from './data/worlds.js';
import { systemById } from './data/systems.js';
import { currentSystem, toast, MODE } from './state.js';
import { loseCarried } from './logbook.js';
import { setEngine } from './audio.js';

/** Finish the run with one of the 4 endings. */
export function endRun(game, id, extra) {
  if (game.mode === MODE.OVER) return;
  const sys = currentSystem(game);
  const unbanked = game.carryData;
  const good = ENDINGS[id].good;
  const lostFinds = good ? 0 : loseCarried(game);
  game.ending = {
    id,
    sys: sys.def.name,
    bank: game.bankTotal,
    unbanked: good ? 0 : unbanked,
    lostFinds,
    cause: extra.cause || '',
    time: game.runTime,
    oxygen: game.oxygen,
  };
  if (!good) game.carryData = 0;
  game.mode = MODE.OVER;
  game.surface = null;
  setEngine(false);
}

/** DEEP LISTENER: all 12 relics filed. */
export function checkRelicEnding(game) {
  if (game.relicsBanked.length >= RELICS.length) endRun(game, 'listener', {});
}

/** Point at the first relic not yet found or led to; returns the lead. */
export function addLead(game, skip) {
  for (const relic of RELICS) {
    if (relic.name === skip) continue;
    if (game.relicsBanked.includes(relic.name) || game.relicsCarried.includes(relic.name)) continue;
    if (game.leads.some((l) => l.relic === relic.name)) continue;
    const world = WORLDS.find((w) => w.name === relic.world);
    const sys = systemById(world.sys);
    const lead = { relic: relic.name, world: world.name, sys: sys.id };
    game.leads.push(lead);
    toast(game, 'SIGNAL DECODED — A RELIC LIES ON ' + world.name + ' IN ' + sys.name, '#9cff6b', 3.4);
    return lead;
  }
  return null;
}

/** Score shown on the results screen: filed data plus relic bonus. */
export function finalScore(game) {
  return game.bankTotal + game.relicsBanked.length * 100;
}
