import { GRID } from "../config/grid.js";
import { SETTINGS } from "../config/settings.js";
import { columnSnapshot, highestMissingIn, missingIn } from "./senseSand.js";
import { crew } from "./crew.js";

export const CREW_STATE_BUSY = new Set(["toPile", "toStar", "climbUp", "paint", "climbDown", "finaleWalk", "finaleClimb", "finalePlace"]);
export function isClaimedByAnother(column, self) {
  return crew.some((other) => other !== self && CREW_STATE_BUSY.has(other.task) && other.hole
    && Math.abs(other.hole.x - column) < SETTINGS.claimSpacing);
}

// The highest gap nobody else is working on (where the visitor broke it), so repairs start from the top.
export function findTopGap(self) {
  let bestColumn = null, bestRow = Infinity;
  for (let column = 0; column < GRID.width; column++) {
    if (missingIn(column) === 0 || isClaimedByAnother(column, self)) continue;
    const row = highestMissingIn(column);
    if (row < bestRow || (row === bestRow && missingIn(column) > missingIn(bestColumn))) { bestRow = row; bestColumn = column; }
  }
  return bestColumn === null ? null : { x: bestColumn, y: bestRow + SETTINGS.hitRadius };
}
// The pile closest to a column, or null if there is no sand on the ground.
export function findPileNear(column) {
  let bestColumn = null, bestDistance = Infinity;
  for (let candidate = 0; candidate < GRID.width; candidate++) {
    if (columnSnapshot[candidate] < 1) continue;
    const distance = Math.abs(candidate - column);
    if (distance < bestDistance) { bestDistance = distance; bestColumn = candidate; }
  }
  return bestColumn;
}
