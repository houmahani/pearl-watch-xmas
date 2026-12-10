import { float, vec2, sin, cos, fract, time, smoothstep, step } from "three/tsl";
import { MAGIC } from "../config/look.js";
import { treeGeometry } from "../tree/treeGeometry.js";

const GEOMETRY = treeGeometry();

// the tree breathes out its dust: now and then a fine grain at a branch's edge lifts off, spirals up and away, fades,
// then settles back in its place; returns its offset (cells) and how visible it is (0–1)
export function computeExhale(roll, cellX, thinness) {
  const cycle = fract(time.div(MAGIC.exhaleCycleSeconds).add(roll.mul(53.3)));
  const atTheEdge = smoothstep(float(0.5), float(0.9), thinness);
  const isChosen = step(fract(roll.mul(71.9)), atTheEdge.mul(MAGIC.exhaleShare));
  const progress = cycle.div(MAGIC.exhaleShareOfCycle).clamp(0, 1).mul(step(cycle, float(MAGIC.exhaleShareOfCycle))).mul(isChosen);
  const outwards = cellX.sub(GEOMETRY.centreX).sign();
  const turn = progress.mul(MAGIC.exhaleTurns * Math.PI * 2).add(roll.mul(6.28));
  const travel = progress.mul(progress).mul(MAGIC.exhaleCells);
  const offset = vec2(outwards.mul(travel.mul(0.6)).add(sin(turn).mul(travel.mul(0.15))), travel.negate().add(cos(turn).mul(travel.mul(0.1))));
  // gone at the end of its flight, back in place (fading in) at the start of the next
  const visible = float(1).sub(smoothstep(float(0.4), float(0.95), progress)).max(float(1).sub(isChosen)).max(step(float(0.999), float(1).sub(progress)));
  return { offset, visible };
}
