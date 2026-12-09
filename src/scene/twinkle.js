import { float, sin, pow, max, step, fract, time, uniform } from "three/tsl";
import { ALIVE } from "../config/look.js";

export const twinkleShare = uniform(ALIVE.twinkleShare);

// a few grains light up now and then, each at its own pace: 0 most of the time, up to 1 at the peak of its glint
export function computeTwinkle(roll) {
  const isTwinkler = step(fract(roll.mul(91.7)), twinkleShare);
  const pace = float(ALIVE.twinkleSpeed).mul(fract(roll.mul(37.3)).mul(0.6).add(0.7));
  const wave = max(sin(time.mul(pace).add(roll.mul(628.3))), float(0));
  return pow(wave, float(ALIVE.twinkleSharpness)).mul(isTwinkler);
}

// the core's light breathes slowly: around 1, a little up and down
export const breath = float(1).add(sin(time.mul(Math.PI * 2 / ALIVE.breathSeconds)).mul(ALIVE.breathAmount));
