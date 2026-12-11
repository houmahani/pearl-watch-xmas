import { toRadians } from "../../helpers/math.js";

// Sneaking: crouched, slow high steps, hands up like paws, a sly look.
export function poseTiptoe(pose, seconds) {
  const step = Math.sin(seconds * 2.5);
  pose.hipLift = -2 + Math.abs(step) * 1.5;
  pose.bodyTilt = toRadians(-12);
  pose.frontLeg = [toRadians(Math.max(0, step) * 55), toRadians(-Math.max(0, step) * 80)];
  pose.backLeg = [toRadians(-Math.max(0, -step) * 30), toRadians(Math.max(0, -step) * 50)];
  pose.frontArm = [toRadians(55), toRadians(80)];
  pose.backArm = [toRadians(40), toRadians(85)];
  pose.headTilt = toRadians(-4);
}
