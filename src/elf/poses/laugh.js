import { toRadians } from "../../helpers/math.js";

// Holding its belly, shaking with giggles, head thrown back, little bursts of laughter at its mouth.
export function poseLaugh(pose, seconds) {
  const shake = Math.abs(Math.sin(seconds * 12));
  pose.reach = { front: { at: "belly", x: 2.5, y: 0 }, back: { at: "belly", x: 2, y: 1.5 } };
  pose.hipLift = shake * 0.8;
  pose.bodyTilt = toRadians(6 + shake * 3);
  pose.headTilt = toRadians(10 + shake * 4);
  pose.hatSway = shake * 0.08;
  pose.marks.clapAt = { at: "mouth", x: 3, y: -1.5, strength: shake };
}
