import { float, color, mix, hash, screenCoordinate, time, step } from "three/tsl";
import { WONDERS } from "../config/wonders.js";
import { frostShow } from "../wonders/frost.js";

const FROST = WONDERS.frost;
const SPARKLE_PIXELS = 3;   // the sparkles are chosen per little square of the screen

// Frost on the tree: each dot turns icy, and here and there one sparkles above white (so it blooms), the sparkles moving on.
export function frostOver(colour) {
  const square = screenCoordinate.xy.div(SPARKLE_PIXELS).floor();
  const moment = time.mul(FROST.sparkleRate).floor();
  const sparkle = step(float(1 - FROST.sparkleShare), hash(square.x.add(square.y.mul(733)).add(moment.mul(131))));
  const icy = mix(colour, color(FROST.colour), frostShow.mul(FROST.tint));
  return mix(icy, color(FROST.colour).mul(FROST.sparkleHeat), sparkle.mul(frostShow));
}
