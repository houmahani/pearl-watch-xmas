import { float, vec2, vec3, sin, cos, fract, time, smoothstep, select } from "three/tsl";
import { MAGIC } from "../config/look.js";
import { treeGeometry } from "../tree/treeGeometry.js";

const GEOMETRY = treeGeometry();
const TREE_TOP = GEOMETRY.topTip.y;
const TREE_HEIGHT = GEOMETRY.centreY + GEOMETRY.outerRadius - TREE_TOP;

// each grain floats a tiny bit around its spot, at its own pace, like dust held in the air (in cells)
export function computeFloat(roll) {
  const pace = float(MAGIC.floatSpeed).mul(fract(roll.mul(17.3)).mul(0.6).add(0.7));
  const phase = roll.mul(628.3);
  return vec2(sin(time.mul(pace).add(phase)), cos(time.mul(pace.mul(0.83)).add(phase.mul(1.7)))).mul(MAGIC.floatCells);
}

// the branches sway in a slow breeze that climbs the tree: more at the top and out at the tips, nothing at the base (in cells)
export function computeBreeze(cellX, cellY) {
  const heightUp = float(GEOMETRY.centreY + GEOMETRY.outerRadius).sub(cellY).div(TREE_HEIGHT).clamp(0, 1);
  const outwards = cellX.sub(GEOMETRY.centreX).div(GEOMETRY.width / 2);
  const reach = heightUp.pow(1.5).mul(outwards.abs().mul(MAGIC.breezeTips).add(1));
  const wave = sin(time.mul(Math.PI * 2 / MAGIC.breezeSeconds).sub(heightUp.mul(MAGIC.breezeClimb)));
  return vec2(wave.mul(MAGIC.breezeCells), wave.mul(outwards).mul(MAGIC.breezeCells * MAGIC.breezeLift)).mul(reach);
}

// the tree is a real cone: each dot sits somewhere in the round, in front of or behind the trunk, deeper where the tree is wider;
// at rest each dot still lands on its spot in the reference (see sandDots.js); then it swings slowly along its own ring around the trunk, at its own pace, so front and back dots pass each other (in cells)
export function computeVolume(cellX, cellY, roll) {
  const ringRadius = cellY.sub(TREE_TOP).div(TREE_HEIGHT).clamp(0, 1).mul(GEOMETRY.width / 2);
  const side = cellX.sub(GEOMETRY.centreX);
  const roomInDepth = ringRadius.mul(ringRadius).sub(side.mul(side)).max(0).sqrt();
  const frontOrBack = select(fract(roll.mul(53.1)).greaterThan(0.5), float(1), float(-1));
  const depth = roomInDepth.mul(fract(roll.mul(29.7)).sqrt()).mul(frontOrBack).mul(MAGIC.coneDepth);
  const pace = float(Math.PI * 2 / MAGIC.swingSeconds).mul(fract(roll.mul(11.9)).mul(0.7).add(0.65));
  const angle = sin(time.mul(pace).add(roll.mul(628.3))).mul(MAGIC.swingAngle);
  const swungSide = side.mul(cos(angle)).add(depth.mul(sin(angle)));
  return vec3(swungSide.sub(side), depth.mul(cos(angle)).sub(side.mul(sin(angle))), depth);   // side shift, depth now, depth at rest
}

// how far back a dot sits: 0 at the front of the tree, 1 at the very back
export function computeBackness(depthCells) {
  return depthCells.div(GEOMETRY.width / 2 * MAGIC.coneDepth).negate().mul(0.5).add(0.5).clamp(0, 1);
}

// each dot's ink breathes slowly at its own pace, so the tree is never quite still: 1 - shimmer at the faintest, 1 at the fullest
export function computeShimmer(roll) {
  const pace = float(Math.PI * 2 / MAGIC.shimmerSeconds).mul(fract(roll.mul(23.9)).mul(0.8).add(0.6));
  return float(1).sub(sin(time.mul(pace).add(roll.mul(628.3))).mul(0.5).add(0.5).mul(MAGIC.shimmer));
}

// the lower left is slightly out of focus, as in the reference: 0 in focus, 1 at its softest
export function computeSoftFocus(cellX, cellY) {
  const towardsLeft = float(GEOMETRY.centreX).sub(cellX).div(GEOMETRY.width / 2);
  const down = cellY.sub(GEOMETRY.centreY).div(GEOMETRY.outerRadius);
  return smoothstep(float(MAGIC.focusFrom), float(MAGIC.focusTo), towardsLeft).mul(smoothstep(float(MAGIC.focusTopFrom), float(MAGIC.focusTopTo), down)).mul(MAGIC.focusStrength);
}
