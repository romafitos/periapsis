// render/relay_view.js — docked at a relay: what was just filed, the bank,
// a resupply line priced to the data unit, and the 6 modules for sale.

import { VIEW, COLORS, BANK } from '../config.js';
import { MODULES } from '../data/modules.js';
import { currentSystem, hasModule } from '../state.js';
import { resupplyCost, canRetire } from '../economy.js';
import { drawBackdrop } from './backdrop.js';
import { drawLog, drawToast } from './hud.js';
import { label, text, panel } from './text.js';

export function drawRelay(ctx, game, clock) {
  const sys = currentSystem(game);
  drawBackdrop(ctx, clock * 4, 0, sys.def.star);
  const menu = game.relayMenu;
  label(ctx, sys.def.name + ' RELAY', 40, 44, COLORS.lime, 28);
  const filed = menu.filed || { filed: 0, amount: 0 };
  label(ctx, filed.amount > 0 ? 'FILED ' + filed.filed + ' FINDS · +' + filed.amount + ' DATA SAFE' : 'NOTHING CARRIED TO FILE', 40, 78, COLORS.text, 16);
  label(ctx, 'BANK ' + game.bankData + ' DATA TO SPEND · ' + game.bankTotal + ' FILED THIS RUN', 40, 104, COLORS.amber, 16);

  const x = 40;
  const y = 130;
  const w = 700;
  panel(ctx, x, y, w, 470);
  const cost = resupplyCost(game);
  const rows = [{ name: 'RESUPPLY', line: 'Top up oxygen (' + Math.round(game.oxygen) + '%) and fuel (' + Math.round(game.ship.fuel) + '/' + game.ship.fuelMax + ')', price: cost.total, owned: cost.total === 0 }];
  for (const m of MODULES) rows.push({ name: m.name, line: m.line, price: m.cost, owned: hasModule(game, m.id) });
  rows.push({ name: 'UNDOCK', line: 'Back to a parking orbit beside the relay', price: 0, owned: false });
  for (let i = 0; i < rows.length; i += 1) {
    const r = rows[i];
    const ry = y + 30 + i * 52;
    if (i === menu.cursor) {
      ctx.fillStyle = 'rgba(95,227,255,0.12)';
      ctx.fillRect(x + 8, ry - 22, w - 16, 46);
    }
    const key = i === 0 ? 'E' : i <= MODULES.length ? String(i) : 'ESC';
    text(ctx, key, x + 26, ry - 4, COLORS.cyan, 15, 'center');
    text(ctx, r.name, x + 56, ry - 8, r.owned && i > 0 ? COLORS.dim : COLORS.text, 16);
    text(ctx, r.line, x + 56, ry + 12, COLORS.dim, 12, 'left', 'normal');
    if (i > 0 && i <= MODULES.length) {
      text(ctx, r.owned ? 'FITTED' : r.price + ' DATA', x + w - 20, ry - 4, r.owned ? COLORS.lime : (game.bankData >= r.price ? COLORS.amber : COLORS.coral), 15, 'right');
    } else if (i === 0) {
      text(ctx, cost.total ? cost.total + ' DATA' : 'FULL', x + w - 20, ry - 4, COLORS.amber, 15, 'right');
    }
  }
  drawLog(ctx, game, 780, 130, 460, 470);
  if (sys.def.id === 'hearth') {
    const ok = canRetire(game);
    label(ctx, ok ? 'H  RETIRE HOMEWARD — YOU HAVE FILED ENOUGH' : 'HOMEWARD ENDING: FILE ' + BANK.homeTarget + ' DATA, THEN RETIRE HERE (' + game.bankTotal + ' / ' + BANK.homeTarget + ')', 40, 640, ok ? COLORS.lime : COLORS.dim, 15);
  }
  label(ctx, '↑/↓ CHOOSE · ENTER BUY · 1-6 MODULES · E RESUPPLY · ESC UNDOCK — OXYGEN IS PAUSED WHILE DOCKED', VIEW.width / 2, VIEW.height - 22, COLORS.dim, 12, 'center');
  drawToast(ctx, game);
}
