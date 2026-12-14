import { crew } from "./crew.js";
import { traitsOf } from "./personalities.js";
import { run } from "../game/chapter.js";
import { speak } from "../speech/voice.js";

// Now and then an elf says why it picked its gap: the hand it is avoiding (remembering when the hand broke its work before), or its strongest reason.
export function sayWhy(elf, best, skippedForTheHand) {
  if (skippedForTheHand) {
    const remembers = elf.lastWorkBroken && elf.lastWorkBroken.night < run.nightIndex;
    speak(elf, remembers ? "avoidsHandRemembers" : "avoidsHand", { group: "reason" });
    return;
  }
  const weights = traitsOf(elf).weights;
  let strongest = null, pull = 0;
  for (const reason in weights) {
    const contribution = Math.abs(weights[reason] * best.feelings[reason]);
    if (reason !== "danger" && contribution > pull) { strongest = reason; pull = contribution; }
  }
  if (!strongest) return;
  if (strongest === "height") { speak(elf, weights.height > 0 ? "heightHigh" : "heightLow", { group: "reason" }); return; }
  if (strongest === "crowd") {
    const other = crew.find((candidate) => candidate !== elf && !candidate.helper && candidate.hole);
    if (other) speak(elf, "crowd", { group: "reason", other });
    return;
  }
  speak(elf, strongest, { group: "reason" });
}
