import { ELF_LOOKS } from "../config/elfLooks.js";
import { GAME } from "../config/game.js";
import { coreElves } from "../warmth/warmth.js";
import { marvel } from "../wonder/marvel.js";
import { say } from "../speech/speech.js";
import { playSound } from "../sound/sounds.js";

const SAD_WORDS = ["No star tonight…", "Not enough light…"];
const SPEAK_AFTER_SECONDS = 1.2;

// Midnight with too few pearls: no star; each of the four faces us, crying or cross (its grief), and one says it.
export function grieveTheNight(seconds) {
  const elves = coreElves();
  elves.forEach((elf, order) => marvel(elf, seconds, { pose: ELF_LOOKS[elf.personality]?.grief ?? "cry", duration: GAME.winCardAfter, delay: order * 0.3, facingUs: true }));
  playSound("collapse");
  setTimeout(() => say(elves[0], SAD_WORDS[Math.floor(Math.random() * SAD_WORDS.length)], 3, { urgent: true }), SPEAK_AFTER_SECONDS * 1000);
}
