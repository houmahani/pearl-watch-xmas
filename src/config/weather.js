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

// Now and then, after dusk, the gust is a snowstorm instead (weather/gust.js): longer, heavier snow, many more tears in the windward edge, the snowfall thickening.
export const STORM = {
  from: 0.5,               // share of the evening before storms can come
  chance: 0.4,             // chance a gust after that is a storm
  duration: 13,            // seconds
  knocks: 110,
  knockRadius: inCells(6),   // each tear bigger than a gust's: the storm carries grains of the tree away
  biteCells: inCells(10),    // how far into the tree a tear can reach from the windward edge (cells): it eats into the branches, not only the outer specks
  // the tree bends with it (scene/stormSway.js): leanCells at the top, out at the tips, flutterCells of quick shivering on top, flutterSpeed (radians per second)
  leanCells: 20, flutterCells: 4, flutterSpeed: 9,
  // what flies is blown off downwind: push (px/s²) it is carried at, tumble (px) up and down, magpieSeconds before a magpie is gone
  // the loose grains on the wind (sand/stepSand.js): the chance, at full strength, that a loose grain moves one cell downwind in a step; past the grid's edge it is gone
  sandDrift: 0.7,
  blowAway: { push: 1400, tumble: 26, spin: 9, magpieSeconds: 1.6 },
  flakes: 520,
  snowfall: 0.8,           // how much falling snow it adds at its height (0–1)
  windCells: 0.5,          // world units the falling snow is blown sideways at its height
};
