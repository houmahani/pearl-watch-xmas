import { toRadians } from "../../helpers/math.js";

// Facing us, cross, both arms flapping, a foot stamping, a comic bubble of # @ ! ★
export function poseShoo(pose, seconds) {
  const flap = Math.sin(seconds * 16);
  const stamp = Math.max(0, Math.sin(seconds * 6));
  pose.facingUs = true;
  pose.frontArm = [toRadians(110 + flap * 30), toRadians(-30 - flap * 20)];
  pose.backArm = [toRadians(-110 - flap * 30), toRadians(30 + flap * 20)];
  pose.frontLeg = [toRadians(stamp * 30), toRadians(-stamp * 40)];
  pose.backLeg = [toRadians(-6), toRadians(0)];
  pose.hipLift = stamp * 1.2;
  pose.marks.grawlix = 0.75 + Math.abs(flap) * 0.25;
}
