import { coreElves } from "../warmth/warmth.js";
import { speak } from "../speech/voice.js";

const LINES = { helper: "helper", "playful breaker": "playful", "relentless breaker": "relentless" };

// The crew has changed its mind about the visitor: one of them says it to our face.
export function sayWhatWeThink(label) {
  const lines = LINES[label];
  const elves = coreElves();
  if (lines) speak(elves[Math.floor(Math.random() * elves.length)], lines, { group: "belief" });
}
