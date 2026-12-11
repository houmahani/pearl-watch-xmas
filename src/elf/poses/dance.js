import { toRadians } from "../../helpers/math.js";

// A little jig: hop, kick, arms up in turn, music notes.
export function poseDance(pose, seconds) {
  const beat = Math.sin(seconds * 7);
  const hop = Math.abs(beat);
  pose.hipLift = hop * 2.5;
  pose.frontLeg = [toRadians(beat > 0 ? 40 * beat : -10), toRadians(beat > 0 ? -50 * beat : 10)];
  pose.backLeg = [toRadians(beat < 0 ? 35 * beat : 8), toRadians(beat < 0 ? 40 * -beat : 4)];
  pose.frontArm = [toRadians(beat > 0 ? 150 : 40), toRadians(-20)];
  pose.backArm = [toRadians(beat < 0 ? -150 : -40), toRadians(20)];
  pose.bodyTilt = toRadians(beat * 6);
  pose.hatSway = beat * 0.15;
  pose.marks.notes = true;
}
