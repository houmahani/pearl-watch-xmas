import { GRIEF } from "../config/grief.js";
import { ELF_LOOKS } from "../config/elfLooks.js";
import { initialTree } from "../sand/grid.js";
import { sensingIsLive, totalMissing } from "./senseSand.js";
import { crew } from "./crew.js";

const ON_THE_GROUND = new Set(["rest", "toPile", "toTree", "guard"]);
let mourning = false;

// The tree almost gone: each of the four cries or fumes. On the ground it stops and faces us; busy up a ladder or holding one,
// it keeps working with its head turned to us, crying or fuming (elf/applyEmotion.js). Once per disaster.
export function grieveIfDevastated(seconds) {
  if (!sensingIsLive()) return;
  const missingShare = totalMissing() / initialTree.grainCount;
  if (mourning) {
    if (missingShare < GRIEF.recoveredBelow) mourning = false;
    return;
  }
  if (missingShare < GRIEF.devastatedAbove) return;
  mourning = true;
  crew.forEach((elf, index) => {
    if (!ELF_LOOKS[elf.personality]?.grief) return;
    elf.griefStart = seconds + index * GRIEF.staggerSeconds;
    elf.griefUntil = elf.griefStart + GRIEF.griefSeconds;
    elf.griefStops = ON_THE_GROUND.has(elf.task) && elf.climb <= 0;
    if (elf.griefStops) elf.frozenUntil = Math.max(elf.frozenUntil, elf.griefUntil);
  });
}
// the pose an elf grieves in right now, or null
export const griefPose = (elf, seconds) => (seconds >= elf.griefStart && seconds < elf.griefUntil ? ELF_LOOKS[elf.personality].grief : null);
