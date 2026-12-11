import { POSE_TIMES } from "../../config/elf.js";
import { playKeyframes, setPoseFromFrame } from "../keyframes.js";

const STAND = { reach: 0, look: 0, hipLift: 0, bodyTilt: 0, headTilt: 0, frontLeg: [4, 0], backLeg: [-4, 0], frontArm: [8, 10], backArm: [-8, 10] };
const DOWN = { ...STAND, reach: 1, hipLift: -4, bodyTilt: -45, headTilt: -16, frontLeg: [50, -80], backLeg: [-10, -60] };
const LOOK = { ...STAND, look: 1, headTilt: -8 };
const FRAMES = [{ at: 0, ...STAND }, { at: 0.2, ...DOWN }, { at: 0.35, ...DOWN }, { at: 0.5, ...LOOK }, { at: 0.85, ...LOOK }, { at: 1, ...STAND }];

// Bends down for a grain, picks it up, looks at it closely.
export function posePickUp(pose, seconds) {
  const frame = playKeyframes(FRAMES, (seconds / POSE_TIMES.pickUpSeconds) % 1);
  setPoseFromFrame(pose, frame);
  if (frame.reach > 0.05) pose.reach = { front: { at: "ground", x: 9, y: -1, amount: frame.reach } };
  else if (frame.look > 0.05) pose.reach = { front: { at: "eye", x: 4, y: 1, amount: frame.look } };
  pose.prop = frame.reach > 0.6 || frame.look > 0.05 ? "grain" : null;
}
