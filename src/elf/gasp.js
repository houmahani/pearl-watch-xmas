import { POSE_TIMES } from "../config/elf.js";
import { DEFAULT_GASP, GASPS } from "../config/elfGasps.js";
import { lerp, toRadians } from "../helpers/math.js";

const LET_GO_ABOVE = 0.3;

export const gaspLength = () => POSE_TIMES.gaspRise + POSE_TIMES.gaspHold + POSE_TIMES.gaspSettle;

// How surprised an elf is, seconds after it was startled (0 → 1 → 0): eased in, held, eased out, never past 1.
export function gaspEnvelope(elapsed) {
  const { gaspRise, gaspHold, gaspSettle } = POSE_TIMES;
  if (!(elapsed >= 0) || elapsed > gaspLength()) return 0;
  if (elapsed < gaspRise) return 1 - (1 - elapsed / gaspRise) ** 3;
  if (elapsed < gaspRise + gaspHold) return 1;
  const settling = (elapsed - gaspRise - gaspHold) / gaspSettle;
  return 1 - settling * settling * (3 - 2 * settling);
}

const blendAngles = (from, toDegrees, amount) => [lerp(from[0], toRadians(toDegrees[0]), amount), lerp(from[1], toRadians(toDegrees[1]), amount)];
export const gaspOf = (personality) => GASPS[personality] ?? DEFAULT_GASP;

// Surprise (0 → 1): bends the pose toward the personality's gasp; returns how high it jumps (elf units).
export function applyGasp(pose, personality, surprise) {
  if (surprise <= 0) return 0;
  const gasp = gaspOf(personality);
  const amount = surprise * gasp.strength;
  if (amount > LET_GO_ABOVE && pose.prop === "sheet") pose.prop = null;   // lets go of its checklist (a ladder or a bowl stays)
  pose.frontArm = blendAngles(pose.frontArm, gasp.frontArm, amount);
  pose.backArm = blendAngles(pose.backArm, gasp.backArm, amount);
  pose.reach = gasp.reach ? withAmount(gasp.reach, amount) : amount > LET_GO_ABOVE ? null : pose.reach;
  if (gasp.gaze) pose.gaze = { x: gasp.gaze.x * amount, y: gasp.gaze.y * amount };
  pose.headTilt = lerp(pose.headTilt, toRadians(gasp.headTilt), amount);
  pose.hatSway = lerp(pose.hatSway, gasp.hatSway, amount);
  pose.hipLift = lerp(pose.hipLift, gasp.hipLift, amount);
  if (gasp.sitDown) {
    pose.frontLeg = blendAngles(pose.frontLeg, [84, -28], amount);
    pose.backLeg = blendAngles(pose.backLeg, [78, -34], amount);
  }
  return amount * gasp.jump;
}
const withAmount = (reach, amount) => Object.fromEntries(Object.entries(reach).map(([side, target]) => [side, { ...target, amount }]));
