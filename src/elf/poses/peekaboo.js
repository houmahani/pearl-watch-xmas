import { ELF, POSE_TIMES } from "../../config/elf.js";
import { playKeyframes, setPoseFromFrame } from "../keyframes.js";

const EYE_X = ELF.headRadius * 0.36;
const PEEK_DROP = 3.5;   // elf units the peeking paw slides down off the eye
const HIDDEN = { cover: 1, peek: 0, frontArm: [8, 10], backArm: [-8, -10], hipLift: 0, face: { smile: 0.4, lids: 0, open: 0 } };
const PEEK = { ...HIDDEN, peek: 1, face: { smile: 0.6, lids: 0.3, open: 0 } };
const BOO = { cover: 0, peek: 0, frontArm: [125, -10], backArm: [-125, 10], hipLift: 1.5, face: { smile: 1, lids: 0, open: 0.65 } };
// hides its eyes, peeks at us with one, hides again… boo!
const FRAMES = [
  { at: 0, ...HIDDEN }, { at: 0.2, ...HIDDEN }, { at: 0.28, ...PEEK }, { at: 0.42, ...PEEK }, { at: 0.5, ...HIDDEN },
  { at: 0.62, ...HIDDEN }, { at: 0.67, ...BOO }, { at: 0.88, ...BOO }, { at: 1, ...HIDDEN },
];

export function posePeekaboo(pose, seconds) {
  const frame = playKeyframes(FRAMES, (seconds / POSE_TIMES.peekabooSeconds) % 1);
  setPoseFromFrame(pose, frame);
  pose.facingUs = true;
  pose.reach = {
    front: { at: "head", x: EYE_X, y: 0.3 + frame.peek * PEEK_DROP, amount: frame.cover, paw: true },
    back: { at: "head", x: -EYE_X, y: 0.3, amount: frame.cover, paw: true },
  };
  pose.face = frame.face;
}
