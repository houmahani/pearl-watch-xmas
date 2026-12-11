import { ELF } from "../../config/elf.js";
import { toRadians } from "../../helpers/math.js";

// Facing us, standing straight, legs together, the hand flat at its brow with the elbow out.
export function poseSalute(pose, seconds) {
  pose.facingUs = true;
  pose.reach = { front: { at: "head", x: ELF.headRadius * 0.75, y: -ELF.headRadius * 0.25 } };
  pose.backArm = [toRadians(-6), toRadians(0)];
  pose.frontLeg = [toRadians(3), toRadians(0)];
  pose.backLeg = [toRadians(-3), toRadians(0)];
  pose.hipLift = Math.max(0, Math.sin(seconds * 1.2)) * 0.4;   // a proud little rise on its toes
}
