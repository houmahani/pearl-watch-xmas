import { BONDING } from "../config/bonding.js";
import { crew } from "../crew/crew.js";
import { cellToScreen } from "../world/screenMapping.js";
import { perchCell } from "../crew/perch.js";
import { playSound } from "../sound/sounds.js";

const DOZE = BONDING.doze;

// The sleepy one dozing on its perch: a tap wakes it with a start and it grumbles. Woken once, it pretends to be awake when the hand comes near.
export function dozerAt(x, y) {
  const elf = crew.find((candidate) => candidate.task === "perched");
  if (!elf) return null;
  const perch = cellToScreen(perchCell.x, perchCell.y);
  return Math.hypot(perch.x - x, perch.y - 20 - y) < DOZE.tapRadius ? { kind: "dozer", elf } : null;
}
export function wakeTheDozer(elf, seconds) {
  elf.wokenAt = seconds;
  elf.timesWoken = (elf.timesWoken ?? 0) + 1;
  playSound("pop");
}
// its face on the perch: grumbling just after a wake, eyes wide open pretending when the hand is near (once it has been caught), else asleep
export function dozerMood(elf, seconds, handNear) {
  if (seconds - (elf.wokenAt ?? -Infinity) < DOZE.grumbleSeconds) return "cross";
  if ((elf.timesWoken ?? 0) > 0 && handNear) return "wary";
  return null;
}
