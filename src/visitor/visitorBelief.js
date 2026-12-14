import { VISITOR } from "../config/visitor.js";
import { ADDRESS_OPTIONS } from "../helpers/addressOptions.js";

// What the crew believes about the visitor, from what its hand has done: shared by every elf.
// help and breaking: evidence (seconds of breaking on the tree; a helping click weighs helpWorth), slowly forgotten.
export const belief = { help: 0, breaking: ADDRESS_OPTIONS.naughty ? 60 : 0, recentBreaking: ADDRESS_OPTIONS.naughty ? 60 : 0, lastHelpAt: -Infinity, owedTrust: false, label: "unsure" };

export function noteBreakEvidence(deltaSeconds) {
  belief.breaking += deltaSeconds;
  belief.recentBreaking += deltaSeconds;
}
export function noteHelpEvidence(seconds) {
  belief.help += VISITOR.helpWorth;
  belief.lastHelpAt = seconds;
  belief.owedTrust = true;
}
// 0 = sure it's a breaker, 1 = sure it's a helper, 0.5 = no idea yet.
export const kindness = () => (belief.help + VISITOR.beliefPrior) / (belief.help + belief.breaking + 2 * VISITOR.beliefPrior);
// 0 = breaks now and then, 1 = keeps on breaking.
export const relentlessness = () => belief.recentBreaking / (belief.recentBreaking + VISITOR.relentlessHalf);

function labelOf() {
  if (kindness() > VISITOR.helperAbove) return "helper";
  if (kindness() >= VISITOR.breakerBelow) return "unsure";
  return relentlessness() > VISITOR.relentlessAbove ? "relentless breaker" : "playful breaker";
}
// Forgets a little, and returns the label it changed from (or null).
export function stepBelief(deltaSeconds) {
  const keep = Math.pow(0.5, deltaSeconds / VISITOR.beliefHalfLife);
  belief.help *= keep;
  belief.breaking *= keep;
  belief.recentBreaking *= Math.pow(0.5, deltaSeconds / VISITOR.relentlessHalfLife);
  const before = belief.label;
  belief.label = labelOf();
  return before !== belief.label ? before : null;
}
