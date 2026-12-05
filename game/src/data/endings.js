// data/endings.js — the 4 ways a run ends. Two are earned, two are causes
// of death; the results screen names which, and why, in one line.

export const ENDINGS = {
  homeward: { title: 'HOMEWARD', good: true, line: 'Filed {bank} data at Hearth and came home with air to spare.' },
  listener: { title: 'DEEP LISTENER', good: true, line: 'Carried all 12 relics back to a relay. The lanes are quiet now.' },
  dark: { title: 'LOST TO THE DARK', good: false, line: 'Oxygen ran out in {sys} with {unbanked} data never filed.' },
  wreck: { title: 'WRECKED', good: false, line: 'Hull gave out {cause} in {sys}; {unbanked} data went down with it.' },
};

export const ENDING_ORDER = ['homeward', 'listener', 'dark', 'wreck'];

/** Fill an ending line's {placeholders} from a record. */
export function endingText(id, rec) {
  return ENDINGS[id].line.replace(/\{(\w+)\}/g, (_, k) => String(rec[k] ?? ''));
}
