import { toRadians } from "../../helpers/math.js";

// A big stretch up on its toes, arms high, with a yawn that opens and closes.
export function poseStretch(pose, seconds) {
  const reach = (Math.sin(seconds * 1.6) + 1) / 2;
  pose.frontArm = [toRadians(125 + reach * 45), toRadians(-10)];
  pose.backArm = [toRadians(-125 - reach * 45), toRadians(10)];
  pose.bodyTilt = toRadians(reach * 8);
  pose.headTilt = toRadians(reach * 10);
  pose.hipLift = reach * 1.8;
  pose.face = { open: Math.max(0, reach - 0.2) * 1.2, lids: 0.4 + reach * 0.55, brow: -0.3, browLift: 0.6, smile: 0 };
}
