import { ELF } from "../config/elf.js";
import { fromAngle } from "../helpers/math.js";
import { drawDot, drawTaperedCurve } from "../draw/ink.js";

const LIMB_WIDTH = 0.85;   // limbs a little finer than the outline

// A thin limb bending at its middle; an arm ends in a small hand, a leg in a pointed shoe curling up.
export function drawLimb(root, [upperAngle, lowerAngle], length, isArm, footSide = 1) {
  const half = length / 2;
  const joint = fromAngle(root, upperAngle, half);
  const tip = fromAngle(joint, upperAngle + lowerAngle, half);
  drawTaperedCurve(root, joint, tip, LIMB_WIDTH);
  if (isArm) drawDot(tip, ELF.handRadius);
  else drawFoot(tip, footSide);
  return tip;
}

// An arm reaching for a point (a hand to the mouth): the elbow folds down and forward to get there.
export function drawArmTo(root, target, length, bendSide = 1) {
  const hand = reachFor(root, target, length, bendSide);
  drawDot(hand, ELF.handRadius);
  return hand;
}
// A leg putting its foot on a point (a rung): the knee bends forward.
export function drawLegTo(root, target, length, footSide = 1) {
  const foot = reachFor(root, target, length, -1);
  drawFoot(foot, footSide);
  return foot;
}
// a pointed shoe curling up, pointing forward (side 1) or back (side −1: seen from the front, the feet splay out)
function drawFoot(ankle, side) {
  drawTaperedCurve({ x: ankle.x - side, y: ankle.y }, { x: ankle.x + side * 2.4, y: ankle.y + 0.6 }, { x: ankle.x + side * 4.6, y: ankle.y - 1.4 }, 1.2);
}

function reachFor(root, target, length, bendSide) {
  const deltaX = target.x - root.x, deltaY = target.y - root.y;
  const distance = Math.min(Math.hypot(deltaX, deltaY), length * 0.98);
  const half = length / 2;
  const bulge = Math.sqrt(half * half - (distance / 2) ** 2);
  const along = { x: deltaX / (Math.hypot(deltaX, deltaY) || 1), y: deltaY / (Math.hypot(deltaX, deltaY) || 1) };
  const middle = { x: root.x + along.x * distance / 2, y: root.y + along.y * distance / 2 };
  const joint = { x: middle.x - along.y * bulge * 2 * bendSide, y: middle.y + along.x * bulge * 2 * bendSide };   // an elbow forward and down, a knee forward
  const end = { x: root.x + along.x * distance, y: root.y + along.y * distance };
  drawTaperedCurve(root, joint, end, LIMB_WIDTH);
  return end;
}
