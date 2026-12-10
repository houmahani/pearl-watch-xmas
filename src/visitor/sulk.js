import { VISITOR } from "../config/visitor.js";
import { crew } from "../crew/crew.js";
import { belief } from "./visitorBelief.js";

const CAN_SULK = new Set(["rest", "toPile", "toTree", "guard"]);   // on the ground, not up a ladder or holding one

// The hand helped, then breaks the tree: the elves on the ground stop, turn their backs and sulk for a moment.
export function sulkIfBetrayed(seconds) {
  const betrayed = belief.owedTrust && (seconds - belief.lastHelpAt < VISITOR.betrayalWindow || belief.label === "helper");
  belief.owedTrust = false;
  if (!betrayed) return;
  for (const elf of crew) {
    if (!CAN_SULK.has(elf.task) || elf.climb > 0 || elf.idle?.name === "lap") continue;
    elf.sulkUntil = seconds + VISITOR.sulkTime;
    elf.frozenUntil = Math.max(elf.frozenUntil, elf.sulkUntil);
  }
}
