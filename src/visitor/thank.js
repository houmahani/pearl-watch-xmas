import { VISITOR } from "../config/visitor.js";
import { crew } from "../crew/crew.js";
import { belief } from "./visitorBelief.js";

const CAN_WAVE = new Set(["rest", "toPile", "toTree", "guard"]);   // on the ground, hands free

// An elf waves its thanks at the hand.
export function thankElf(elf, seconds) {
  if (!CAN_WAVE.has(elf.task) || elf.climb > 0 || elf.idle?.name === "lap") return;
  elf.thankUntil = seconds + VISITOR.thankTime;
  elf.frozenUntil = Math.max(elf.frozenUntil, elf.thankUntil);
}
// The crew has just made up its mind that the visitor is a helper: everyone at rest waves.
export function thankIfNowHelper(changedFrom, seconds) {
  if (changedFrom === null || belief.label !== "helper") return;
  for (const elf of crew) if (elf.task === "rest") thankElf(elf, seconds);
}
