// logbook.js — the discovery log. Every find becomes an entry; entries stay
// UNFILED (carried, at risk) until a relay files them into the bank. Losing
// the ship loses every unfiled entry: that is the bet you make each landing.

import { applyFind } from './find_effects.js';

export const LOG_MAX = 80;

/** Add a find to the log and the carried data, apply what it changes. */
export function addEntry(game, entry) {
  const value = Math.round(entry.base * entry.tier * entry.mult);
  const full = {
    kind: entry.kind,
    title: entry.title,
    sub: entry.sub || '',
    sys: entry.sys,
    value,
    mult: entry.mult,
    state: 'carried',
    at: game.runTime,
    relic: !!entry.relic,
    effect: applyFind(game, entry),
  };
  game.log.unshift(full);
  if (game.log.length > LOG_MAX) game.log.length = LOG_MAX;
  game.carryData += value;
  game.stats.finds += 1;
  if (full.relic) game.relicsCarried.push(entry.title);
  return full;
}

/** File every carried entry at a relay: carried data moves into the bank. */
export function fileAll(game) {
  let filed = 0;
  for (const e of game.log) {
    if (e.state === 'carried') {
      e.state = 'filed';
      filed += 1;
    }
  }
  game.bankData += game.carryData;
  game.bankTotal += game.carryData;
  const amount = game.carryData;
  game.carryData = 0;
  for (const r of game.relicsCarried) game.relicsBanked.push(r);
  game.relicsCarried.length = 0;
  return { filed, amount };
}

/** The ship is gone: every carried entry is marked lost. */
export function loseCarried(game) {
  let lost = 0;
  for (const e of game.log) {
    if (e.state === 'carried') {
      e.state = 'lost';
      lost += 1;
    }
  }
  return lost;
}

/** Counts for the HUD log header. */
export function logCounts(game) {
  let carried = 0;
  let filed = 0;
  let lost = 0;
  for (const e of game.log) {
    if (e.state === 'carried') carried += 1;
    else if (e.state === 'filed') filed += 1;
    else lost += 1;
  }
  return { carried, filed, lost };
}
