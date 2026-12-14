import { crew } from "../crew/crew.js";
import { marvel } from "../wonder/marvel.js";
import { canPlay } from "../play/canPlay.js";
import { noteHelpEvidence } from "../visitor/visitorBelief.js";
import { addSave } from "./streak.js";
import { game } from "./gameState.js";
import { playSound } from "../sound/sounds.js";

const CHEER_SECONDS = 1.4;
const WHOLE_CREW_AT = 3;   // saves in a row before every free elf cheers

// A save: it counts as helping, the streak grows, the elf nearest cheers; from three in a row, every free elf.
export function cheerTheSave(x, seconds) {
  addSave();
  playSound("chime", game.combo - 1);
  if (game.combo >= WHOLE_CREW_AT) playSound("cheer");
  noteHelpEvidence(seconds);
  const free = crew.filter((elf) => canPlay(elf, seconds)).sort((one, other) => Math.abs(one.x - x) - Math.abs(other.x - x));
  const cheering = game.combo >= WHOLE_CREW_AT ? free : free.slice(0, 1);
  for (const elf of cheering) marvel(elf, seconds, { pose: "cheer", duration: CHEER_SECONDS, facingUs: true });
}
