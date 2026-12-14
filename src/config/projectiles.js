import { inCells } from "./grid.js";

// Things flying at the tree (src/threats/projectiles/): each kind's flight, what a hit knocks loose, and how close a tap must be.
// flySeconds: launch to impact; arc: px it rises above the straight line; knockRadius: cells knocked loose on impact; tapRadius: px
export const PROJECTILES = {
  villageSnowball: { flySeconds: 2.2, arc: 180, knockRadius: inCells(9), tapRadius: 46, size: 7 },
  shootingStar: { flySeconds: 2.6, arc: -40, knockRadius: inCells(14), tapRadius: 56, size: 4, tailSeconds: 0.35 },
  firework: { flySeconds: 2.4, arc: 260, knockRadius: inCells(11), tapRadius: 46, size: 3, sparks: 36, bloomPixels: 70 },
  icicle: { growSeconds: 3, flySeconds: 0.7, arc: 0, knockRadius: inCells(5), dropCells: inCells(90), dropSteps: 10, tapRadius: 40, size: 26 },
  wishStar: { flySeconds: 5.5, arc: 70, knockRadius: 0, tapRadius: 80, size: 5, startHeight: 0.14, endHeight: 0.26 },   // crosses the sky; height as a share of the screen
  teachSlower: 1.6,      // × the flight the first time
  debrisSeconds: 1.1,    // how long burst bits fly
  gravity: 320,          // px/s² on burst bits
};
