import { max, mix, color } from "three/tsl";
import { NIGHT_LIGHT } from "../config/evening.js";

// A colour as it shines at night: its own hue at full brightness, warmed a little; amount 0 = as by day, 1 = fully lit.
export function liftForNight(colour, amount) {
  const brightest = max(max(colour.r, colour.g), colour.b).max(0.05);
  const shining = mix(colour.div(brightest), color(NIGHT_LIGHT.warm), NIGHT_LIGHT.warmShare).mul(NIGHT_LIGHT.dotBoost);
  return mix(colour, shining, amount);
}
