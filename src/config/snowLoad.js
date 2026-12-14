import { inCells } from "./grid.js";

// Heavy snow (src/threats/snowLoad/): snow gathers on a branch, trembles once heavy, and slides down the tree, carrying grains, unless tapped first.
export const SNOW_LOAD = {
  growSeconds: 5.5,          // from the first flake to the slide
  teachSlower: 1.7,          // × the first time
  quicken: 0.2,              // shorter by this share per unit of pressure past 1 (never below minShare)
  minShare: 0.5,
  trembleFrom: 0.6,          // share of the time when it starts to tremble and the elves point
  width: 62,                 // px across when full, × the view's scale
  tapRadius: 50,             // px
  slideCells: inCells(70),   // how far down the slide carries
  slideSteps: 9,             // knocks along it
  slideRadius: inCells(7),
  puffFlakes: 16,            // flakes thrown off when shaken
  puffSeconds: 1,
};
