import { GRID } from "../config/grid.js";
import { SETTINGS } from "../config/settings.js";
import { ELF } from "../config/elf.js";
import { inPixels } from "../world/view.js";
import { cellToScreen, groundScreenY } from "../world/screenMapping.js";
import { scoopJobs } from "../sand/elfGpuWork.js";
import { TILES } from "../senses/senseMaps.js";
import { senseAt } from "../senses/senses.js";
import { crew } from "./crew.js";
import { totalMissing } from "./senseSand.js";
import { DONE_THRESHOLD } from "./updateElf.js";
import { prefersBranches, startBranchClimb } from "./climbing/climbBranches.js";

export const GATHER_TASKS = new Set(["climbToGather", "climbFromGather"]);
const MIN_STUCK_GRAINS = 6;        // loose grains in a tile before it's worth climbing for (any at all once the tree is nearly whole)
const DISTANCE_COST = 3;           // how much a trip across the whole grid weighs against a full tile
const GATHER_SPACING = 30;         // cells: two elves don't climb for the same clump
const LADDER_TOP_GAP = 30;         // px below the clump where the ladder stops

const someoneGathering = (cellX, self) => crew.some((other) => other !== self && other.gather && Math.abs(other.gather.x - cellX) < GATHER_SPACING);

// No sand lying on the ground: the best clump of grains stuck anywhere (in the branches, low on a bough), or null.
export function findStuckGrains(elf, gapX) {
  const minimum = totalMissing() <= DONE_THRESHOLD ? 1 : MIN_STUCK_GRAINS;
  let best = null;
  for (let tileY = 0; tileY < TILES.height; tileY++) {
    const cellY = (tileY + 0.5) * GRID.height / TILES.height;
    for (let tileX = 0; tileX < TILES.width; tileX++) {
      const stuck = senseAt("loose", tileX, tileY);
      if (stuck < minimum) continue;
      const cellX = (tileX + 0.5) * GRID.width / TILES.width;
      if (someoneGathering(cellX, elf)) continue;
      const score = stuck - DISTANCE_COST * stuck * Math.abs(cellX - gapX) / GRID.width;
      if (!best || score > best.score) best = { x: cellX, y: cellY, score };
    }
  }
  return best;
}
const reach = (scale) => (ELF.legLength + ELF.bodyHeight + ELF.armLength) * scale;
const ladderTopFor = (elf, scale) => Math.max(0, groundScreenY() - cellToScreen(elf.gather.x, elf.gather.y).y - inPixels(LADDER_TOP_GAP)) / scale;

function scoopStuck(elf) {
  scoopJobs.push({ column: elf.gather.x, row: elf.gather.y, elfIndex: elf.index });
  elf.carrying = SETTINGS.bowlSize;
}
// At the foot of the clump: scoop it from the ground if it's within reach, otherwise climb for it (branches or ladder).
export function startGathering(elf, scale) {
  const climbNeeded = groundScreenY() - cellToScreen(elf.gather.x, elf.gather.y).y > reach(scale);
  if (climbNeeded && prefersBranches(elf, elf.gather) && startBranchClimb(elf, elf.gather, "gather")) return;
  if (climbNeeded) { elf.climb = 0; elf.task = "climbToGather"; return; }
  scoopStuck(elf);
  elf.gather = null;
  elf.task = "toTree";
}
// Up the ladder, scoop the clump, back down, then on to the gap.
export function updateGathering(elf, deltaSeconds, scale) {
  const climbStep = inPixels(SETTINGS.climbSpeed) * elf.speed * deltaSeconds / scale;
  if (elf.task === "climbToGather") {
    elf.climb = Math.min(ladderTopFor(elf, scale), elf.climb + climbStep);
    if (elf.climb >= ladderTopFor(elf, scale)) { scoopStuck(elf); elf.task = "climbFromGather"; }
  } else {
    elf.climb = Math.max(0, elf.climb - climbStep * 1.5);
    if (elf.climb <= 0) { elf.gather = null; elf.task = "toTree"; }
  }
}
export const gatherLadderHeight = (elf, scale) => (groundScreenY() - cellToScreen(elf.gather.x, elf.gather.y).y) / scale;
