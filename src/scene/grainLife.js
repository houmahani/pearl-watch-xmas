import { float, vec2, sin, time, fract, smoothstep, mix } from "three/tsl";
import { GRAIN_LIFE } from "../config/look.js";

// Each grain alive on its own, never in step with the others: it swells and shrinks at its own pace,
// and now and then gives a little hop and lands back on its spot (size: multiplier, hop: offset in cells, up)
export function computeGrainLife(roll) {
  const pulseSeconds = mix(float(GRAIN_LIFE.pulseSeconds[0]), float(GRAIN_LIFE.pulseSeconds[1]), fract(roll.mul(37.1)));
  const size = sin(time.mul(Math.PI * 2).div(pulseSeconds).add(roll.mul(628.3))).mul(GRAIN_LIFE.pulse).add(1);
  const cycle = fract(time.div(GRAIN_LIFE.hopSeconds).add(fract(roll.mul(91.7))));   // where this grain is in its own hop cycle
  const hopping = smoothstep(float(GRAIN_LIFE.hopShare), float(0), cycle);            // 1 → 0 over the first sliver of the cycle
  const arc = hopping.mul(float(1).sub(hopping)).mul(4);                               // up and down again
  return { size, hop: vec2(0, arc.mul(-GRAIN_LIFE.hopCells)) };
}
