// data/modules.js — the 6 ship modules a relay sells for banked data.
// Each one changes the next move: a longer coast, a wider scan, a cheaper
// lane, a landing that used to be fatal.

export const MODULES = [
  { id: 'tanks', name: 'LONG TANKS', cost: 260, line: '+40 fuel capacity: one more burn per system.' },
  { id: 'array', name: 'DEEP ARRAY', cost: 220, line: 'Scan ring reaches 60% further.' },
  { id: 'lung', name: 'SLOW LUNG', cost: 300, line: 'Oxygen drains 30% slower everywhere.' },
  { id: 'lens', name: 'GRAVITY LENS', cost: 340, line: 'Slingshot passes count from 50% further out.' },
  { id: 'shield', name: 'HEAT SHIELD', cost: 280, line: 'Land on lava worlds and fly flare lines unhurt.' },
  { id: 'coil', name: 'JUMP COIL', cost: 360, line: 'Lane jumps cost 40% less fuel and oxygen.' },
];

export function moduleById(id) {
  for (const m of MODULES) if (m.id === id) return m;
  return null;
}
