import { inCells } from "./grid.js";

// A bird now and then flies across and brushes the tree: the world breaks it too, not only the visitor (src/bird/).
export const BIRD = {
  firstAfter: 25,          // seconds before the first bird
  everyMin: 45,            // seconds between birds, at random between these two
  everyMax: 100,
  crossSeconds: 6,         // seconds to cross the screen
  bob: 16,                 // px it rises and falls as it flies
  bobRate: 0.9,            // bobs per second
  flapRate: 6,             // wingbeats per second
  glideEvery: 1.6,         // seconds between glides, wings held still
  glideShare: 0.4,         // share of that time it glides
  size: 2.4,               // ink scale, like ELF.scale
  heightBand: [0.05, 0.4], // where it crosses: 0 the tree's top tip, 1 the ground (negative: above it); high, so it never crowds the middle
  brushSeconds: 0.7,       // seconds it knocks grains loose once it touches the tree
  knockRadius: inCells(4), // cells knocked loose round it
  nightFrom: 0.72,         // share of the evening from which it is night: the birds knock less (the tree is the night's light)
  nightKnock: 0.3,         // × knockRadius at night: they are there for their beauty
  // the night's flocks (bird/birdMoments.js): each window (share of the night) waits for a clear stage (no magpie, no wind, the tree whole within wholeBelow grains,
  // no elf repairing), so the elves counting the grains is all we watch; at the window's end it goes anyway. One, by day; at night the glowing geese pass instead (EXPERIENCE.passingGeese).
  moments: { windows: [{ from: 0.08, until: 0.4 }], wholeBelow: 60 },
  // what the elves say (bird/birdTalk.js): the spotter waits spotAfter s once the flock is on screen; the fixer speaks readDelay s after the flock has gone
  // (the GPU count has been read), when an elf sets off to repair, or after fixerWait s whoever is nearest the tree
  talk: { spotAfter: 0.6, readDelay: 0.6, fixerWait: 5, sayingSeconds: 3 },
  testEvery: 7,            // seconds between birds with ?bird
  flockChance: 0.35,       // the chance a flight is a little flock in a V
  flockMin: 3,
  flockMax: 6,
  flockSpacing: 34,        // px between birds in the V
  shooRadius: 70,          // px round a bird where a click shoos the whole flight
  fleeRise: 700,           // px/s² it climbs away once shooed
  fleeFlap: 1.8,           // × wingbeats when fleeing
};
