import { POSE_TIMES } from "../../config/elf.js";
import { playKeyframes, setPoseFromFrame } from "../keyframes.js";

const CALM = { burst: 0, hipLift: 0, bodyTilt: 0, headTilt: 0, hatSway: 0, face: { lids: 0, open: 0, smile: 0.2, brow: 0, browLift: 0.3 } };
// ah… ah… CHOO! then a sniff
const FRAMES = [
  { at: 0, ...CALM },
  { at: 0.3, ...CALM, bodyTilt: 6, headTilt: 10, face: { lids: 0.6, open: 0.4, smile: 0, brow: -0.5, browLift: 0.8 } },
  { at: 0.5, ...CALM, bodyTilt: 10, headTilt: 16, hipLift: 0.6, face: { lids: 0.85, open: 0.7, smile: 0, brow: -0.6, browLift: 1 } },
  { at: 0.56, ...CALM, burst: 1, bodyTilt: -16, headTilt: -14, hatSway: 0.5, face: { lids: 1, open: 0.9, smile: 0, brow: 0.3, browLift: 0 } },
  { at: 0.7, ...CALM, bodyTilt: -4, face: { lids: 0.3, open: 0, smile: -0.2, brow: -0.3, browLift: 0.4 } },
  { at: 1, ...CALM },
];

export function poseSneeze(pose, seconds) {
  const frame = playKeyframes(FRAMES, (seconds / POSE_TIMES.sneezeSeconds) % 1);
  setPoseFromFrame(pose, frame);
  pose.face = frame.face;
  pose.marks.clapAt = { at: "mouth", x: 2, y: 0, strength: frame.burst };
}
