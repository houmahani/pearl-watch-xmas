import { LEARNING } from "../../config/learning.js";
import { learnLesson } from "./driftTraits.js";
import { speak } from "../../speech/voice.js";
import { run } from "../../game/chapter.js";

// What each elf learns from what happens to it.

// A gap repaired: remember how long the trip was.
export function learnFromRepair(elf) {
  if (!elf.choice || elf.choice.learnedFrom) return;
  elf.choice.learnedFrom = true;
  if (elf.choice.feelings.distance > LEARNING.longTripShare) learnLesson(elf, LEARNING.longTrip);
}
// The hand knocked loose grains this elf placed itself (counted on the GPU, grain by grain): warier of the hand, keener to guard.
export function learnFromBrokenWork(elf, grainsLost, seconds) {
  elf.lastWorkBroken = { grains: grainsLost, at: seconds, night: run.nightIndex };
  speak(elf, "myWorkBroken");
  if (seconds - (elf.lastRebrokenLesson ?? -Infinity) < LEARNING.rebrokenCooldown) return;
  elf.lastRebrokenLesson = seconds;
  learnLesson(elf, LEARNING.rebroken);
}
// Someone held its ladder or brought it sand.
export const learnFromHelp = (elf) => learnLesson(elf, LEARNING.helped);
// It asked and nobody came.
export const learnFromSilence = (elf) => learnLesson(elf, LEARNING.unanswered);
