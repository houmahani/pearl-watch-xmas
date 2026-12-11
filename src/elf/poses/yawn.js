import { POSE_TIMES } from "../../config/elf.js";
import { playKeyframes, setPoseFromFrame } from "../keyframes.js";

const REST = { hipLift: 0, bodyTilt: 0, headTilt: 0, frontArm: [8, 10], backArm: [-8, 10], hand: 0, face: { open: 0, lids: 0.5 } };
// breathe in with the head back and the mouth opening, a hand comes up to cover it, then all settles back
const FRAMES = [
  { at: 0, ...REST },
  { at: 0.15, ...REST, hipLift: 0.6, bodyTilt: 4, headTilt: 12, backArm: [-30, 20], face: { open: 0.7, lids: 0.8 } },
  { at: 0.3, ...REST, hipLift: 0.8, bodyTilt: 5, headTilt: 14, backArm: [-40, 25], hand: 1, face: { open: 1, lids: 1 } },
  { at: 0.52, ...REST, hipLift: 0.6, bodyTilt: 4, headTilt: 12, backArm: [-35, 25], hand: 1, face: { open: 0.9, lids: 1 } },
  { at: 0.68, ...REST, headTilt: -4, face: { open: 0, lids: 0.7 } },
  { at: 1, ...REST },
];

export function poseYawn(pose, seconds) {
  const frame = playKeyframes(FRAMES, (seconds / POSE_TIMES.yawnSeconds) % 1);
  setPoseFromFrame(pose, frame);
  pose.reach = { front: { at: "mouth", x: 1.2, y: 0.3, amount: frame.hand } };
  pose.face = frame.face;
}
