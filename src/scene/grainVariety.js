import { mix, color } from "three/tsl";
import { ALIVE, DOTS } from "../config/look.js";
import { computeTwinkle } from "./twinkle.js";

// each grain is drawn in its own measured colour, and now and then it glints (one here, one there, never a whole zone)
export function buildGrainVariety({ speckColour, glintRoll }) {
  const glint = computeTwinkle(glintRoll);
  return { colour: mix(speckColour.mul(DOTS.speckDepth), color(ALIVE.glint), glint.mul(ALIVE.glintStrength)) };
}
