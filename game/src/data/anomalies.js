// data/anomalies.js — 16 things in open space, 2 per system. A scan reveals
// them; flying through a revealed one logs a flyby, paid at the coast chain.
// Storms and flares also hurt: they are hazards you route around or risk.

export const ANOMALY_KINDS = {
  derelict: { label: 'DERELICT', color: '#ff9f6b', value: 1.4, hazard: 0 },
  comet: { label: 'COMET', color: '#bff6ff', value: 1.0, hazard: 0 },
  storm: { label: 'ION STORM', color: '#b78cff', value: 1.8, hazard: 1 },
  echo: { label: 'ECHO', color: '#9cff6b', value: 1.2, hazard: 0 },
};

/** dist = distance from the star; angle in degrees; radius = how big it is. */
export const ANOMALIES = [
  { sys: 'hearth', kind: 'comet', dist: 820, angle: 60, radius: 60 },
  { sys: 'hearth', kind: 'derelict', dist: 1160, angle: 200, radius: 50 },
  { sys: 'vesper', kind: 'echo', dist: 560, angle: 300, radius: 55 },
  { sys: 'vesper', kind: 'storm', dist: 920, angle: 110, radius: 120 },
  { sys: 'tallow', kind: 'derelict', dist: 480, angle: 20, radius: 50 },
  { sys: 'tallow', kind: 'comet', dist: 1100, angle: 260, radius: 60 },
  { sys: 'meridian', kind: 'storm', dist: 690, angle: 30, radius: 110 },
  { sys: 'meridian', kind: 'echo', dist: 960, angle: 160, radius: 55 },
  { sys: 'ossuary', kind: 'derelict', dist: 540, angle: 60, radius: 60 },
  { sys: 'ossuary', kind: 'derelict', dist: 1180, angle: 300, radius: 55 },
  { sys: 'lantern', kind: 'echo', dist: 500, angle: 240, radius: 55 },
  { sys: 'lantern', kind: 'storm', dist: 1120, angle: 80, radius: 130 },
  { sys: 'hollow', kind: 'echo', dist: 470, angle: 320, radius: 60 },
  { sys: 'hollow', kind: 'derelict', dist: 1060, angle: 100, radius: 55 },
  { sys: 'ember', kind: 'storm', dist: 580, angle: 210, radius: 140 },
  { sys: 'ember', kind: 'comet', dist: 1260, angle: 120, radius: 70 },
];

export function anomaliesOf(sysId) {
  return ANOMALIES.filter((a) => a.sys === sysId);
}
