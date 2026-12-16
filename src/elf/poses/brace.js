import { ELF } from "../../config/elf.js";
import { toRadians } from "../../helpers/math.js";

const CHEEK_X = ELF.headRadius * 0.95;   // elf units out from the head's centre where its paws press its cheeks
const CHEEK_Y = 1.5;
const TREMBLE_RATE = 34;

// Here it comes: knees together, paws on its cheeks, eyes and mouth wide open, trembling.
export function poseBrace(pose, seconds) {
  const tremble = Math.sin(seconds * TREMBLE_RATE);
  pose.facingUs = true;
  pose.reach = {
    front: { at: "head", x: CHEEK_X, y: CHEEK_Y, paw: true },
    back: { at: "head", x: -CHEEK_X, y: CHEEK_Y, paw: true },
  };
  pose.hipLift = -1;
  pose.bodyTilt = toRadians(tremble * 1.5);
  pose.frontLeg = [toRadians(8), toRadians(12)];
  pose.backLeg = [toRadians(-8), toRadians(12)];
  pose.face = { lids: 0, smile: -0.6, open: 0.7 };
  pose.marks.shiver = true;
}
