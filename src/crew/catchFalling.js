import { RESCUE } from "../config/rescue.js";
import { GRID } from "../config/grid.js";
import { SETTINGS } from "../config/settings.js";
import { crew } from "./crew.js";
import { scoopJobs } from "../sand/elfGpuWork.js";
import { cellToScreen } from "../world/screenMapping.js";
import { grainsInBowl } from "./readBowls.js";
import { chooseGap } from "./chooseGap.js";
import { askForHolderIfHigh } from "./holdLadder.js";
import { speak } from "../speech/voice.js";

const CATCH = RESCUE.catch;
const FREE_TASKS = new Set(["rest", "toPile", "guard"]);
let lastSentAt = -Infinity;

// The tree has just been broken at a column: the nearest free elf drops what it was doing and runs under the falling grains.
export function sendCatcher(column, seconds) {
  const catcher = crew.find((elf) => elf.task === "catchFalling");
  if (catcher) { catcher.catchColumn = column; if (catcher.catchUntil !== null) catcher.catchUntil = Math.max(catcher.catchUntil, seconds + CATCH.seconds); return; }   // follows the hand: the grains fall where it breaks now
  if (seconds - lastSentAt < CATCH.everySeconds) return;
  const x = cellToScreen(column, GRID.height).x;
  const free = crew.filter((elf) => !elf.helper && !elf.ill && elf.climb <= 0 && FREE_TASKS.has(elf.task) && grainsInBowl(elf) === 0 && Math.abs(elf.x - x) < CATCH.reachPixels);
  const elf = free.sort((one, other) => Math.abs(one.x - x) - Math.abs(other.x - x))[0];
  if (!elf) return;
  lastSentAt = seconds;
  Object.assign(elf, { task: "catchFalling", catchColumn: column, catchUntil: null, caught: 0, hole: null, frozenUntil: 0, marvel: null });
  speak(elf, "catching", { group: "catch", urgent: true });
}

// Run there, then hold the bowl up while the grains fall into it (each frame a GPU scoop just above its head), then off to put them back.
export function updateCatcher(elf, walkTowards, deltaSeconds, seconds, scale) {
  const x = cellToScreen(elf.catchColumn, GRID.height).x;
  if (elf.catchUntil === null) {
    if (walkTowards(elf, x, deltaSeconds * CATCH.runPace)) elf.catchUntil = seconds + CATCH.seconds;
    return;
  }
  if (seconds < elf.catchUntil) {
    walkTowards(elf, x, deltaSeconds * CATCH.runPace);   // keeps under the grains as the hand moves on
    const grains = grainsInBowl(elf);
    if (grains > (elf.caught ?? 0)) elf.pouringUntil = seconds + CATCH.bowl.pourSeconds;
    elf.caught = grains;
    if (!scoopJobs.some((job) => job.elfIndex === elf.index)) scoopJobs.push({ column: elf.catchColumn, row: GRID.height - CATCH.bowlRowsUp, elfIndex: elf.index });
    return;
  }
  if (elf.caught > CATCH.bowl.proudAbove) speak(elf, "caught", { urgent: true });
  elf.caught = 0;
  const gap = chooseGap(elf);
  if (!gap) { elf.task = "rest"; return; }
  elf.hole = gap;
  elf.carrying = SETTINGS.bowlSize;   // its bowl is read back from the GPU: what it didn't catch it won't place
  elf.task = "toTree";
  askForHolderIfHigh(elf, scale);
}

// What the bowl shows: how full it really is (the GPU's count) and whether grains are pouring in right now.
export function catchBowlOf(elf, seconds) {
  if (elf.catchUntil === null) return null;
  return { fill: (elf.caught ?? 0) / SETTINGS.bowlSize, pour: seconds < (elf.pouringUntil ?? 0) ? 1 : 0 };
}
