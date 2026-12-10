import { float, vec2, fract, time, smoothstep, step } from "three/tsl";
import { MAGIC } from "../config/look.js";

// now and then one single dot slowly brightens to snow white, drifts up a little and fades back: never a whole zone
// returns how lit it is (0–1) and how far it has risen (cells)
export function computeDriftingLight(roll) {
  const cycle = fract(time.div(MAGIC.lightCycleSeconds).add(roll.mul(97.1)));
  const isChosen = step(fract(roll.mul(61.7)), float(MAGIC.lightShare));
  const progress = cycle.div(MAGIC.lightShareOfCycle).clamp(0, 1);
  const inEvent = step(cycle, float(MAGIC.lightShareOfCycle));
  const lit = smoothstep(float(0), float(0.35), progress).mul(float(1).sub(smoothstep(float(0.55), float(1), progress))).mul(inEvent).mul(isChosen);
  return { lit, rise: progress.mul(progress).mul(inEvent).mul(isChosen).mul(MAGIC.lightRiseCells) };
}
