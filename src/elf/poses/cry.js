import { ELF } from "../../config/elf.js";
import { toRadians } from "../../helpers/math.js";

// Rubbing an eye, head low, a tear rolling down.
export function poseCry(pose, seconds) {
  const sob = Math.abs(Math.sin(seconds * 5));
  const rub = Math.sin(seconds * 9) * 0.5;
  pose.reach = { front: { at: "head", x: ELF.headRadius * 0.4 + rub, y: 0.8 }, back: { at: "head", x: -ELF.headRadius * 0.4 - rub, y: 0.8 } };
  pose.headTilt = toRadians(-10);
  pose.bodyTilt = toRadians(-4);
  pose.hipLift = sob * 0.5;
  pose.marks.tear = true;
}
