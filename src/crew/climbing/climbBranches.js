import { CLIMB } from "../../config/climbing.js";
import { SETTINGS } from "../../config/settings.js";
import { pseudoRandom } from "../../helpers/math.js";
import { cellToScreen, groundScreenY } from "../../world/screenMapping.js";
import { placeJobs, scoopJobs } from "../../sand/elfGpuWork.js";
import { traitsOf } from "../personalities.js";
import { findBranchRoute, findRouteFrom, standsOnFoothold } from "./findBranchRoute.js";

export const BRANCH_TASKS = new Set(["climbBranches", "paintBranch", "descendBranches", "fallFromTree"]);
const FALL_DAZE = 0.9;   // seconds it sits stunned after falling

// Each elf has its own mind about each climb: branches or ladder (the eager one loves branches, the sleepy one hardly ever).
export const prefersBranches = (elf, target) => pseudoRandom(elf.index * 53 + Math.floor(target.x)) < traitsOf(elf).branchClimber;

// Up through the branches to a target: the gap to paint, or a clump of stuck grains to gather (purpose "gather").
export function startBranchClimb(elf, target = elf.hole, purpose = "paint") {
  const route = findBranchRoute(target);
  if (!route) return false;
  elf.route = route;
  elf.routeIndex = 0;
  elf.hopProgress = 0;
  elf.onLadder = false;
  elf.climbPurpose = purpose;
  elf.task = "climbBranches";
  return true;
}
// Where it is between two spots of its route, with the hop's arc.
function placeOnRoute(elf, scale) {
  const from = cellToScreen(elf.route[elf.routeIndex].x, elf.route[elf.routeIndex].y);
  const toCell = elf.route[Math.min(elf.routeIndex + 1, elf.route.length - 1)];
  const to = cellToScreen(toCell.x, toCell.y);
  const progress = elf.hopProgress;
  elf.x = from.x + (to.x - from.x) * progress;
  elf.y = from.y + (to.y - from.y) * progress - Math.sin(progress * Math.PI) * CLIMB.hopHeight * scale;
  if (Math.abs(to.x - from.x) > 1) elf.facing = Math.sign(to.x - from.x);
}
function startFalling(elf) { elf.task = "fallFromTree"; elf.fallSpeed = 0; elf.gather = null; }

// Hop along the route; if the way ahead is broken, look for another, and fall if the branch underfoot gives way.
function hopAlong(elf, deltaSeconds, scale) {
  const here = elf.route[elf.routeIndex];
  if (elf.hopProgress === 0 && !standsOnFoothold(here)) { startFalling(elf); return; }
  if (elf.routeIndex === elf.route.length - 1) {
    if (elf.task === "descendBranches") { elf.task = elf.climbPurpose === "gather" ? "toTree" : "rest"; elf.route = null; return; }
    if (elf.climbPurpose === "gather") { gatherAndComeDown(elf); return; }
    elf.task = "paintBranch";
    elf.timer = SETTINGS.paintTime * traitsOf(elf).paintBoost;
    return;
  }
  if (elf.hopProgress === 0 && !standsOnFoothold(elf.route[elf.routeIndex + 1])) {
    const detour = elf.task === "climbBranches" ? findRouteFrom(here, elf.climbPurpose === "gather" ? elf.gather : elf.hole) : null;
    if (!detour) { startFalling(elf); return; }   // no way on (or down): it jumps
    elf.route = detour;
    elf.routeIndex = 0;
  }
  elf.hopProgress = Math.min(1, elf.hopProgress + deltaSeconds * elf.speed * traitsOf(elf).speed / CLIMB.hopTime);
  placeOnRoute(elf, scale);
  if (elf.hopProgress >= 1) { elf.routeIndex++; elf.hopProgress = 0; }
}
function turnBack(elf) {
  elf.route = elf.route.slice(0, elf.routeIndex + 1).reverse();
  elf.routeIndex = 0;
  elf.task = "descendBranches";
}
// At the clump: scoop it, then hop back down and carry it to the gap.
function gatherAndComeDown(elf) {
  scoopJobs.push({ column: elf.gather.x, row: elf.gather.y, elfIndex: elf.index });
  elf.carrying = SETTINGS.bowlSize;
  elf.gather = null;
  turnBack(elf);
}
export function updateBranchClimb(elf, deltaSeconds, scale, seconds) {
  if (elf.task === "climbBranches" || elf.task === "descendBranches") { hopAlong(elf, deltaSeconds, scale); return; }
  if (elf.task === "paintBranch") {
    if (!standsOnFoothold(elf.route[elf.routeIndex])) { startFalling(elf); return; }
    elf.timer -= deltaSeconds;
    if (elf.timer > 0) return;
    placeJobs.push({ x: elf.hole.x, y: elf.hole.y, elfIndex: elf.index });
    elf.lastHole = { x: elf.hole.x, y: elf.hole.y };
    elf.placedAt = seconds;
    elf.carrying = 0;
    turnBack(elf);
    return;
  }
  // falling: gravity, then a moment sitting stunned on the ground (its bowl keeps what it carried)
  elf.fallSpeed += CLIMB.fallGravity * deltaSeconds;
  elf.y += elf.fallSpeed * deltaSeconds;
  if (elf.y < groundScreenY()) return;
  elf.y = groundScreenY();
  elf.route = null;
  elf.task = "rest";
  elf.tripUntil = seconds + FALL_DAZE;
  elf.frozenUntil = elf.tripUntil;
}
