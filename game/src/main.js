// main.js — boots PERIAPSIS: sizes the 1280x720 stage to the window, runs
// the fixed-step loop, sends each step to the current mode's update, and
// draws the matching view. With ?shot=N it renders a screenshot scene once.

import { VIEW, STEP } from './config.js';
import { createGame, MODE, tickEffects } from './state.js';
import { attachInput, readInput } from './input.js';
import { unlockAudio, setMuted } from './audio.js';
import { updateFlight } from './flight.js';
import { updateSurface } from './surface.js';
import { updateRelay } from './economy.js';
import { updateMap } from './jump.js';
import { makeCamera, followShip } from './render/camera.js';
import { drawSpace } from './render/space_view.js';
import { drawFlightHud, drawTopBar, drawLog, drawToast, drawGauges, drawScaleBar } from './render/hud.js';
import { drawSurface } from './render/surface_view.js';
import { drawChart } from './render/chart_view.js';
import { drawRelay } from './render/relay_view.js';
import { drawTitle, drawHelp, drawResults } from './render/screens.js';
import { runShot } from './shots.js';
import { selfTest } from './selftest.js';

const canvas = document.getElementById('game');
const ctx = canvas.getContext('2d');
canvas.width = VIEW.width;
canvas.height = VIEW.height;

function fitStage() {
  const s = Math.min(window.innerWidth / VIEW.width, window.innerHeight / VIEW.height);
  canvas.style.width = Math.floor(VIEW.width * s) + 'px';
  canvas.style.height = Math.floor(VIEW.height * s) + 'px';
  canvas.style.left = Math.floor((window.innerWidth - VIEW.width * s) / 2) + 'px';
  canvas.style.top = Math.floor((window.innerHeight - VIEW.height * s) / 2) + 'px';
}

function toStage(cx, cy) {
  const r = canvas.getBoundingClientRect();
  return { x: (cx - r.left) * (VIEW.width / r.width), y: (cy - r.top) * (VIEW.height / r.height) };
}

/** Draw one frame of whatever mode the game is in. */
export function render(game, cam, clock, showHelp = false) {
  ctx.setTransform(1, 0, 0, 1, 0, 0);
  if (game.mode === MODE.TITLE) drawTitle(ctx, clock);
  else if (game.mode === MODE.FLIGHT) {
    drawSpace(ctx, game, cam, clock);
    drawFlightHud(ctx, game, clock);
  } else if (game.mode === MODE.SURFACE) {
    drawSurface(ctx, game, clock);
    drawTopBar(ctx, game);
    drawSurfaceGauges(game);
    drawLog(ctx, game, 994, 84, 270, 284);
    drawToast(ctx, game);
  } else if (game.mode === MODE.MAP) drawChart(ctx, game, clock);
  else if (game.mode === MODE.RELAY) drawRelay(ctx, game, clock);
  else if (game.mode === MODE.OVER) drawResults(ctx, game, clock);
  if (game.mode !== MODE.TITLE && game.mode !== MODE.FLIGHT) drawScaleBar(ctx, game);
  if (showHelp) drawHelp(ctx);
}

/** The flight gauges, a little smaller, so oxygen stays in view on foot. */
function drawSurfaceGauges(game) {
  ctx.save();
  ctx.translate(16, 84);
  ctx.scale(0.8, 0.8);
  ctx.translate(-16, -84);
  drawGauges(ctx, game);
  ctx.restore();
}

/** One fixed step of the current mode. */
export function step(game, input, dt) {
  if (game.mode === MODE.FLIGHT) updateFlight(game, input, dt);
  else if (game.mode === MODE.SURFACE) updateSurface(game, input, dt);
  else if (game.mode === MODE.RELAY) updateRelay(game, input);
  else if (game.mode === MODE.MAP) updateMap(game, input);
  tickEffects(game, dt);
}

function boot() {
  fitStage();
  window.addEventListener('resize', fitStage);
  const params = new URLSearchParams(window.location.search);
  const shot = params.get('shot');
  if (shot) {
    setMuted(true);
    const scene = runShot(shot);
    render(scene.game, scene.cam, scene.clock, false);
    window.__game = scene.game;
    window.__shotReady = true;
    return;
  }
  window.__selfTest = selfTest();
  let game = createGame();
  const cam = makeCamera();
  let help = false;
  let clock = 0;
  let last = performance.now();
  let acc = 0;
  window.__game = game;
  attachInput(canvas, toStage, unlockAudio);
  function frame(now) {
    acc += Math.min(0.1, (now - last) / 1000);
    last = now;
    while (acc >= STEP) {
      const input = readInput();
      if (input.pressed.has('help') && game.mode === MODE.FLIGHT) help = !help;
      if (game.mode === MODE.TITLE && (input.pressed.has('confirm') || input.mouse.clicked)) {
        game.mode = MODE.FLIGHT;
        followShip(cam, game.ship, STEP, true);
      } else if (game.mode === MODE.OVER && input.pressed.has('restart')) {
        game = createGame();
        window.__game = game;
        game.mode = MODE.FLIGHT;
        followShip(cam, game.ship, STEP, true);
      } else if (!help) {
        step(game, input, STEP);
      }
      if (game.mode === MODE.FLIGHT) followShip(cam, game.ship, STEP);
      clock += STEP;
      acc -= STEP;
    }
    render(game, cam, clock, help);
    requestAnimationFrame(frame);
  }
  requestAnimationFrame(frame);
}

boot();
