import { BRIEFING } from "../data/briefing.js";
import { GAME } from "../config/game.js";
import { coreElves } from "../warmth/warmth.js";
import { marvel } from "../wonder/marvel.js";
import { say } from "../speech/speech.js";

const BRIEF = GAME.briefing;
const brief = { until: -Infinity };

// is the crew still telling us the plan? (nothing else comes meanwhile: birds, magpies)
export const briefingOn = (seconds) => seconds < brief.until;

// As the night begins the elves turn to us one after the other and say the plan: they dress the tree, we watch for the magpies.
export function briefTheCrew(seconds) {
  const elves = coreElves();
  brief.until = seconds + BRIEF.firstAfter + (BRIEFING.length - 1) * BRIEF.betweenSeconds + BRIEF.holdSeconds;
  BRIEFING.forEach((step, order) => {
    const elf = elves.find((candidate) => candidate.personality === step.who);
    if (!elf) return;
    const delay = BRIEF.firstAfter + order * BRIEF.betweenSeconds;
    marvel(elf, seconds, { pose: step.pose, duration: BRIEF.holdSeconds, delay, facingUs: true });
    setTimeout(() => say(elf, step.line, BRIEF.holdSeconds, { urgent: true }), delay * 1000);
  });
}
