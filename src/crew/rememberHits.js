import { VISITOR } from "../config/visitor.js";
import { GRID } from "../config/grid.js";
import { initialTree } from "../sand/grid.js";

// How long the visitor's hand has broken the tree in each strip of the screen, fading slowly.
const hitMemory = new Float32Array(VISITOR.memoryStrips);
const stripWidth = () => innerWidth / VISITOR.memoryStrips;

const NEAR_TREE_CELLS = 4;   // the hand counts as on the tree with one of its dots this close

function isNearTree(cellX, cellY) {
  for (let offsetY = -NEAR_TREE_CELLS; offsetY <= NEAR_TREE_CELLS; offsetY++) {
    for (let offsetX = -NEAR_TREE_CELLS; offsetX <= NEAR_TREE_CELLS; offsetX++) {
      const column = Math.floor(cellX) + offsetX, row = Math.floor(cellY) + offsetY;
      if (column >= 0 && column < GRID.width && row >= 0 && row < GRID.height && initialTree.homeMask[row * GRID.width + column] === 1) return true;
    }
  }
  return false;
}
// Returns whether the hand was breaking the tree (not just passing by).
export function noteBreaking(screenX, cell, deltaSeconds) {
  if (!isNearTree(cell.x, cell.y)) return false;
  const strip = Math.floor(screenX / stripWidth());
  if (strip >= 0 && strip < hitMemory.length) hitMemory[strip] += deltaSeconds;
  return true;
}
export function fadeHitMemory(deltaSeconds) {
  const keep = Math.pow(0.5, deltaSeconds / VISITOR.memoryHalfLife);
  for (let strip = 0; strip < hitMemory.length; strip++) hitMemory[strip] *= keep;
}
export function mostBrokenStrip() {
  let best = 0;
  for (let strip = 1; strip < hitMemory.length; strip++) if (hitMemory[strip] > hitMemory[best]) best = strip;
  return { amount: hitMemory[best], screenX: (best + 0.5) * stripWidth() };
}
export const memoryAt = (screenX) => hitMemory[Math.floor(screenX / stripWidth())] ?? 0;
