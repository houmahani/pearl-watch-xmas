import { GRID } from "../config/grid.js";
import { initialTree } from "../sand/grid.js";
import { cellToScreen } from "../world/screenMapping.js";
import { pointer } from "../input/drag.js";

const CELL_TRIES = 12;   // spots tried: it keeps the one furthest from the hand
const isTree = (x, y) => initialTree.homeMask[y * GRID.width + x] === 1;

// A spot on the tree for a threat to aim at, between two heights (0 the top of the grid, 1 the ground), away from the visitor's hand.
export function treeTarget(fromHeight = 0, toHeight = 0.9) {
  let best = { x: GRID.width / 2, y: GRID.height / 2 }, bestDistance = -1;
  for (let attempt = 0, found = 0; attempt < 300 && found < CELL_TRIES; attempt++) {
    const x = Math.floor(Math.random() * GRID.width), y = Math.floor(GRID.height * (fromHeight + Math.random() * (toHeight - fromHeight)));
    if (!isTree(x, y)) continue;
    found++;
    const screen = cellToScreen(x, y);
    const distance = pointer.screen ? Math.hypot(screen.x - pointer.screen.x, screen.y - pointer.screen.y) + Math.random() * 150 : Math.random();
    if (distance > bestDistance) { bestDistance = distance; best = { x, y }; }
  }
  return best;
}
