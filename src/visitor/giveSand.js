import { SETTINGS } from "../config/settings.js";
import { scoopJobs } from "../sand/elfGpuWork.js";
import { crew } from "../crew/crew.js";
import { closeRequestsFrom } from "../crew/board.js";
import { traitsOf } from "../crew/personalities.js";
import { askForHolderIfHigh } from "../crew/holdLadder.js";
import { elfScale } from "../crew/updateElf.js";
import { learnFromHelp } from "../crew/learning/lessons.js";

const WAITING_TASKS = new Set(["toTree", "climbUp", "waitSand"]);
// an elf waiting for sand to be brought, or on its way to scoop some off the ground
const needsSand = (elf) => (elf.awaitingSand && WAITING_TASKS.has(elf.task)) || (elf.task === "toPile" && !elf.gather);

// The elf that needs sand nearest the hand, or null.
export function sandRecipientNear(screenX) {
  let best = null;
  for (const elf of crew) {
    if (needsSand(elf) && (!best || Math.abs(elf.x - screenX) < Math.abs(best.x - screenX))) best = elf;
  }
  return best;
}
// The visitor hands an elf the sand around a column: the grains are scooped into its bowl (moved, never made).
export function giveSand(elf, column) {
  scoopJobs.push({ column, elfIndex: elf.index });
  elf.carrying = SETTINGS.bowlSize;
  learnFromHelp(elf);
  if (!elf.awaitingSand) { elf.task = "toTree"; askForHolderIfHigh(elf, elfScale(elf)); return; }
  closeRequestsFrom(elf);   // a carrier already on its way keeps its bowl for another gap
  elf.awaitingSand = false;
  if (elf.task === "waitSand") { elf.task = "paint"; elf.timer = SETTINGS.paintTime * traitsOf(elf).paintBoost; }
}
