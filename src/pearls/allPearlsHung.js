import { PEARLS } from "../config/pearls.js";
import { ALL_HUNG_LINES } from "../data/pearlLines.js";
import { crew } from "../crew/crew.js";
import { pearls } from "./pearls.js";
import { marvel } from "../wonder/marvel.js";
import { say } from "../speech/speech.js";
import { playSound } from "../sound/sounds.js";
import { game } from "../game/gameState.js";

const ALL_HUNG = PEARLS.allHung;
const state = { cheered: false, hopeAt: null, cheerer: null };
const pick = (lines) => lines[Math.floor(Math.random() * lines.length)];
const onTheGround = (elf) => elf.climb <= 0 && !elf.onLadder && !elf.ill && !elf.helper;

// The moment the last pearl goes up: the elves on the ground cheer facing us, one says so, and a moment later another hopes the magpies keep away.
// Once a pearl comes down again, the next time they are all up is cheered again.
export function stepAllPearlsHung(seconds) {
  if (game.phase !== "playing") return;
  const allUp = pearls.filter((pearl) => pearl.state === "hung").length >= PEARLS.count;
  if (!allUp) { state.cheered = false; return; }
  if (!state.cheered) {
    state.cheered = true;
    const cheering = crew.filter(onTheGround);
    for (const elf of cheering) marvel(elf, seconds, { pose: "cheer", duration: ALL_HUNG.cheerSeconds, delay: Math.random() * ALL_HUNG.stagger, facingUs: true });
    state.cheerer = cheering[0] ?? crew[0];
    say(state.cheerer, pick(ALL_HUNG_LINES.cheer), ALL_HUNG.sayingSeconds, { urgent: true });
    playSound("cheer");
    state.hopeAt = seconds + ALL_HUNG.hopeAfter;
    if (import.meta.env.DEV) console.log("[pearl] all six hang: the crew cheers");
  }
  if (state.hopeAt !== null && seconds >= state.hopeAt) {
    state.hopeAt = null;
    const other = crew.find((elf) => elf !== state.cheerer && !elf.ill) ?? state.cheerer;
    say(other, pick(ALL_HUNG_LINES.hope), ALL_HUNG.sayingSeconds, { urgent: true });
  }
}
export const resetAllPearlsHung = () => Object.assign(state, { cheered: false, hopeAt: null, cheerer: null });
