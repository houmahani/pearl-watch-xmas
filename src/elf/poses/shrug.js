import { toRadians } from "../../helpers/math.js";

// Palms up, shoulders up: who knows?
export function poseShrug(pose, seconds) {
  const lift = Math.max(0, Math.sin(seconds * 2.2));
  pose.frontArm = [toRadians(28 + lift * 8), toRadians(60 + lift * 10)];
  pose.backArm = [toRadians(-28 - lift * 8), toRadians(-60 - lift * 10)];
  pose.hipLift = lift * 1.2;
  pose.headTilt = toRadians(lift * 6);
}
