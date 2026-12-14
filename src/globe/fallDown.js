import { crew } from "../crew/crew.js";
import { POSE_TIMES } from "../config/elf.js";
import { GLOBE } from "../config/globe.js";
import { speak } from "../speech/voice.js";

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
  const shaken = crew.filter((elf) => !elf.helper && !elf.ill);
  speak(shaken[Math.floor(Math.random() * shaken.length)], strength >= GLOBE.fallAbove ? "tremorHard" : "tremor", { group: "tremor", urgent: true });
}
