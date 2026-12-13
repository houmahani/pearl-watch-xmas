import { crew } from "../crew/crew.js";
import { POSE_TIMES } from "../config/elf.js";
import { GLOBE } from "../config/globe.js";

const ON_THE_GROUND = new Set(["rest", "toPile", "toTree", "fetchSand", "bringSand", "toHold", "toPerch", "waitLadder"]);

// The ground shakes: the elves standing on it (not up a ladder) lose their balance and fall on their bottoms; a small tremble only topples some of them.
export function fallDown(seconds, strength) {
  for (const elf of crew) {
    if (elf.climb > 0 || !ON_THE_GROUND.has(elf.task)) continue;
    if (strength < GLOBE.fallAbove && Math.random() > strength / GLOBE.fallAbove) continue;
    elf.tripStart = seconds;
    elf.tripUntil = seconds + POSE_TIMES.tripSeconds;
    elf.frozenUntil = elf.tripUntil;
  }
}
