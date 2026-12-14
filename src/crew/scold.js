import { RESCUE } from "../config/rescue.js";
import { crew } from "./crew.js";
import { marvel } from "../wonder/marvel.js";
import { speak } from "../speech/voice.js";

const SCOLD = RESCUE.scold;
let lastAt = -Infinity;
// the angriest first: the perfectionist, then whoever is on the ground
const SCOLDERS = ["perfectionist", "eager", "clumsy", "sleepy"];

// The hand broke the tree: one elf on the ground turns to the visitor, hands on hips, and says so.
export function scoldTheHand(seconds) {
  if (seconds - lastAt < SCOLD.everySeconds) return;
  const onTheGround = crew.filter((elf) => !elf.helper && !elf.ill && elf.climb <= 0 && elf.task !== "catchFalling");
  const elf = SCOLDERS.map((personality) => onTheGround.find((candidate) => candidate.personality === personality)).find(Boolean);
  if (!elf) return;
  lastAt = seconds;
  marvel(elf, seconds, { pose: "angry", duration: SCOLD.seconds, delay: 0.4, facingUs: true });
  speak(elf, "scold", { urgent: true });
}
