import { toRadians } from "../../helpers/math.js";

// Oh no: a hand over its face, head down, shoulders sagging.
export function poseFacepalm(pose, seconds) {
  pose.reach = { front: { at: "eye", x: 0.5, y: -0.5 } };
  pose.backArm = [toRadians(-4), toRadians(2)];
  pose.headTilt = toRadians(-14 + Math.sin(seconds * 1.5) * 3);
  pose.bodyTilt = toRadians(-6);
  pose.face = { lids: 1, smile: -0.3 };
}
