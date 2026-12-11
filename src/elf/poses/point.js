import { toRadians } from "../../helpers/math.js";

// Pointing at something ahead and up, the other hand on its hip.
export function posePoint(pose, seconds) {
  pose.frontArm = [toRadians(105 + Math.sin(seconds * 6) * 3), toRadians(-4)];
  pose.reach = { back: { at: "hip", x: -1, y: 0 } };
  pose.headTilt = toRadians(6);
  pose.gaze = { x: 0.6, y: -0.5 };
  pose.frontLeg = [toRadians(14), toRadians(0)];
  pose.backLeg = [toRadians(-10), toRadians(0)];
}
