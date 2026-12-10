import { VISITOR } from "../config/visitor.js";
import { hand } from "../visitor/handIntent.js";
import { guardAfter, guardRelease, guardsWanted, shooDistance } from "../visitor/crewWariness.js";
import { inPixels } from "../world/view.js";
import { memoryAt, mostBrokenStrip } from "./rememberHits.js";
import { traitsOf } from "./personalities.js";
import { ladders } from "./ladders.js";
import { crew } from "./crew.js";
import { pointer } from "../input/drag.js";

const guardsNow = () => crew.filter((elf) => elf.task === "guard");

// An elf stands in front of the spot the visitor keeps breaking, and shoos the hand away; sooner, and two of them, the warier the crew.
export function appointGuard(crew) {
  if (guardsNow().length >= guardsWanted()) return;
  const spot = mostBrokenStrip();
  if (spot.amount < guardAfter()) return;
  const free = crew.filter((elf) => elf.task === "rest" && !elf.hole && elf.idle?.name !== "lap");
  if (!free.length) return;
  const guard = free.reduce((best, elf) => (traitsOf(elf).guard > traitsOf(best).guard ? elf : best));
  guard.task = "guard";
  guard.guardX = spot.screenX;
}
export function updateGuard(elf, walkTowards, deltaSeconds) {
  const notNeeded = guardsNow().indexOf(elf) >= guardsWanted();
  if (notNeeded || memoryAt(elf.guardX) < guardRelease()) { elf.task = "rest"; elf.guardX = null; return; }
  const spot = mostBrokenStrip();
  if (spot.amount > memoryAt(elf.guardX) * 1.5) elf.guardX = spot.screenX;   // a spot broken much more: moves there
  elf.guardStill = walkTowards(elf, freeSpotNear(elf, elf.guardX), deltaSeconds);
}
const SPOT_TRIES = [0, 1, -1, 2, -2, 3, -3];
// the nearest place beside the spot with no ladder and no other elf in the way
function freeSpotNear(elf, screenX) {
  const clearance = inPixels(VISITOR.guardClearance);
  const isFree = (candidate) => ladders.every((ladder) => Math.abs(ladder.x - candidate) > clearance)
    && crew.every((other) => other === elf || Math.abs(other.x - candidate) > clearance);
  for (const step of SPOT_TRIES) if (isFree(screenX + step * clearance)) return screenX + step * clearance;
  return screenX;
}
export const isShooing = (elf) =>
  elf.task === "guard" && hand.breaking && Math.abs(pointer.screen.x - elf.x) < inPixels(shooDistance());
