// input.js — keyboard and mouse into one small state object. Held keys are
// read every step; pressed keys are read once (edge-triggered) and cleared.

const held = new Set();
const pressed = new Set();
const mouse = { x: 0, y: 0, down: false, clicked: false };

const ALIASES = {
  ArrowUp: 'up', KeyW: 'up',
  ArrowLeft: 'left', KeyA: 'left',
  ArrowRight: 'right', KeyD: 'right',
  ArrowDown: 'down', KeyS: 'scan',
  Space: 'scan', KeyE: 'use', KeyL: 'land', KeyF: 'dock', KeyJ: 'jump',
  KeyM: 'map', Enter: 'confirm', Escape: 'back', KeyR: 'restart', KeyH: 'help',
  KeyB: 'brake',
  Digit1: 'n1', Digit2: 'n2', Digit3: 'n3', Digit4: 'n4', Digit5: 'n5', Digit6: 'n6',
};

/** Attach listeners to the window and the canvas (stage coordinates). */
export function attachInput(canvas, toStage, onFirstKey) {
  window.addEventListener('keydown', (e) => {
    const name = ALIASES[e.code];
    if (!name) return;
    e.preventDefault();
    if (!held.has(name)) pressed.add(name);
    held.add(name);
    if (name === 'down') { held.add('scan'); pressed.add('scan'); }
    onFirstKey();
  });
  window.addEventListener('keyup', (e) => {
    const name = ALIASES[e.code];
    if (!name) return;
    held.delete(name);
    if (name === 'down') held.delete('scan');
  });
  canvas.addEventListener('mousemove', (e) => {
    const p = toStage(e.clientX, e.clientY);
    mouse.x = p.x;
    mouse.y = p.y;
  });
  canvas.addEventListener('mousedown', (e) => {
    const p = toStage(e.clientX, e.clientY);
    mouse.x = p.x;
    mouse.y = p.y;
    mouse.down = true;
    mouse.clicked = true;
    onFirstKey();
  });
  window.addEventListener('mouseup', () => { mouse.down = false; });
  window.addEventListener('blur', () => held.clear());
}

/** Snapshot for one step: held keys, pressed keys and the mouse. */
export function readInput() {
  const snap = {
    up: held.has('up'), left: held.has('left'), right: held.has('right'),
    scanHeld: held.has('scan'), useHeld: held.has('use'), brake: held.has('brake'),
    pressed: new Set(pressed),
    mouse: { x: mouse.x, y: mouse.y, down: mouse.down, clicked: mouse.clicked },
  };
  pressed.clear();
  mouse.clicked = false;
  return snap;
}

/** An empty input (autopilot and screenshot scenes fill this in). */
export function blankInput() {
  return { up: false, left: false, right: false, scanHeld: false, useHeld: false, brake: false, pressed: new Set(), mouse: { x: 0, y: 0, down: false, clicked: false } };
}
