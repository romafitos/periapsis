// slingshot.js — the coast chain, PERIAPSIS's one rule: burn and you pay,
// coast and gravity pays you. Each close pass of a world (its periapsis)
// made without burning adds +1 to the chain; every find is multiplied by
// x(1 + chain). Burning the engine past a short grace breaks the chain.

import { CHAIN } from './config.js';
import { railPosition } from './orbits.js';
import { hasModule, popup, toast } from './state.js';
import { playPass, playBreak } from './audio.js';

const p = { x: 0, y: 0 };

/** Current multiplier for finds. */
export function chainMultiplier(game) {
  return 1 + game.chain;
}

/** Record burn time; break the chain once the grace is spent. */
export function noteBurn(game, dt) {
  game.burnSincePass += dt;
  game.stats.burnSeconds += dt;
  if (game.chain > 0 && game.burnSincePass > CHAIN.burnForgive) {
    toast(game, 'CHAIN BROKEN — YOU BURNED  (x' + (1 + game.chain) + ' -> x1)', '#ff5f6d');
    game.chain = 0;
    playBreak();
  }
}

/** Watch every world for a close pass; returns the pass made this step, if any. */
export function updatePasses(game, sys) {
  const ship = game.ship;
  const speed = Math.hypot(ship.vx, ship.vy);
  const reach = CHAIN.passFactor * (hasModule(game, 'lens') ? 1.5 : 1);
  let made = null;
  for (const b of sys.bodies) {
    railPosition(b, game.t, p);
    const d = Math.hypot(ship.x - p.x, ship.y - p.y);
    const zone = b.r * reach + 30;
    const pass = b.pass;
    if (d < zone) {
      if (!pass.inside) {
        pass.inside = true;
        pass.minD = d;
        pass.speedIn = speed;
        pass.burnAtEntry = game.burnSincePass;
        pass.headingIn = Math.atan2(ship.vy, ship.vx);
      }
      if (d < pass.minD) pass.minD = d;
    } else if (pass.inside) {
      pass.inside = false;
      const gain = speed - pass.speedIn;
      const bend = turnDegrees(pass.headingIn, Math.atan2(ship.vy, ship.vx));
      const coasted = game.burnSincePass - pass.burnAtEntry <= CHAIN.burnForgive;
      if (speed >= CHAIN.minSpeed && pass.minD < zone * 0.85) {
        game.stats.passes += 1;
        if (gain > 0) game.stats.deltaVFree += gain;
        if (coasted) {
          game.chain = Math.min(CHAIN.max - 1, game.chain + 1);
          game.burnSincePass = 0;
          game.stats.bestChain = Math.max(game.stats.bestChain, 1 + game.chain);
          popup(game, p.x, p.y - b.r - 20, 'PERIAPSIS ' + b.name + ' · ' + bend + '° FREE TURN · CHAIN x' + (1 + game.chain), '#ffb347');
          playPass(game.chain);
        } else {
          popup(game, p.x, p.y - b.r - 20, 'PASS ' + b.name + ' — burned, no chain', '#8ea3c8');
        }
        made = { body: b, gain, bend, coasted };
      }
    }
  }
  return made;
}

/** How far gravity bent the path, in whole degrees (0-180). */
function turnDegrees(a, b) {
  let d = Math.abs(b - a) % (Math.PI * 2);
  if (d > Math.PI) d = Math.PI * 2 - d;
  return Math.round((d * 180) / Math.PI);
}
