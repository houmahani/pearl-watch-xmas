import { LEARNING } from "../../config/learning.js";
import { crew } from "../crew.js";
import { learnLesson } from "./driftTraits.js";

// What each elf learns from what happens to it.

// A gap repaired: remember where, and how long the trip was.
export function learnFromRepair(elf, seconds) {
  elf.repairs ??= [];
  elf.repairs.push({ x: elf.hole.x, y: elf.hole.y, at: seconds, rebroken: false });
  if (elf.repairs.length > LEARNING.repairsRemembered) elf.repairs.shift();
  if (!elf.choice || elf.choice.learnedFrom) return;
  elf.choice.learnedFrom = true;
  if (elf.choice.feelings.distance > LEARNING.longTripShare) learnLesson(elf, LEARNING.longTrip);
}
// The hand breaks the tree: an elf whose recent repair is broken again grows warier.
export function learnFromBreak(cellX, cellY, seconds) {
  for (const elf of crew) {
    for (const repair of elf.repairs ?? []) {
      if (repair.rebroken || seconds - repair.at > LEARNING.rebrokenWindow) continue;
      if (Math.hypot(repair.x - cellX, repair.y - cellY) > LEARNING.rebrokenRadius) continue;
      repair.rebroken = true;
      learnLesson(elf, LEARNING.rebroken);
    }
  }
}
// Someone held its ladder or brought it sand.
export const learnFromHelp = (elf) => learnLesson(elf, LEARNING.helped);
// It asked and nobody came.
export const learnFromSilence = (elf) => learnLesson(elf, LEARNING.unanswered);
