import { color, float, select } from "three/tsl";
import { NIGHT_DOTS } from "../config/evening.js";

// A grain's colour at night, picked from the fairy-light palette by its own roll (0–1), so neighbours differ.
export function pickNightDotColour(roll) {
  const total = NIGHT_DOTS.reduce((sum, choice) => sum + choice.share, 0);
  let picked = color(NIGHT_DOTS[NIGHT_DOTS.length - 1].colour);
  let upTo = 1;
  for (let choiceIndex = NIGHT_DOTS.length - 2; choiceIndex >= 0; choiceIndex--) {
    upTo -= NIGHT_DOTS[choiceIndex + 1].share / total;
    picked = select(roll.lessThan(float(upTo)), color(NIGHT_DOTS[choiceIndex].colour), picked);
  }
  return picked;
}
