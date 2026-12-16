import { toRadians } from "../../helpers/math.js";

const TREMBLE_RATE = 30;

// Something huge up there: leaning back, staring up at it, paws raised in front, eyes wide, trembling.
export function poseFright(pose, seconds) {
  const tremble = Math.sin(seconds * TREMBLE_RATE);
  pose.headTilt = toRadians(-26);
  pose.bodyTilt = toRadians(9 + tremble);
  pose.frontArm = [toRadians(68), toRadians(45)];
  pose.backArm = [toRadians(48), toRadians(35)];
  pose.hipLift = -0.5;
  pose.frontLeg = [toRadians(14), toRadians(4)];
  pose.backLeg = [toRadians(-12), toRadians(4)];
  pose.face = { lids: 0, brow: -0.4, browLift: 1, smile: -0.3, open: 0.6, bulge: 0.4 };
}
