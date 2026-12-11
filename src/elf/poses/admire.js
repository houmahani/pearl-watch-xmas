import { toRadians } from "../../helpers/math.js";

// Hands clasped under the chin, looking up, swaying dreamily: star eyes (config/elfFaces.js, "starry").
export function poseAdmire(pose, seconds) {
  const sway = Math.sin(seconds * 1.4);
  pose.reach = { front: { at: "chin", x: 1, y: 1.2 }, back: { at: "chin", x: 0.2, y: 1.8 } };
  pose.headTilt = toRadians(8 + sway * 3);
  pose.bodyTilt = toRadians(4 + sway * 2);
  pose.hipLift = 0.8 + Math.abs(sway) * 0.6;
  pose.frontLeg = [toRadians(6), toRadians(0)];
  pose.backLeg = [toRadians(-6), toRadians(0)];
}
