import { toRadians } from "../../helpers/math.js";

// Hugging itself and trembling with cold.
export function poseShiver(pose, seconds) {
  const tremble = Math.sin(seconds * 40);
  pose.reach = { front: { at: "chest", x: 1, y: 1.5 }, back: { at: "chest", x: 2.5, y: 0 } };
  pose.bodyTilt = toRadians(-4 + tremble * 1.5);
  pose.headTilt = toRadians(-6);
  pose.frontLeg = [toRadians(4), toRadians(0)];
  pose.backLeg = [toRadians(-2), toRadians(0)];
  pose.face = { open: tremble > 0 ? 0.3 : 0 };   // teeth chattering
  pose.marks.shiver = true;
}
