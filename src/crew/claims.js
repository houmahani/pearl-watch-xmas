import { GRID } from "../config/grid.js";
import { SETTINGS } from "../config/settings.js";
import { columnSnapshot } from "./senseSand.js";
import { crew } from "./crew.js";

export const CREW_STATE_BUSY = new Set(["toPile", "toTree", "climbUp", "paint", "climbDown", "toHold", "holding", "waitSand", "fetchSand", "bringSand", "tossUp", "climbToGather", "climbFromGather", "climbBranches", "paintBranch", "descendBranches", "fallFromTree", "finaleWalk", "finaleClimb", "finalePlace"]);
export function isClaimedByAnother(column, self) {
  return crew.some((other) => other !== self && CREW_STATE_BUSY.has(other.task) && other.hole
    && Math.abs(other.hole.x - column) < SETTINGS.claimSpacing);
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
