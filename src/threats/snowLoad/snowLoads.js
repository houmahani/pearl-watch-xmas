import { SNOW_LOAD } from "../../config/snowLoad.js";
import { GRID } from "../../config/grid.js";
import { initialTree } from "../../sand/grid.js";
import { knockAt } from "../../sand/knockAt.js";
import { cellToScreen } from "../../world/screenMapping.js";
import { pointer } from "../../input/drag.js";
import { triggerGasp } from "../../crew/gasp.js";
import { pressureNow } from "../../game/director.js";
import { loseStreak } from "../../game/streak.js";
import { countTonight } from "../../game/nightTally.js";
import { warnTheCrew } from "../magpie/warnTheCrew.js";

const EDGE_TRIES = 300;
// Snow gathering on the branches: where (a cell at a branch's upper edge), since when, and how long it holds.
export const snowLoads = [];

export function launchSnowLoad(seconds, teach = false) {
  const cell = findBranchTop();
  if (!cell) return;
  const quick = Math.max(SNOW_LOAD.minShare, 1 - Math.max(0, pressureNow() - 1) * SNOW_LOAD.quicken);
  snowLoads.push({ cell, startedAt: seconds, holds: SNOW_LOAD.growSeconds * quick * (teach ? SNOW_LOAD.teachSlower : 1), warned: false });
}

// a tree cell with sky right above it (snow settles on top of a branch), away from the hand
function findBranchTop() {
  let best = null, bestScore = -1;
  for (let attempt = 0; attempt < EDGE_TRIES; attempt++) {
    const x = Math.floor(Math.random() * GRID.width), y = 4 + Math.floor(Math.random() * GRID.height * 0.85);
    const isTree = (row) => initialTree.homeMask[row * GRID.width + x] === 1;
    if (!isTree(y) || isTree(y - 3)) continue;
    const screen = cellToScreen(x, y);
    const score = (pointer.screen ? Math.hypot(screen.x - pointer.screen.x, screen.y - pointer.screen.y) : 0) + Math.random() * 200;
    if (score > bestScore && !snowLoads.some((load) => Math.abs(load.cell.x - x) < 20 && Math.abs(load.cell.y - y) < 20)) { bestScore = score; best = { x, y }; }
  }
  return best;
}

export const loadShare = (load, seconds) => Math.min(1, (seconds - load.startedAt) / load.holds);
export const loadScreen = (load) => cellToScreen(load.cell.x, load.cell.y);

export function stepSnowLoads(seconds) {
  for (let index = snowLoads.length - 1; index >= 0; index--) {
    const load = snowLoads[index], share = loadShare(load, seconds);
    if (!load.warned && share >= SNOW_LOAD.trembleFrom) { load.warned = true; warnTheCrew(loadScreen(load), seconds, load.holds * (1 - share)); }
    if (share < 1) continue;
    slideDown(load, seconds);
    snowLoads.splice(index, 1);
  }
}

// too heavy: the snow slides down the branch below, tearing grains all the way
function slideDown(load, seconds) {
  for (let step = 0; step < SNOW_LOAD.slideSteps; step++) {
    const along = step / (SNOW_LOAD.slideSteps - 1);
    knockAt(load.cell.x + (Math.random() - 0.5) * SNOW_LOAD.slideRadius, load.cell.y + along * SNOW_LOAD.slideCells, SNOW_LOAD.slideRadius * (1 - along * 0.4));
  }
  triggerGasp(seconds);
  loseStreak();
  countTonight("snowSlid");
}

export const snowLoadAt = (x, y) => snowLoads.find((load) => { const screen = loadScreen(load); return Math.hypot(screen.x - x, screen.y - y + 6) < SNOW_LOAD.tapRadius; });
export function shakeOff(load) { snowLoads.splice(snowLoads.indexOf(load), 1); countTonight("snowShaken"); }
export const resetSnowLoads = () => { snowLoads.length = 0; };
if (import.meta.env.DEV) window.snowLoads = snowLoads;   // debug: the snow on the branches
