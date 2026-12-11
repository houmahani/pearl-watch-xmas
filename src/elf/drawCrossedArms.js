import { ELF } from "../config/elf.js";
import { drawDot, drawTaperedCurve } from "../draw/ink.js";

const ELBOW_DROP = 6.5;   // elf units from the shoulders down to the folded forearms
const ELBOW_OUT = 1.2;
const LIMB_WIDTH = 0.85;

// Arms folded across the chest, seen from the front: upper arms down the sides, forearms crossing, hands tucked at the other arm.
export function drawCrossedArms(backShoulder, frontShoulder) {
  const backElbow = { x: backShoulder.x - ELBOW_OUT, y: backShoulder.y + ELBOW_DROP };
  const frontElbow = { x: frontShoulder.x + ELBOW_OUT, y: frontShoulder.y + ELBOW_DROP };
  const middleX = (backShoulder.x + frontShoulder.x) / 2;
  drawTaperedCurve(backShoulder, { x: backShoulder.x - ELBOW_OUT * 1.3, y: backShoulder.y + ELBOW_DROP / 2 }, backElbow, LIMB_WIDTH);
  drawTaperedCurve(frontShoulder, { x: frontShoulder.x + ELBOW_OUT * 1.3, y: frontShoulder.y + ELBOW_DROP / 2 }, frontElbow, LIMB_WIDTH);
  // the lower forearm, then the upper one over it
  const backHand = { x: frontShoulder.x + 0.2, y: frontElbow.y - 2.2 };
  drawTaperedCurve(backElbow, { x: middleX, y: backElbow.y + 0.8 }, backHand, LIMB_WIDTH);
  drawDot(backHand, ELF.handRadius);
  const frontHand = { x: backShoulder.x - 0.2, y: backElbow.y - 1.2 };
  drawTaperedCurve(frontElbow, { x: middleX, y: frontElbow.y + 1.6 }, frontHand, LIMB_WIDTH);
  drawDot(frontHand, ELF.handRadius);
}
