import { TEAMWORK } from "../config/teamwork.js";
import { senseTotal } from "../senses/senses.js";
import { crew } from "./crew.js";
import { totalMissing } from "./senseSand.js";
import { grainsInBowl } from "./readBowls.js";
import { traitsOf } from "./personalities.js";

// elves repairing a gap (holders and carriers help, they don't count)
export const WORKING_TASKS = new Set(["toPile", "toTree", "climbUp", "paint", "climbDown", "waitSand", "climbToGather", "climbFromGather", "climbBranches", "paintBranch", "descendBranches", "fallFromTree"]);
const workStart = { since: null };

// When the tree was hit: each elf reacts after its own delay.
export function trackWorkStart(seconds, thereIsWork) {
  if (!thereIsWork) workStart.since = null;
  else workStart.since ??= seconds;
}
// Grains are still lying somewhere (on the ground, in the branches, in a bowl): the tree can still be finished.
export const sandLeft = () => senseTotal("loose") >= 1 || crew.some((elf) => grainsInBowl(elf) > 0);

// Gets up only if the damage needs one more pair of hands, and once its reaction time has passed.
export function mayStartWork(elf, seconds) {
  if (workStart.since === null || seconds - workStart.since < traitsOf(elf).reaction) return false;
  const needed = Math.max(1, Math.ceil(totalMissing() / TEAMWORK.grainsPerWorker));
  const working = crew.filter((other) => other !== elf && WORKING_TASKS.has(other.task)).length;
  return working < needed;
}
