// config.js — every tuning number of PERIAPSIS in one place.
// Physics runs at a fixed step; the screen is a fixed 1280x720 stage that
// the canvas scales to fit. Change a number here and the whole game follows.

export const VIEW = { width: 1280, height: 720 };
export const STEP = 1 / 60;

/** The ship: thrust, turn rate, tanks and the speeds that decide a landing. */
export const SHIP = {
  thrust: 70,            // units/s^2 while the engine burns
  turn: 3.4,             // rad/s
  fuelMax: 100,
  burnRate: 7,           // fuel per second of burn
  hullMax: 3,
  landSpeed: 46,         // relative speed at or under which L lands
  crashSpeed: 120,       // impact speed above which the hull cracks
  dragFree: 1,           // space has no drag: drift is real
  trailLength: 260,      // trail samples kept behind the ship
};

/** Life support is the clock: oxygen drains every second, faster on foot. */
export const OXYGEN = {
  max: 100,
  flightDrain: 0.21,     // % per second in flight
  surfaceDrain: 0.42,    // % per second on a surface
  jumpCost: 9,           // % spent by one lane jump
  refillCost: 2,         // data per % bought at a relay
};

/** The coast chain: burn and you pay, coast and gravity pays you. */
export const CHAIN = {
  max: 5,                // highest multiplier (x1 + chain)
  passFactor: 3.2,       // a pass counts inside this many planet radii
  minSpeed: 70,          // and only above this speed
  burnForgive: 0.35,     // seconds of burn tolerated before the chain breaks
  flybyValue: 30,        // data for a scanned anomaly flown through
};

/** Scanner pulse: one ring, one answer. */
export const SCAN = {
  radius: 900,           // world units the ring reaches
  duration: 1.1,         // seconds to reach full radius
  cooldown: 2.6,
  deepBonus: 1.6,        // radius factor with the Deep Array module
};

/** Lanes between systems: the price is printed before you pay it. */
export const JUMP = {
  fuelPerUnit: 0.11,     // fuel per unit of lane length on the galaxy map
  oxygenPerUnit: 0.05,
  coilDiscount: 0.6,     // factor with the Jump Coil module
  edgeFactor: 1.15,      // past this share of the outer orbit the lane drive arms
};

/** Surfaces: the rover, the lander and the survey timer. */
export const SURFACE = {
  width: 3600,
  roverAccel: 260,
  roverMax: 230,
  surveyTime: 1.4,       // seconds of holding E at a site
  liftRange: 70,         // how close to the lander L works
};

/** Banking: data is safe only once it is filed at a relay station. */
export const BANK = {
  dockRange: 90,
  dockSpeed: 60,
  homeTarget: 2400,      // banked data the HOMEWARD ending asks for
};

/** Palette: deep ink space, warm star light, cyan instruments, coral danger. */
export const COLORS = {
  void: '#060914',
  voidHigh: '#101a3a',
  ink: '#0b1226',
  panel: 'rgba(9, 15, 34, 0.86)',
  panelEdge: '#2c4a7a',
  text: '#eaf2ff',
  dim: '#8ea3c8',
  cyan: '#5fe3ff',
  amber: '#ffb347',
  coral: '#ff5f6d',
  lime: '#9cff6b',
  violet: '#b78cff',
  hull: '#f4f1ea',
  stripe: '#ff7a2f',
  flame: '#ffd46b',
};

export const FONT = '"Trebuchet MS", "DejaVu Sans", Verdana, sans-serif';
export const SEED = 20261205;
