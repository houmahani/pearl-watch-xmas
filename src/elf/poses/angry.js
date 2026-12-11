import { toRadians } from "../../helpers/math.js";

// Furious, facing us: arms stiff at its sides with fists, stamping one foot then the other, steam rising off its head.
export function poseAngry(pose, seconds) {
  const stamp = Math.sin(seconds * 7);
  const shake = Math.sin(seconds * 30) * 2;
  pose.facingUs = true;
  pose.frontArm = [toRadians(22 + shake), toRadians(-8)];
  pose.backArm = [toRadians(-22 - shake), toRadians(8)];
  pose.frontLeg = [toRadians(Math.max(0, stamp) * 25), toRadians(-Math.max(0, stamp) * 35)];
  pose.backLeg = [toRadians(-Math.max(0, -stamp) * 25), toRadians(Math.max(0, -stamp) * 35)];
  pose.hipLift = Math.abs(stamp) * 0.8;
  pose.marks.steam = true;
}
