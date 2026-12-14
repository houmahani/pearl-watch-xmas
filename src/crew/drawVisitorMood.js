import { ELF } from "../config/elf.js";
import { drawElf } from "../elf/drawElf.js";
import { VISITOR } from "../config/visitor.js";
import { pointer } from "../input/drag.js";
import { inPixels } from "../world/view.js";
import { noticeDistance, staresAtTheHand } from "../visitor/crewWariness.js";
import { holdsItAgainstYou } from "../warmth/coldElf.js";

const SULK_GAZE = { x: 0.6 * VISITOR.eyeShift, y: 0.9 * VISITOR.eyeShift };   // eyes down and away, in the elf's own facing

const sideOfHand = (elf) => (pointer.screen ? Math.sign(pointer.screen.x - elf.x) || elf.facing : elf.facing);
const handIsNear = (elf) => pointer.screen && Math.abs(pointer.screen.x - elf.x) < inPixels(noticeDistance());

// How an elf shows what it thinks of the visitor: thanks, sulks, or, wary, stares at the hand. Returns true if it drew the elf.
export function drawVisitorMood(elf, seconds, elfSeconds, react) {
  const restingAtHome = elf.task === "rest" && Math.abs(elf.x - elf.home) < 2;
  if (seconds < elf.sulkUntil || (holdsItAgainstYou(elf) && restingAtHome && handIsNear(elf))) {   // sulking, or still hurt you left it in the cold
    ELF.facing = -sideOfHand(elf);   // back turned
    drawElf(elf.x, elf.y, "sit", elfSeconds, { ...react, gaze: SULK_GAZE, mood: "sulk" });
    return true;
  }
  if (seconds < elf.thankUntil) {
    ELF.facing = sideOfHand(elf);
    drawElf(elf.x, elf.y, "wave", elfSeconds, { ...react, facingUs: true });
    return true;
  }
  const atHome = elf.task === "rest" && Math.abs(elf.x - elf.home) < 2;
  if (atHome && staresAtTheHand() && handIsNear(elf)) {
    ELF.facing = sideOfHand(elf);
    drawElf(elf.x, elf.y, "stare", elfSeconds, react);
    return true;
  }
  return false;
}
