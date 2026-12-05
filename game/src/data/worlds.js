// data/worlds.js — the 32 worlds, 4 per system. Each landable world holds
// exactly 2 survey sites (24 x 2 = 48 sites); gas giants hold none but bend
// the best slingshots. 12 of the sites are relics. orbit = distance from the
// star, r = body radius, phase = start angle in degrees.

export const WORLD_KINDS = ['rock', 'ice', 'ocean', 'lava', 'jungle', 'crystal', 'ash', 'gas'];

export const WORLDS = [
  // HEARTH — tier 1
  { name: 'CINDERLOT', sys: 'hearth', kind: 'rock', orbit: 360, r: 30, phase: 20, sites: ['ore', 'cave'], desc: 'Mined flat a century ago; the caves were never mapped.' },
  { name: 'MOTHERWELL', sys: 'hearth', kind: 'ocean', orbit: 640, r: 44, phase: 140, sites: ['geyser', 'fossil'], desc: 'One shallow sea and the oldest shells in the lanes.' },
  { name: 'BRASS GIANT', sys: 'hearth', kind: 'gas', orbit: 980, r: 96, phase: 250, ring: true, sites: [], desc: 'A banded giant. Every pilot learns to slingshot here.' },
  { name: 'FROSTLAMP', sys: 'hearth', kind: 'ice', orbit: 1320, r: 34, phase: 310, sites: ['spire', 'signal'], desc: 'Ice towers hum when the star rises.' },
  // VESPER — tier 1
  { name: 'SALT MARROW', sys: 'vesper', kind: 'ash', orbit: 400, r: 32, phase: 80, sites: ['wreck', 'ore'], desc: 'Grey dunes over a buried survey barge.' },
  { name: 'OLD VESPER', sys: 'vesper', kind: 'gas', orbit: 760, r: 104, phase: 200, ring: true, sites: [], desc: 'The ringed giant. Its wake is the cheapest speed in the sky.' },
  { name: 'GLASSWATER', sys: 'vesper', kind: 'crystal', orbit: 1080, r: 38, phase: 330, sites: ['relic', 'spire'], desc: 'Crystal flats that ring like a struck glass.' },
  { name: 'PALE ORCHARD', sys: 'vesper', kind: 'jungle', orbit: 1380, r: 42, phase: 30, sites: ['fossil', 'cave'], desc: 'White canopy, slow animals, very old bones.' },
  // TALLOW — tier 2
  { name: 'EMBERSAP', sys: 'tallow', kind: 'lava', orbit: 340, r: 30, phase: 110, sites: ['geyser', 'ore'], desc: 'Close to the dwarf; the ground is still soft.' },
  { name: 'WICKHOLLOW', sys: 'tallow', kind: 'rock', orbit: 620, r: 36, phase: 240, sites: ['relic', 'cave'], desc: 'A hollow moon with a door no one built.' },
  { name: 'TALLOW KING', sys: 'tallow', kind: 'gas', orbit: 940, r: 88, phase: 10, sites: [], desc: 'A red-lit giant, slow and heavy.' },
  { name: 'NIGHTBRINE', sys: 'tallow', kind: 'ocean', orbit: 1260, r: 40, phase: 170, sites: ['signal', 'wreck'], desc: 'Black water under a red sky. A beacon still pings.' },
  // MERIDIAN — tier 2
  { name: 'NOONSTONE', sys: 'meridian', kind: 'crystal', orbit: 330, r: 28, phase: 60, sites: ['spire', 'relic'], desc: 'Always noon, always glare, always humming.' },
  { name: 'CLOVER REACH', sys: 'meridian', kind: 'jungle', orbit: 560, r: 40, phase: 190, sites: ['fossil', 'geyser'], desc: 'Green to the poles and loud with life.' },
  { name: 'MERIDIAN BLUE', sys: 'meridian', kind: 'gas', orbit: 820, r: 92, phase: 300, ring: true, sites: [], desc: 'Blue giant in a tight stack of orbits: chain passes here.' },
  { name: 'HALFLIGHT', sys: 'meridian', kind: 'ice', orbit: 1100, r: 34, phase: 90, sites: ['relic', 'cave'], desc: 'Half in shadow, half in glare; the line between hides things.' },
  // OSSUARY — tier 3
  { name: 'BONEFIELD', sys: 'ossuary', kind: 'ash', orbit: 380, r: 32, phase: 150, sites: ['wreck', 'relic'], desc: 'The grey is ships, ground to dust.' },
  { name: 'LAST HARBOR', sys: 'ossuary', kind: 'rock', orbit: 680, r: 38, phase: 280, sites: ['signal', 'wreck'], desc: 'A port that sent one message and stopped.' },
  { name: 'OSSUARY VEIL', sys: 'ossuary', kind: 'gas', orbit: 1000, r: 100, phase: 40, sites: [], desc: 'Pale banded giant; wrecks circle in its rings.' },
  { name: 'GRAVEGLASS', sys: 'ossuary', kind: 'crystal', orbit: 1340, r: 36, phase: 200, sites: ['relic', 'spire'], desc: 'Crystals grown through the hulls of old ships.' },
  // LANTERN WAKE — tier 3
  { name: 'SWEEPLIGHT', sys: 'lantern', kind: 'ice', orbit: 360, r: 30, phase: 0, sites: ['spire', 'relic'], desc: 'The pulsar beam crosses it every 9 seconds.' },
  { name: 'FERNWAKE', sys: 'lantern', kind: 'jungle', orbit: 640, r: 42, phase: 120, sites: ['fossil', 'cave'], desc: 'Plants that turn to follow the beam.' },
  { name: 'LANTERN GIANT', sys: 'lantern', kind: 'gas', orbit: 960, r: 90, phase: 230, ring: true, sites: [], desc: 'A cyan giant; its rings flash with each sweep.' },
  { name: 'TIDECALL', sys: 'lantern', kind: 'ocean', orbit: 1280, r: 40, phase: 330, sites: ['relic', 'geyser'], desc: 'Tides pulled by the beam, not by any moon.' },
  // HOLLOW CROWN — tier 4
  { name: 'CROWNSHARD', sys: 'hollow', kind: 'crystal', orbit: 340, r: 30, phase: 70, sites: ['relic', 'ore'], desc: 'A broken world, still sharp.' },
  { name: 'THRONE ASH', sys: 'hollow', kind: 'ash', orbit: 600, r: 36, phase: 210, sites: ['relic', 'wreck'], desc: 'Ash fields around a hill shaped like a seat.' },
  { name: 'HOLLOW GIANT', sys: 'hollow', kind: 'gas', orbit: 900, r: 98, phase: 340, sites: [], desc: 'Violet giant with no moons left.' },
  { name: 'QUIET VAULT', sys: 'hollow', kind: 'rock', orbit: 1240, r: 38, phase: 140, sites: ['signal', 'cave'], desc: 'Every scan returns the same short tone.' },
  // NINTH EMBER — tier 4
  { name: 'FLARESIDE', sys: 'ember', kind: 'lava', orbit: 420, r: 32, phase: 30, sites: ['geyser', 'relic'], desc: 'Inside the flare line. Land fast or not at all.' },
  { name: 'COALHEART', sys: 'ember', kind: 'lava', orbit: 720, r: 38, phase: 160, sites: ['ore', 'fossil'], desc: 'A black crust over a red sea.' },
  { name: 'EMBER CROWN', sys: 'ember', kind: 'gas', orbit: 1060, r: 110, phase: 270, ring: true, sites: [], desc: 'The biggest giant in the lanes; the strongest pass.' },
  { name: 'FARWATCH', sys: 'ember', kind: 'ice', orbit: 1420, r: 36, phase: 20, sites: ['relic', 'signal'], desc: 'The last world. Something left a light on.' },
];

/** The worlds of one system, in orbit order. */
export function worldsOf(sysId) {
  return WORLDS.filter((w) => w.sys === sysId);
}

/** Total count of survey sites across the 32 worlds (the title says 48). */
export function siteCount() {
  let n = 0;
  for (const w of WORLDS) n += w.sites.length;
  return n;
}
