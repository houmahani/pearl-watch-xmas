import { inGrains } from "../config/grid.js";
import { inPixels } from "../world/view.js";
import { SETTINGS } from "../config/settings.js";
import { holes } from "./holes.js";
import { sensingIsLive, totalMissing } from "./senseSand.js";
import { createElf, crew } from "./crew.js";
import { HELPER_PERSONALITY } from "./personalities.js";
import { passJobs } from "../sand/elfGpuWork.js";
import { hasWork } from "./updateElf.js";
export const HELPER_OFFSCREEN_START = 60, HELPER_OFFSCREEN_SPACING = 25;   // px past the screen edge where helpers arrive from

export const HELP = { callDuration: 1.0, grainsPerHelper: inGrains(250), minimumHelpers: 2 };
export let callInProgress = false;
export function workload() {
  if (sensingIsLive()) return totalMissing();
  return holes.reduce((sum, hole) => sum + Math.max(0, hole.estimate ?? 0), 0);
}
export function freeBowlIndex() {
  const used = new Set(crew.map((elf) => elf.index));
  for (let index = SETTINGS.crewSize; index < SETTINGS.crewSize + SETTINGS.maxHelpers; index++) if (!used.has(index)) return index;
  return null;
}
export function checkForHelp(seconds) {
  if (callInProgress) return;
  const helpersHere = crew.filter((elf) => elf.helper && !elf.saidGoodbye).length;
  const wanted = Math.min(SETTINGS.maxHelpers, Math.ceil(workload() / HELP.grainsPerHelper) - SETTINGS.crewSize) - helpersHere;
  if (wanted < HELP.minimumHelpers) return;
  // the caller: a core elf standing on the ground, not up a ladder
  const caller = crew.find((elf) => !elf.helper && ["rest", "toPile", "toTree"].includes(elf.task) && seconds >= elf.frozenUntil);
  if (!caller) return;
  callInProgress = true;
  caller.callingUntil = seconds + HELP.callDuration;
  caller.frozenUntil = caller.callingUntil;
  setTimeout(() => { spawnHelpers(wanted); callInProgress = false; }, HELP.callDuration * 1000);
}
export function spawnHelpers(count) {
  for (let helperNumber = 0; helperNumber < count; helperNumber++) {
    const bowlIndex = freeBowlIndex();
    if (bowlIndex === null) return;
    const fromLeft = helperNumber % 2 === 0;
    const offscreenDistance = inPixels(HELPER_OFFSCREEN_START + helperNumber * HELPER_OFFSCREEN_SPACING);
    const offscreenX = fromLeft ? -offscreenDistance : innerWidth + offscreenDistance;
    crew.push(createElf(bowlIndex, { helper: true, x: offscreenX, home: offscreenX, restStyle: "leave", phase: Math.random() * 10, personality: HELPER_PERSONALITY }));
  }
}
// helpers with nothing left to do wave goodbye (leaving what is in their bowl to the crew), walk off, and are gone
export function updateHelpersLeaving(seconds) {
  for (const elf of crew) {
    if (!elf.helper || elf.task !== "rest" || hasWork()) { if (elf.helper && hasWork()) elf.saidGoodbye = false; continue; }
    if (!elf.saidGoodbye) { elf.saidGoodbye = true; elf.wavingUntil = seconds + 1.2; elf.frozenUntil = elf.wavingUntil; passJobs.push({ fromIndex: elf.index, toIndex: crew[0].index }); }
  }
  for (let index = crew.length - 1; index >= 0; index--) {
    const elf = crew[index];
    if (elf.helper && elf.saidGoodbye && seconds > elf.wavingUntil && Math.abs(elf.x - elf.home) < 2) crew.splice(index, 1);
  }
}
