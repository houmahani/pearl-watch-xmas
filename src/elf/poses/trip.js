import { ELF, POSE_TIMES } from "../../config/elf.js";
import { playKeyframes, setPoseFromFrame } from "../keyframes.js";

const PEBBLE_X = 7;   // elf units ahead of its feet
const WALK = {
  hipLift: 0.6, bodyTilt: -4, headTilt: 0, hatSway: 0, frontLeg: [22, -6], backLeg: [-22, -10], frontArm: [-20, 20], backArm: [22, 20],
  rub: 0, dust: 0, dizzy: 0, face: { lids: 0, brow: -0.5, browLift: 0.5, smile: 0.35, open: 0 },
};
const OOPS = { lids: 0, brow: -1, browLift: 1, smile: -0.4, open: 0.6 };
const STAND = { hipLift: 0, bodyTilt: -3, frontLeg: [5, 0], backLeg: [-5, 0], frontArm: [8, 10], backArm: [-8, 10] };
// sat down softly, legs long in front, ankles crossed
const SITTING = { hipLift: -ELF.legLength + 1.5, bodyTilt: 8, headTilt: 0, frontLeg: [84, -4], backLeg: [80, -10], frontArm: [40, -20], backArm: [-30, 10], hatSway: 0.3 };
const SHEEPISH = { lids: 0.15, brow: -0.7, browLift: 0.6, smile: 0.45, open: 0 };
// catches its toe on the pebble, teeters on one leg, the other stretched out behind like a dancer, arms flung up, plops down on its bottom,
// sits dizzy rubbing its head, gets up and dusts itself off
const FRAMES = [
  { at: 0, ...WALK },
  { at: 0.08, ...WALK, bodyTilt: -24, headTilt: 4, hatSway: 0.3, frontLeg: [30, -8], backLeg: [-55, -12], frontArm: [110, -10], backArm: [95, -10], face: OOPS },
  { at: 0.17, ...WALK, hipLift: 1, bodyTilt: -34, headTilt: 6, hatSway: 0.5, frontLeg: [8, 0], backLeg: [-78, -6], frontArm: [155, -10], backArm: [-140, 10], face: OOPS },
  { at: 0.24, ...WALK, hipLift: -4, bodyTilt: 18, headTilt: 8, hatSway: 0.6, frontLeg: [70, -6], backLeg: [60, -12], frontArm: [70, -10], backArm: [-60, 10], face: OOPS },
  { at: 0.3, ...WALK, ...SITTING, dizzy: 1, face: { lids: 0.2, brow: -1, browLift: 0.8, smile: -0.3, open: 0.3 } },
  { at: 0.42, ...WALK, ...SITTING, rub: 1, dizzy: 1, face: { lids: 0.3, brow: -0.8, browLift: 0.6, smile: -0.1, open: 0.2 } },
  { at: 0.6, ...WALK, ...SITTING, rub: 1, face: SHEEPISH },
  { at: 0.72, ...WALK, ...STAND, dust: 1, face: SHEEPISH },
  { at: 0.88, ...WALK, ...STAND, dust: 1, face: SHEEPISH },
  { at: 1, ...WALK },
];

// seconds count from the start of the trip (the scene) or run on in a loop (characters page)
export function poseTrip(pose, seconds) {
  const frame = playKeyframes(FRAMES, (seconds / POSE_TIMES.tripSeconds) % 1);
  setPoseFromFrame(pose, frame);
  pose.face = frame.face;
  pose.pebbleX = PEBBLE_X;
  pose.marks.dizzy = frame.dizzy;
  if (frame.rub > 0.01) pose.reach = { back: { at: "headTop", x: -2.5 + Math.sin(seconds * 14), y: 0.8, amount: frame.rub } };   // the arm behind, so it doesn't cross the face
  else if (frame.dust > 0.01) pose.reach = { front: { at: "hip", x: 4, y: 2 + Math.sin(seconds * 16) * 2, amount: frame.dust } };
}
