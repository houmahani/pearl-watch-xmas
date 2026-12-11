import { toRadians } from "../../helpers/math.js";

// Arms folded, facing us, eyes narrowed and following the hand: wary, not cross.
export function poseStare(pose, seconds) {
  pose.facingUs = true;
  pose.armsCrossed = true;
  pose.hipLift = Math.sin(seconds * 0.8) * 0.3;
  pose.frontLeg = [toRadians(8), toRadians(0)];
  pose.backLeg = [toRadians(-8), toRadians(0)];
}
