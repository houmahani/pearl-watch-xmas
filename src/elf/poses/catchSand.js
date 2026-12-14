import { toRadians } from "../../helpers/math.js";

const SHUFFLES_PER_SECOND = 2.6;

// Under the falling grains: the bowl held up out in front of its face with both hands (straight up, the hat would hide it), looking up, shuffling from foot to foot to stay under them.
export function poseCatchSand(pose, seconds) {
  const shuffle = Math.sin(seconds * SHUFFLES_PER_SECOND * Math.PI * 2);
  pose.frontArm = [toRadians(138 + shuffle * 4), toRadians(12)];
  pose.backArm = [toRadians(128 - shuffle * 4), toRadians(16)];
  pose.frontLeg = [toRadians(14 + shuffle * 10), toRadians(4)];
  pose.backLeg = [toRadians(-14 + shuffle * 10), toRadians(4)];
  pose.hipLift = Math.abs(shuffle) * 0.8;
  pose.bodyTilt = toRadians(-10 + shuffle * 3);
  pose.headTilt = toRadians(-26);
  pose.hatSway = shuffle * 0.15;
  pose.prop = "bowl";
}
