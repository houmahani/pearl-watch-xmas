import { toRadians } from "../../helpers/math.js";

// A slow polite bow, a hand across the belly, the other arm out behind.
export function poseBow(pose, seconds) {
  const down = (1 - Math.cos(seconds * 1.6)) / 2;
  pose.bodyTilt = toRadians(-50 * down);
  pose.headTilt = toRadians(-14 * down);
  pose.reach = { front: { at: "belly", x: 1.5, y: 0 } };
  pose.backArm = [toRadians(-40 - down * 30), toRadians(10)];
  pose.hatSway = down * 0.3;
}
