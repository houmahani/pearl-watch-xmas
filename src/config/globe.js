import { inCells } from "./grid.js";

// The snow globe (src/globe/): the visitor shakes the window (or the phone) and the tree trembles, grains rain from all over it, the snow swirls, the elves lose their balance.
// Resizing the window gives a small one. A hard shake counts as breaking the tree; a gentle one is play.
export const GLOBE = {
  duration: 2.6,           // seconds it trembles after a shake
  knocks: 26,              // grains knocked loose by a full shake, spread over the tree
  knockRadius: inCells(1.6),
  shakeCells: 1.4,         // how far each dot trembles at full strength (cells)
  shakeSpeed: 38,          // how fast
  screenShake: 3,          // px the elves' layer shakes
  snowSwirl: 0.6,          // falling snow it adds at full strength (0–1)
  fallAbove: 0.5,          // strength above which every elf on the ground falls; below, each one may only lose its balance
  hardAbove: 0.7,          // strength above which it counts as breaking
  // shaken hard for a good while (a few seconds, not one shake): the whole tree comes down. Each shake stronger than countsAbove, at most one every
  // countEverySeconds (one shake of the hand is several back-and-forths), adds its strength to a fury that halves every furyHalfLife seconds; past fallAt, it falls
  collapse: { countsAbove: 0.4, countEverySeconds: 0.25, fallAt: 3.5, furyHalfLife: 3 },
  breakingWorth: 1,      // seconds of breaking a full hard shake weighs
  resize: 0.3,             // strength of the tremble a resize gives
  resizeQuiet: 0.6,        // seconds without resizing before it counts as one resize
  window: { speed: 900, reversals: 2, within: 0.9 },   // a window shake: px/s moved, direction changes needed, within seconds
  phone: { jolt: 14, jolts: 3, within: 1 },            // a phone shake: m/s² change in acceleration, how many, within seconds
  testEvery: 10,           // with ?shake, a full shake every so many seconds
};
