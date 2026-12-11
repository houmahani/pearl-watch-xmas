import { ELF } from "../../config/elf.js";
import { toRadians } from "../../helpers/math.js";

// Sitting, knees up, arms round them, head resting on them, breathing slowly.
export function poseNap(pose, seconds) {
  const breath = Math.sin(seconds * 1.1);
  pose.hipLift = -ELF.legLength + 1.5;
  pose.bodyTilt = toRadians(-16 + breath * 2);
  pose.frontLeg = [toRadians(128), toRadians(-115)];
  pose.backLeg = [toRadians(120), toRadians(-108)];
  pose.reach = { front: { at: "knee", x: 0.5, y: 1.5 }, back: { at: "knee", x: -0.8, y: 2.2 } };
  pose.headTilt = toRadians(-26 + breath * 2);
  pose.hatSway = 0.25;
}
