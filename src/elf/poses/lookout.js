import { ELF } from "../../config/elf.js";
import { toRadians } from "../../helpers/math.js";

// Keeping watch: a paw flat at its brow against the light, looking up and slowly sweeping the sky.
export function poseLookout(pose, seconds) {
  pose.reach = { front: { at: "head", x: ELF.headRadius * 0.85, y: -ELF.headRadius * 0.35 } };
  pose.backArm = [toRadians(-8), toRadians(6)];
  pose.headTilt = toRadians(-14 + Math.sin(seconds * 0.9) * 8);
  pose.bodyTilt = toRadians(3);
  pose.hipLift = Math.max(0, Math.sin(seconds * 0.9)) * 0.6;   // up on its toes as it looks further
  pose.frontLeg = [toRadians(6), toRadians(0)];
  pose.backLeg = [toRadians(-6), toRadians(0)];
}
