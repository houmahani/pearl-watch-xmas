import { ELF_LOOKS } from "../config/elfLooks.js";
import { GAME } from "../config/game.js";
import { coreElves } from "../warmth/warmth.js";
import { closeRequestsFrom } from "../crew/board.js";
import { ladders } from "../crew/ladders.js";
import { marvel } from "../wonder/marvel.js";
import { say } from "../speech/speech.js";
import { playSound } from "../sound/sounds.js";
import { GRIEF_LINES } from "../data/griefLines.js";
import { pearlScore } from "../pearls/pearls.js";

const SPEAK_AFTER_SECONDS = 1.2;
const GRIEF_HOLD_SECONDS = 4;   // each spell of grief while the card is up, renewed before it ends
// "so close" only one pearl short of the star; further off they know they blew it
const griefLinesFor = (kept) => kept === 0 ? GRIEF_LINES.none : GAME.starNeeds - kept === 1 ? GRIEF_LINES.close : GRIEF_LINES.far;
const griefPose = (elf) => ELF_LOOKS[elf.personality]?.grief ?? "cry";

// Midnight with too few pearls: no star; each of the four faces us, crying or cross (its grief), and one says it.
export function grieveTheNight(seconds) {
  const elves = coreElves();
  for (const elf of elves) {   // whatever it was doing, it comes down to the snow
    closeRequestsFrom(elf);
    Object.assign(elf, { task: "rest", hole: null, request: null, helpedBy: null, defence: null, climb: 0, onLadder: false, onTower: false, perched: false, ladder: null });
  }
  ladders.length = 0;   // the work is over: the ladders come down
  elves.forEach((elf, order) => marvel(elf, seconds, { pose: griefPose(elf), duration: GAME.winCardAfter, delay: order * 0.3, facingUs: true }));
  playSound("collapse");
  const lines = griefLinesFor(pearlScore().kept);
  setTimeout(() => say(elves[0], lines[Math.floor(Math.random() * lines.length)], 3, { urgent: true }), SPEAK_AFTER_SECONDS * 1000);
}

// While the failed night's card is up the four stay heartbroken, facing us: no going back to work
export function keepGrieving(seconds) {
  for (const elf of coreElves()) {
    if (elf.frozenUntil > seconds + 0.2) continue;
    Object.assign(elf, { task: "rest", hole: null, defence: null });
    marvel(elf, seconds, { pose: griefPose(elf), duration: GRIEF_HOLD_SECONDS, facingUs: true });
  }
}
