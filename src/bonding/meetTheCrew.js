import { BONDING } from "../config/bonding.js";
import { HELPED_REACTIONS } from "../config/wonder.js";
import { crew } from "../crew/crew.js";
import { coreElves, nameOf } from "../warmth/warmth.js";
import { marvel } from "../wonder/marvel.js";
import { showTip } from "../game/tip.js";

const MEET = BONDING.meet;
// until when the hellos go on
export const meeting = { until: 0 };

// The first night: the four, one after the other, turn to us and say hello their own way, while a line says their names.
export function meetTheCrew(seconds) {
  const elves = coreElves();
  meeting.until = seconds + MEET.helloSeconds + elves.length * MEET.gapSeconds;
  showTip(`Meet ${elves.slice(0, -1).map(nameOf).join(", ")} and ${nameOf(elves.at(-1))}.`);
  elves.forEach((elf, order) => {
    if (!crew.includes(elf) || elf.climb > 0) return;   // one up a ladder waves next time
    marvel(elf, seconds, { pose: HELPED_REACTIONS[elf.personality]?.pose ?? "wave", duration: MEET.helloSeconds, delay: order * MEET.gapSeconds, facingUs: true });
  });
}
