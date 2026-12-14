import { WARMTH } from "../config/warmth.js";
import { crew } from "../crew/crew.js";
import { departed } from "./warmth.js";

// An ill elf stays home; one that is leaving walks off the screen and is gone. Returns true if it took care of the elf (it then does nothing else).
export function stepColdElf(elf, walkTowards, deltaSeconds) {
  if (!elf.ill && !elf.leaving) return false;
  elf.hole = null;
  const arrived = walkTowards(elf, elf.home, deltaSeconds);
  if (elf.leaving && arrived) {
    crew.splice(crew.indexOf(elf), 1);
    departed.push(elf);
  }
  return true;
}

export const holdsItAgainstYou = (elf) => elf.leftOut >= WARMTH.resentAfter;

// How the cold shows on an elf at rest at home: ill, lying with a sneeze now and then; cold, a shiver now and then. Returns the pose, or null.
export function coldPose(elf, seconds) {
  if (elf.task !== "rest" || Math.abs(elf.x - elf.home) > 2) return null;
  if (elf.ill) return (seconds + elf.phase) % WARMTH.sneezeEvery < 1 ? "sneeze" : "lie";
  if (elf.chill > 0 && (seconds + elf.phase) % WARMTH.shiverEvery < WARMTH.shiverSeconds) return "shiver";
  return null;
}
