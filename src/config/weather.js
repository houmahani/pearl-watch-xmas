import { inCells } from "./grid.js";

// A gust of snowy wind now and then (src/weather/): snow streaks across, a few grains are torn off the tree's windward edge, the elves at rest shiver.
export const GUST = {
  firstAfter: 70,          // seconds before the first gust
  everyMin: 70,            // seconds between gusts, at random between these two
  everyMax: 150,
  testEvery: 12,           // seconds between gusts with ?gust
  duration: 4.5,           // seconds it blows
  shiverAfter: 2.5,        // seconds the elves keep shivering once it has passed
  knocks: 6,               // little tears in the tree's edge during one gust
  knockRadius: inCells(2.5),
  flakes: 140,
  flakeSpeed: 1100,        // px/s
  flakeWobble: 14,         // px up and down
  streakLength: 18,        // px
  flakeWidth: 1.6,         // px
  flakeColour: "rgba(120, 136, 170, 0.75)",   // slate-blue, like the tree's cool edge
};
