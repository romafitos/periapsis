// economy.js — the relay station. Docking files every carried find into the
// bank (safe from now on), then the bank buys oxygen, fuel and the 6 ship
// modules. At Hearth, a big enough bank lets you retire: HOMEWARD.

import { OXYGEN, BANK } from './config.js';
import { MODULES } from './data/modules.js';
import { currentSystem, hasModule, toast, parkAtRelay, MODE } from './state.js';
import { fileAll } from './logbook.js';
import { playDock, setEngine } from './audio.js';
import { endRun, checkRelicEnding } from './rules.js';

export const FUEL_PRICE = 1;

/** Price to top up oxygen and fuel right now. */
export function resupplyCost(game) {
  const o2 = Math.ceil(OXYGEN.max - game.oxygen) * OXYGEN.refillCost;
  const fuel = Math.ceil(game.ship.fuelMax - game.ship.fuel) * FUEL_PRICE;
  return { o2, fuel, total: o2 + fuel };
}

/** Dock: file the log, stop the clock, open the menu. */
export function openRelay(game) {
  const filed = fileAll(game);
  game.mode = MODE.RELAY;
  game.relayMenu = { cursor: 0, filed };
  game.chain = 0;
  game.burnSincePass = 0;
  setEngine(false);
  playDock();
  if (filed.amount > 0) toast(game, 'FILED ' + filed.filed + ' FINDS — ' + filed.amount + ' DATA NOW SAFE IN THE BANK', '#9cff6b');
  checkRelicEnding(game);
}

/** Can the HOMEWARD ending be taken here? */
export function canRetire(game) {
  return game.sysId === 'hearth' && game.bankTotal >= BANK.homeTarget;
}

/** Buy what can be afforded of oxygen first, then fuel. */
export function resupply(game) {
  let spend = 0;
  while (game.oxygen < OXYGEN.max - 0.5 && game.bankData >= OXYGEN.refillCost) {
    game.bankData -= OXYGEN.refillCost;
    game.oxygen = Math.min(OXYGEN.max, game.oxygen + 1);
    spend += OXYGEN.refillCost;
  }
  while (game.ship.fuel < game.ship.fuelMax - 0.5 && game.bankData >= FUEL_PRICE) {
    game.bankData -= FUEL_PRICE;
    game.ship.fuel = Math.min(game.ship.fuelMax, game.ship.fuel + 1);
    spend += FUEL_PRICE;
  }
  toast(game, spend > 0 ? 'RESUPPLIED FOR ' + spend + ' DATA' : 'NOTHING TO BUY — OR NO DATA TO PAY', spend > 0 ? '#5fe3ff' : '#ffb347');
}

/** Buy module i (0-5) if affordable and not owned. */
export function buyModule(game, i) {
  const m = MODULES[i];
  if (!m) return;
  if (hasModule(game, m.id)) { toast(game, m.name + ' ALREADY FITTED', '#8ea3c8'); return; }
  if (game.bankData < m.cost) { toast(game, m.name + ' COSTS ' + m.cost + ' — BANK HAS ' + game.bankData, '#ff5f6d'); return; }
  game.bankData -= m.cost;
  game.modules[m.id] = true;
  if (m.id === 'tanks') {
    game.ship.fuelMax += 40;
    game.ship.fuel += 40;
  }
  toast(game, m.name + ' FITTED — ' + m.line, '#ffd46b', 3.2);
}

/** One step of the relay menu. Oxygen does not drain while docked. */
export function updateRelay(game, input) {
  const p = input.pressed;
  const menu = game.relayMenu;
  const rows = MODULES.length + 2;
  if (p.has('up')) menu.cursor = (menu.cursor + rows - 1) % rows;
  if (p.has('down') || p.has('scan')) menu.cursor = (menu.cursor + 1) % rows;
  for (let i = 0; i < 6; i += 1) if (p.has('n' + (i + 1))) buyModule(game, i);
  if (p.has('use')) resupply(game);
  if (p.has('confirm')) {
    if (menu.cursor === 0) resupply(game);
    else if (menu.cursor <= MODULES.length) buyModule(game, menu.cursor - 1);
    else undock(game);
  }
  if (p.has('help') && canRetire(game)) {
    endRun(game, 'homeward', {});
    return;
  }
  if (p.has('back') || p.has('dock')) undock(game);
}

/** Leave the relay in a parking orbit beside it. */
export function undock(game) {
  parkAtRelay(game);
  game.mode = MODE.FLIGHT;
  toast(game, 'UNDOCKED AT ' + currentSystem(game).def.name + ' RELAY', '#5fe3ff');
}
