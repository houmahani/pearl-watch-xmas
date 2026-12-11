import { POSE_TIMES } from "../../config/elf.js";
import { playKeyframes, setPoseFromFrame } from "../keyframes.js";

const FRAMES = [
  { at: 0, kiss: 0, heart: 0, frontArm: [8, 10], headTilt: 0, face: { lids: 0, smile: 0.5, open: 0 } },
  { at: 0.25, kiss: 1, heart: 0, frontArm: [8, 10], headTilt: -4, face: { lids: 1, smile: 0.6, open: 0 } },
  { at: 0.4, kiss: 0, heart: 0.15, frontArm: [100, -10], headTilt: 4, face: { lids: 0, smile: 0.9, open: 0 } },
  { at: 0.9, kiss: 0, heart: 1, frontArm: [70, -10], headTilt: 2, face: { lids: 0, smile: 0.8, open: 0 } },
  { at: 1, kiss: 0, heart: 1, frontArm: [8, 10], headTilt: 0, face: { lids: 0, smile: 0.5, open: 0 } },
];

// Fingers to the lips, then the hand opens out and a little heart floats away.
export function poseBlowKiss(pose, seconds) {
  const frame = playKeyframes(FRAMES, (seconds / POSE_TIMES.blowKissSeconds) % 1);
  setPoseFromFrame(pose, frame);
  pose.reach = { front: { at: "mouth", x: 0.5, y: 0.4, amount: frame.kiss } };
  pose.face = frame.face;
  if (frame.heart > 0.05 && frame.heart < 0.99) pose.marks.heart = frame.heart;
}
